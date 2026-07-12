import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PersistStorage } from "@/components/persist-storage";

export const metadata: Metadata = {
  title: "Momentum OS",
  description:
    "A weekly decision-accountability instrument with a frictionless daily input.",
  applicationName: "Momentum OS",
  icons: { icon: "/icon.svg" },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Momentum OS",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0c10",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <PersistStorage />
      </body>
    </html>
  );
}
