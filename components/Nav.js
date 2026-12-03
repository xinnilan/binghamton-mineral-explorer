"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "./AuthProvider";

const LINKS = [
  { href: "/rocks", label: "Campus Rock & Environment" },
  { href: "/minerals", label: "Mineral Collections" },
  // The teaching platform isn't built yet, so this goes to sign-in for now.
  { href: "/login", label: "Teaching Resources" },
  { href: "/#mission", label: "About" },
];

export default function Nav() {
  const { isLoggedIn, isAdmin, profile } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  async function logOut() {
    await supabase.auth.signOut();
    router.push("/");
  }

  return (
    <header className="site-header">
      <div className="utility-bar">
        <span>BINGHAMTON UNIVERSITY</span>
        <span>Department of Earth Sciences</span>
      </div>
      <div className="nav">
        <Link href="/" className="brand">
          <img src="/images/bmee-logo.png" alt="" width={56} height={56} />
          <span>
            <span className="brand-short">BMEE</span>
            <span className="brand-full">Binghamton Mineral Education and Exploration</span>
          </span>
        </Link>
        <nav>
          {LINKS.map((l) => (
            <Link key={l.label} href={l.href}
              className={l.href !== "/login" && pathname.startsWith(l.href) ? "active" : ""}>
              {l.label}
            </Link>
          ))}
          <span className="nav-tools">
            <Link href="/search" className={pathname.startsWith("/search") ? "active" : ""}>Search</Link>
            {isAdmin && (
              <Link href="/admin" className={pathname.startsWith("/admin") ? "active" : ""}>Admin</Link>
            )}
            {isLoggedIn ? (
              <button className="link-button" onClick={logOut} title={profile?.email}>Log out</button>
            ) : (
              <Link href="/login">Log in</Link>
            )}
          </span>
        </nav>
      </div>
    </header>
  );
}
