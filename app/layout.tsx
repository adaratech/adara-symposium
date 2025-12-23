import type { Metadata } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Adara Symposium",
  description:
    "Multi-perspective synthesis through structured intellectual debate. Upload expert knowledge bases and watch them engage in dialectical discourse.",
  keywords: ["AI", "Symposium", "Dialectic", "Debate", "Synthesis", "Google AI", "Gemini", "Multi-perspective"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased min-h-screen bg-background text-foreground">
        <ThemeProvider defaultTheme="system" storageKey="adara-theme">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
