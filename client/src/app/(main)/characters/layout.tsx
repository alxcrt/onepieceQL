import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "One Piece characters, OnePieceQL",
  description: "Search One Piece characters and see their bounty, crew and jobs.",
  alternates: { canonical: "/characters" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
