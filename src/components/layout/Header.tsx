"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

const navLinks = [
  { href: "/salons", label: "سالن‌ها" },
  { href: "/services", label: "خدمات" },
];

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("nobino-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = stored === "dark" || (!stored && prefersDark);
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("nobino-theme", next ? "dark" : "light");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-gold/15 bg-white/90 backdrop-blur-md dark:bg-background/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/15">
            <Sparkles className="h-5 w-5 text-gold" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            نوب<span className="text-gold">ینو</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition hover:text-gold",
                pathname.startsWith(link.href)
                  ? "text-gold"
                  : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            onClick={toggleTheme}
            className="rounded-lg p-2 text-muted-foreground hover:bg-gold/10 hover:text-gold"
            aria-label="تغییر تم"
          >
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <Link href="/auth/login">
            <Button variant="outline" size="sm">
              ورود
            </Button>
          </Link>
          <Link href="/auth/register">
            <Button size="sm">ثبت‌نام</Button>
          </Link>
        </div>

        <button
          className="rounded-lg p-2 md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="منو"
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-gold/15 bg-white px-4 py-4 dark:bg-background md:hidden">
          <nav className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="py-2 text-sm font-medium"
              >
                {link.label}
              </Link>
            ))}
            <div className="flex gap-2 pt-2">
              <Link href="/auth/login" className="flex-1" onClick={() => setMenuOpen(false)}>
                <Button variant="outline" className="w-full" size="sm">
                  ورود
                </Button>
              </Link>
              <Link href="/auth/register" className="flex-1" onClick={() => setMenuOpen(false)}>
                <Button className="w-full" size="sm">
                  ثبت‌نام
                </Button>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
