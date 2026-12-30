import Link from "next/link";
export default function NotFound() {
  return <div className="page"><h1 className="text-3xl">This page does not exist</h1><Link href="/" className="underline">Go to Hucation home</Link></div>;
}
