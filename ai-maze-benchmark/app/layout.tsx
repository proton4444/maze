import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI World Mazes - LLM Maze Solving Benchmark",
  description: "Watch different AI models solve mazes in real-time. A benchmark site inspired by AI World Clocks, using OpenRouter API.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
