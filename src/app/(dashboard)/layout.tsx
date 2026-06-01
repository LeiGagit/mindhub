"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Suspense, useEffect, useState } from "react";

const navItems = [
  { href: "/links", label: "链接", icon: "🔗" },
  { href: "/events", label: "日程", icon: "📅" },
  { href: "/notes", label: "笔记", icon: "📝" },
  { href: "/categories", label: "分类", icon: "🏷️" },
];

function SearchInput() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentSearch = searchParams.get("q") || "";

  function handleSearch(term: string) {
    const params = new URLSearchParams(searchParams);
    if (term) {
      params.set("q", term);
    } else {
      params.delete("q");
    }
    router.replace(`${pathname}?${params.toString()}`);
  }

  return (
    <Input
      placeholder="搜索..."
      defaultValue={currentSearch}
      onChange={(e) => handleSearch(e.target.value)}
      className="w-full max-w-sm"
    />
  );
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="w-9 h-9" />;

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      title={theme === "dark" ? "切换到浅色模式" : "切换到深色模式"}
    >
      {theme === "dark" ? "☀️" : "🌙"}
    </Button>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="hidden w-64 border-r bg-zinc-50 dark:bg-zinc-900 md:flex md:flex-col">
        <div className="flex h-16 items-center px-6">
          <Link href="/links" className="text-xl font-bold">
            MindHub
          </Link>
        </div>
        <Separator />
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <header className="flex h-14 items-center gap-4 border-b px-4">
          <Link href="/links" className="text-lg font-bold md:hidden">
            MindHub
          </Link>
          <nav className="flex gap-2 md:hidden">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md p-2 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                {item.icon}
              </Link>
            ))}
          </nav>
          <div className="flex-1 flex justify-center md:justify-end items-center gap-2">
            <Suspense>
              <SearchInput />
            </Suspense>
            <ThemeToggle />
          </div>
        </header>
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
