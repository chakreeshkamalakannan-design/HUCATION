"use client";
export default function Failed({ reset }: { reset: () => void }) {
  return <div className="page"><h1 className="text-3xl">Something went wrong</h1><button className="quiet justify-self-start" onClick={reset}>Try again</button></div>;
}
