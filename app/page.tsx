import Link from "next/link";

const steps = [
  ["Say your dream", "Write it the way you would tell a friend."],
  ["Choose who sees it", "Keep it private, share it with members, or show it to everyone."],
  ["Find your people", "Coming next: discover members whose dreams connect with yours."],
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <h1>Somewhere, someone dreams like you.</h1>
          <p className="lead">Tell us what you want to make, learn or explore. No resume or job title needed.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/login" className="btn">Start with your dream</Link>
            <Link href="/people" className="quiet">Browse as a guest</Link>
          </div>
        </div>
        <svg className="sky" viewBox="0 0 440 340" role="img" aria-label="Example: two related dreams joined by a line">
          <line x1="70" y1="90" x2="300" y2="230" />
          <circle cx="70" cy="90" r="34" fill="var(--you)" opacity=".15" />
          <circle cx="70" cy="90" r="9" fill="var(--you)" />
          <circle cx="300" cy="230" r="34" fill="var(--them)" opacity=".15" />
          <circle cx="300" cy="230" r="9" fill="var(--them)" />
          <text x="115" y="80">“I want to direct films.”</text>
          <text x="180" y="292">“I want to compose for films.”</text>
          <text className="note" x="10" y="330">An example, not real members</text>
        </svg>
      </section>
      <section className="steps">
        {steps.map(([title, body]) => (
          <div key={title}><h2>{title}</h2><p>{body}</p></div>
        ))}
      </section>
    </>
  );
}
