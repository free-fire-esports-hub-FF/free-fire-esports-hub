import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Free Fire Esports Hub | Powered by Dark Xcop",
  description: "Find players, build teams and compete in esports tournaments."
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}