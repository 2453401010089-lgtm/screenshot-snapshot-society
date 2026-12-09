import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "HOME" },
  { to: "/collection", label: "COLLECTION" },
  { to: "/our-story", label: "OUR STORY" },
  { to: "/about", label: "ABOUT US" },
] as const;

export function SiteHeader({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onDark = tone === "dark" && !scrolled && !open;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-700",
        scrolled || open
          ? "bg-background/90 backdrop-blur-md border-b border-border/60"
          : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6 md:px-10">
        <Link
          to="/"
          className={cn(
            "font-display text-xl tracking-[0.18em] md:text-2xl",
            onDark ? "text-ivory" : "text-burgundy",
          )}
        >
          MADE TO BLOOM
        </Link>

        <nav className="hidden items-center gap-10 lg:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: true }}
              className={cn(
                "eyebrow link-underline",
                onDark ? "text-ivory/90" : "text-ink/80 hover:text-burgundy",
              )}
            >
              {n.label}
            </Link>
          ))}
          <Link
            to="/shop"
            search={{ line: undefined }}
            className={cn(onDark ? "btn-glass !px-6 !py-3" : "btn-bloom !px-6 !py-3")}
          >
            SHOP NOW
          </Link>
        </nav>

        <button
          type="button"
          className={cn("lg:hidden", onDark ? "text-ivory" : "text-burgundy")}
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Đóng menu" : "Mở menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav
          className="animate-fade border-t border-border/60 bg-background px-6 pb-10 pt-6 lg:hidden"
          aria-label="Mobile"
        >
          <ul className="flex flex-col gap-6">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link
                  to={n.to}
                  onClick={() => setOpen(false)}
                  className="font-display text-3xl text-burgundy"
                >
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="pt-2">
              <Link
                to="/shop"
                search={{ line: undefined }}
                onClick={() => setOpen(false)}
                className="btn-bloom w-full"
              >
                SHOP NOW
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
