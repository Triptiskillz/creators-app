import { DM_Sans, Figtree, Geist, Urbanist } from "next/font/google";

// The four fonts offered in "Make it yours" (3g)
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dmsans" });
const urbanist = Urbanist({ subsets: ["latin"], variable: "--font-urbanist" });

export default function WebsiteLayout({ children }) {
  return <div className={`${geist.variable} ${figtree.variable} ${dmSans.variable} ${urbanist.variable}`}>{children}</div>;
}
