import type { Metadata } from "next";
import { Geist, Geist_Mono ,Inter} from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "DeepResearch",
    description: "DeepResearch 研究会话工作区",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="zh-CN"
            className={`${inter.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
            <body className="flex min-h-full flex-col [font-family:var(--font-geist-sans),sans-serif]">{children}</body>
        </html>
    );
}
