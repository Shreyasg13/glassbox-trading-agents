import Client from "./Client";

// "_" is the single prerendered page for static export; the client reads the real id from the URL.
export function generateStaticParams() {
  return [{ id: "_" }];
}

export default function Page() {
  return <Client />;
}
