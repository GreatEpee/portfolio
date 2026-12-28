import type { Metadata } from "next";
import { Mona_Sans } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { site } from "@/content/site";
import "./globals.css";

// The width axis lets headings stretch from narrow to wide.
const monaSans = Mona_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-mona",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: {
    title: site.title,
    description: site.description,
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={monaSans.variable}
      data-scroll-behavior="smooth"
    >
      <body className="flex min-h-dvh flex-col font-sans text-[1.0625rem] leading-relaxed antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:bg-surface focus:px-4 focus:py-2 focus:text-ink"
        >
          Skip to content
        </a>
        <div className="grow">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
