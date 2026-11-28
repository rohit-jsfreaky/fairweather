import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const serif = localFont({ src: "../../fonts/DMSerifDisplay-Regular.ttf", weight: "400", variable: "--font-dm-serif" });
const sans = localFont({
  src: [
    { path: "../../fonts/Lato-Regular.ttf", weight: "400" },
    { path: "../../fonts/Lato-Bold.ttf", weight: "700" },
    { path: "../../fonts/Lato-Black.ttf", weight: "900" },
  ],
  variable: "--font-lato",
});

export const metadata: Metadata = {
  title: "Fairweather · Pick the outdoor date that history says stays dry",
  description: "Choose a place and the dates you're weighing. Fairweather reads 30 years of daily weather there and shows how often each date was wet, hot or gusty, then makes the date comparison PDF, the client email and a date card. Built with Hyper Elements.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
