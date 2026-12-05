"use client";

import { useState, useEffect } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { SearchModal } from "@/components/search/SearchModal";
import { usePathname } from "next/navigation";

export function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();

  const isStudio = pathname.startsWith("/studio");
  const isAuth = pathname === "/login" || pathname === "/signup";

  useEffect(() => {
    if (isStudio || isAuth) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isStudio, isAuth]);

  if (isStudio || isAuth) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header onOpenSearch={() => setSearchOpen(true)} />
      <div className="flex-1">{children}</div>
      <Footer />
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
