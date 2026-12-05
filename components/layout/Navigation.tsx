"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { name: "Home", href: "/" },
  { name: "Technology", href: "/technology" },
  { name: "Science", href: "/science" },
  { name: "Coding", href: "/coding" },
  { name: "Ideas", href: "/ideas" },
  { name: "Creative", href: "/creative" },
  { name: "Notes", href: "/notes" },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary sections"
      className="hidden lg:flex items-center p-1 rounded-full spatial-inset gap-0.5 text-sm font-medium"
    >
      {SECTIONS.map((item) => {
        const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            prefetch={true}
            className={cn(
              "relative px-3.5 py-1.5 text-xs xl:text-[13px] transition-colors rounded-full",
              isActive
                ? "text-foreground font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <span className="relative z-10">{item.name}</span>
            {isActive && (
              <motion.div
                layoutId="activeNavIndicator"
                className="absolute inset-0 rounded-full bg-white/90 dark:bg-white/15 border border-black/5 dark:border-white/15 shadow-xs -z-0"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
