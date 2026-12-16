import type { Metadata, Viewport } from "next";
import { Rubik_Dirt, Special_Elite, Fraunces } from "next/font/google";
import "./globals.css";

const stamp = Rubik_Dirt({ subsets: ["latin"], weight: "400", variable: "--font-stamp-face" });
const type = Special_Elite({ subsets: ["latin"], weight: "400", variable: "--font-type-face" });
const serif = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-serif" });

export const metadata: Metadata = {
  metadataBase: new URL("https://kronicledebsoc.vercel.app"),
  title: "Kronicle | Literary and Debating Society",
  description: "Per virtutem veritas. The official literary and debating society.",
  openGraph: { siteName: "Kronicle", type: "website", url: "/" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#e9dcc0" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${stamp.variable} ${type.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
