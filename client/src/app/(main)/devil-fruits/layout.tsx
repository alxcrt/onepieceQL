import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "One Piece devil fruits, OnePieceQL",
  description: "Every devil fruit in the OnePieceQL API.",
  alternates: { canonical: "/devil-fruits" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
