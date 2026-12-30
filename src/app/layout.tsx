import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trip-ready check",
  // Links are personal, so keep them out of search results and away from other sites.
  robots: { index: false, follow: false },
  // "no-referrer" would be stricter, but it stops forms working without JavaScript.
  referrer: "same-origin",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
