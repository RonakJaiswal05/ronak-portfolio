import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Onest, Unbounded } from "next/font/google";
import { portfolio } from "@/content/portfolio";
import { MODE_SCRIPT } from "@/lib/mode";
import "./globals.css";

const display = Unbounded({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});
const body = Onest({ variable: "--font-body", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500"] });

const { profile } = portfolio;
const description = `${profile.name}, ${profile.role.toLowerCase()} in ${profile.location}. ${profile.headline} Explore the work as a 3D solar system or a classic page.`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: { default: `${profile.name} · ${profile.role}`, template: `%s · ${profile.name}` },
  description,
  applicationName: "Orbit",
  authors: [{ name: profile.name, url: profile.siteUrl }],
  keywords: ["Shopify developer", "web developer", "CRO", "ecommerce", "Mumbai", "portfolio", profile.name],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    title: `${profile.name} · ${profile.role}`,
    description,
    url: "/",
    siteName: `${profile.name} — Orbit`,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: `${profile.name} · ${profile.role}`, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#05060b",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-mode is set by MODE_SCRIPT before hydration, hence suppressHydrationWarning.
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Must be a plain inline script in <head>: it runs during parsing, before
            first paint, so the right view is painted first. (next/script's
            beforeInteractive defers it until the runtime JS has loaded.) */}
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
