import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/alegreya/400.css";
import "@fontsource/alegreya/400-italic.css";
import "@fontsource/alegreya/700.css";
import "@fontsource/kalam/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Ghost Festival Scroll",
  description: "A mystery told on a Song dynasty handscroll. Look at it by the light of the horn.",
};

export const viewport: Viewport = {
  themeColor: "#1d1511",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
