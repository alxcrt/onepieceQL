import type { Metadata } from "next";
import "./globals.css";
import { ApolloWrapper } from "@/providers/apollo-provider";
import localFont from "next/font/local";

const playfair = localFont({
  src: [
    {
      path: "../../public/fonts/PlayfairDisplay-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/PlayfairDisplay-Bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../public/fonts/PlayfairDisplay-Black.ttf",
      weight: "900",
      style: "normal",
    },
  ],
  variable: "--font-playfair-face",
});

const alwaysInMyHeart = localFont({
  src: [
    {
      path: "../../public/fonts/Always In My Heart.ttf",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-always-in-my-heart",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://onepieceql.com/"),
  title: "OnePieceQL, a GraphQL API for One Piece",
  description:
    "A free GraphQL API for One Piece data. Search for characters, crews and devil fruits.",
  authors: [{ name: "Alex Cretu", url: "https://alexcretu.com" }],
  openGraph: {
    type: "website",
    siteName: "OnePieceQL",
    images: [{ url: "/og.jpg", width: 1280, height: 720 }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          defer
          src="https://rybbit.alexcretu.com/api/script.js?siteId=09f02c215d3d"
        ></script>
      </head>
      <body
        className={`${playfair.variable} ${alwaysInMyHeart.variable} bg-bg backdrop-grayscale backdrop-brightness-50 backdrop-contrast-200`}
      >
        <ApolloWrapper>{children}</ApolloWrapper>
      </body>
    </html>
  );
}
