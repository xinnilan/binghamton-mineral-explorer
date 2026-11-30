"""Sync opted-in rows from the Drive inventory workbook into Supabase."""

import argparse
import json
import os
import re
from pathlib import Path
from urllib.parse import quote

import xlrd

OPTIONAL_FIELDS = {
    "remarks": "notes",
    "classification": "classification",
    "sub-group": "classification_subgroup",
    "formula": "formula",
    "crystal system": "crystal_system",
}
SYNC_ID = re.compile(r"[A-Za-z0-9][A-Za-z0-9_-]{0,79}")


def cell_text(value):
    if isinstance(value, float) and value.is_integer():
        return str(int(value))
    return str(value).strip()


def inventory_records(file_bytes):
    workbook = xlrd.open_workbook(file_contents=file_bytes)
    records = []
    seen = set()
    for sheet in workbook.sheets():
        if not sheet.nrows:
            continue
        headers = [cell_text(value).lower() for value in sheet.row_values(0)]
        if "sync id" not in headers:
            continue
        fields = {"sync id": "inventory_sync_id", "name": "name", **OPTIONAL_FIELDS}
        if any(headers.count(header) > 1 for header in fields):
            raise ValueError(f"{sheet.name}: duplicate inventory headers")
        if "name" not in headers:
            raise ValueError(f"{sheet.name}: missing Name header")
        columns = {field: headers.index(header) for header, field in fields.items()
                   if header in headers}
        for row_index in range(1, sheet.nrows):
            row = sheet.row_values(row_index)
            sync_id = cell_text(row[columns["inventory_sync_id"]])
            if not sync_id:
                continue
            if not SYNC_ID.fullmatch(sync_id) or sync_id in seen:
                raise ValueError(f"{sheet.name} row {row_index + 1}: invalid or duplicate Sync ID")
            name = cell_text(row[columns["name"]])
            if not name:
                raise ValueError(f"{sheet.name} row {row_index + 1}: missing specimen name")
            record = {"category": "department_mineral"}
            record.update({field: cell_text(row[index]) or None for field, index in columns.items()})
            records.append(record)
            seen.add(sync_id)
    return records


def download_inventory():
    from google.auth.transport.requests import AuthorizedSession
    from google.oauth2.service_account import Credentials

    credentials = Credentials.from_service_account_info(
        json.loads(os.environ["GOOGLE_SERVICE_ACCOUNT_JSON"]),
        scopes=["https://www.googleapis.com/auth/drive.readonly"],
    )
    file_id = quote(os.environ["GOOGLE_DRIVE_FILE_ID"], safe="")
    with AuthorizedSession(credentials) as session:
        response = session.get(
            f"https://www.googleapis.com/drive/v3/files/{file_id}",
            params={"alt": "media", "supportsAllDrives": "true"},
            timeout=60,
        )
        response.raise_for_status()
        return response.content


def sync_records(records):
    import requests

    endpoint = os.environ["SUPABASE_URL"].rstrip("/") + "/rest/v1/specimens"
    key = os.environ["SUPABASE_SYNC_KEY"]
    headers = {"apikey": key, "Prefer": "resolution=merge-duplicates,return=minimal"}
    if key.startswith("eyJ"):  # Legacy service-role JWT.
        headers["Authorization"] = f"Bearer {key}"

    # PostgREST requires uniform keys within each bulk request.
    batches = {}
    for record in records:
        batches.setdefault(tuple(sorted(record)), []).append(record)
    with requests.Session() as session:
        for batch in batches.values():
            for start in range(0, len(batch), 100):
                response = session.post(
                    endpoint,
                    params={"on_conflict": "inventory_sync_id"},
                    headers=headers,
                    json=batch[start:start + 100],
                    timeout=30,
                )
                if not response.ok:
                    raise RuntimeError(f"Supabase refused the upsert (HTTP {response.status_code})")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--file", type=Path, help="Use a local .xls file for a preview")
    parser.add_argument("--apply", action="store_true", help="Write Drive records to Supabase")
    args = parser.parse_args()
    if args.file and args.apply:
        parser.error("--file is for previews only")
    contents = args.file.read_bytes() if args.file else download_inventory()
    records = inventory_records(contents)
    if args.apply and records:
        sync_records(records)
        print(f"Synced {len(records)} specimen(s).")
    else:
        print(f"{len(records)} specimen(s) selected. No database changes.")
        if records:
            print(f"Mapped columns: {', '.join(sorted(set().union(*(row.keys() for row in records))))}")


if __name__ == "__main__":
    main()
