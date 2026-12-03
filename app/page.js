import Link from "next/link";

// Simple line icons for the three cards (drawn in the card's green).
const icons = {
  campus: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 20h18M5 20V10l4-3v13M9 20V5l6 3v12M15 20v-9l4 2v7" />
    </svg>
  ),
  minerals: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 3h8l3 5-7 13L5 8zM5 8h14M12 21 9 8l3-5 3 5z" />
    </svg>
  ),
  portal: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v14" />
    </svg>
  ),
};

const CARDS = [
  {
    href: "/rocks",
    icon: icons.campus,
    title: "Campus Rock & Environment",
    copy: "Get to know the rocks on campus and the stories they tell.",
  },
  {
    href: "/minerals",
    icon: icons.minerals,
    title: "Mineral Collections",
    copy: "Explore specimens from the department’s mineral teaching collection.",
  },
  {
    href: "/login",
    icon: icons.portal,
    title: "Student Portal",
    copy: "Sign in to access the materials used in your Earth Sciences course.",
  },
];

export default function Home() {
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-text">
            <p className="eyebrow">Earth Science Outreach</p>
            <h1>Explore the Earth <br />around you</h1>
            <p className="hero-intro">
              Take a closer look at the stone in campus buildings, discover minerals and fossils, and
              explore how everyday materials connect to the environment.
            </p>
            <Link href="/rocks" className="hero-button">
              Explore campus rocks <span aria-hidden="true">→</span>
            </Link>
          </div>
          <figure className="hero-figure">
            <img src="/images/hero-mineral.png" alt="Blue-green amazonite crystals" />
            <figcaption>Mineral specimen</figcaption>
          </figure>
        </div>
      </section>

      <section className="home-section">
        <div className="section-intro">
          <h2 className="section-title">Earth science, up close</h2>
          <p>
            Discover rocks around campus and their connections to the environment, browse our mineral
            collection, or sign in to access Earth Sciences course materials.
          </p>
        </div>
        <div className="home-cards">
          {CARDS.map((c) => (
            <Link key={c.title} href={c.href} className="home-card">
              <span className="home-card-top">
                <span className="home-card-icon">{c.icon}</span>
                <span className="home-card-arrow" aria-hidden="true">→</span>
              </span>
              <span className="home-card-title">{c.title}</span>
              <span className="home-card-copy">{c.copy}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-section mission" id="mission">
        <h2 className="section-title">Our mission</h2>
        <p>
          Based in Binghamton’s Department of Earth Sciences, BMEE connects students, educators and the
          community with specimens and the environments they record.
        </p>
      </section>
    </div>
  );
}
