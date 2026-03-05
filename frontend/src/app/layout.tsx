import type { Metadata } from "next";
import "./globals.css";

// Metadata appears in the browser tab and in search engines
export const metadata: Metadata = {
  title: "Document Processor",
  description: "Upload a file and extract text with OCR",
};

// RootLayout wraps every page. `children` is whatever page is currently shown.
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
