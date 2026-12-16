import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap stack" style={{ paddingTop: "4rem" }}>
      <h1>Page not found</h1>
      <p>The link may be cut off. Check it, or start a new report.</p>
      <Link className="btn" href="/">Check my bill</Link>
    </div>
  );
}
