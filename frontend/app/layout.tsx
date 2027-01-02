import type { Metadata } from "next";
import { QueryProvider } from "@/lib/queryClient";
import { AuthProvider } from "@/lib/auth";
import { PageViewBeacon } from "@/components/analytics/PageViewBeacon";
import "./globals.css";

export const metadata: Metadata = {
  // Absolute base for share-image URLs (og:image); the site and the API share one public origin.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000"),
  title: "Glass Box",
  description: "Seven AI analysts vote on 15 stocks and funds. Every call is public and the numbers are checked. Free research preview, not investment advice.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;500;600;700;800&family=Marcellus&display=swap"
          rel="stylesheet"
        />
        {/* Sets data-theme before first paint so there's no flash of the
            wrong theme -- must run before CSS/hydration, so it's a blocking
            inline script, not a useEffect (which would run after paint). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("glassbox-theme");if(t==="light"||t==="dark"){document.documentElement.dataset.theme=t;}else if(window.matchMedia("(prefers-color-scheme: dark)").matches){document.documentElement.dataset.theme="dark";}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <AuthProvider>
          <PageViewBeacon />
          <QueryProvider>{children}</QueryProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
