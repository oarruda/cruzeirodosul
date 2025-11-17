import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { CartProvider } from "@/context/CartProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { FirebaseClientProvider } from "@/firebase";
import BodyWrapper from "@/components/BodyWrapper";

export const metadata: Metadata = {
  title: "Cupcakes Lisboa",
  description: "Os cupcakes mais deliciosos, a um clique de distância!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&family=PT+Sans:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased flex flex-col min-h-screen">
        <FirebaseClientProvider>
          <CartProvider>
            <BodyWrapper>
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
              <Toaster />
            </BodyWrapper>
          </CartProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
