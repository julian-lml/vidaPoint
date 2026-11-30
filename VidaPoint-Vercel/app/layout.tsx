import type { Metadata } from "next";
import "./globals.css";
import "./editorial.css";
import { origin } from "./site-origin";
const title = "ACA Health Insurance Guidance | VidaPoint Insurance Group";
const description =
  "Explore ACA Marketplace health insurance with a VidaPoint agent. Choose your state and request a conversation about doctors, prescriptions, and plan costs.";
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title,
  description,
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    siteName: "VidaPoint Insurance Group",
    title,
    description,
    images: [
      {
        url: "/hero.webp",
        width: 1942,
        height: 809,
        alt: "VidaPoint health insurance guidance",
      },
    ],
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
