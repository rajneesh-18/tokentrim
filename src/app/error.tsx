"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap stack" style={{ paddingTop: "4rem" }}>
      <h1>This page did not load</h1>
      <p>The problem is on our side. Your report is safe if you have its link.</p>
      <button className="btn" onClick={reset}>Try again</button>
    </div>
  );
}
