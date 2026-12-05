import Client from "./Client";

// "_" is the single prerendered page for static export; the client reads the real value from the URL.
export function generateStaticParams() {
  return [{ week: "_" }];
}

export default function Page() {
  return <Client />;
}
