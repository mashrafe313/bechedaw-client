import { Inter, Sora } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AssistantChat from "@/components/AssistantChat";
import { AuthProvider } from "@/context/AuthContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora" });

export const metadata = {
  title: "Bechedaw.com — Community Buy & Sell Marketplace",
  description:
    "Buy and sell pre-owned goods in your community with verified sellers, moderated listings, secure SSLCommerz payments and an AI shopping assistant.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body className={`${inter.variable} ${sora.variable} min-h-screen flex flex-col bg-base-200/50 text-base-content antialiased`}>
        <AuthProvider>
          <Navbar />
          <main className="flex-1 w-full">{children}</main>
          <Footer />
          <AssistantChat />
          <Toaster richColors position="top-center" />
        </AuthProvider>
      </body>
    </html>
  );
}
