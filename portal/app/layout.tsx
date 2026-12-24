import type { Metadata } from "next";
import "./pilot.css";
export const metadata: Metadata = {
  title: "DDCB · Research pilot",
  description: "Private dot pack submissions and independent reviews",
  robots: {index:false,follow:false},
};
export default function RootLayout({children}: {children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
