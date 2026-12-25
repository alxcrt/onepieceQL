export const dynamic = "force-dynamic";

import Nav from "@/components/Nav";

export default function MainLayout({
  children, // will be a page or nested layout
}: {
  children: React.ReactNode;
}) {
  return (
    <section className="min-h-screen container mx-auto">
      <Nav />

      {children}

      <footer className="py-10 text-center font-mono text-sm">
        Made by{" "}
        <a className="underline" href="https://alexcretu.com">
          Alex Cretu
        </a>
      </footer>
    </section>
  );
}
