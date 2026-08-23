"use client";

import { useTheme } from "./ThemeProvider";
import { Sun, Moon, Menu, LogOut, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  MessageSquare,
  LayoutDashboard,
  Activity,
  BarChart3,
  Wrench,
  Database,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { NotificationBell } from "@/components/NotificationBell";
import { useAuthStore } from "@/store/auth";
import { logout } from "@/lib/api";

const mobileNavItems = [
  { href: "/", label: "Chat", icon: MessageSquare },
  { href: "/overview/", label: "Overview", icon: LayoutDashboard },
  { href: "/tables/", label: "Tables", icon: Database },
  { href: "/activity/", label: "Activity", icon: Activity },
  { href: "/monitoring/", label: "Metrics", icon: BarChart3 },
  { href: "/tools/", label: "Tools", icon: Wrench },
];

export function Header() {
  const { theme, toggle } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const role = useAuthStore((s) => s.role);

  return (
    <header className="flex items-center justify-between px-4 h-16 border-b border-border bg-background/90 backdrop-blur-md">
      {/* Brand - centered group */}
      <div className="flex items-center gap-3 flex-1 justify-center md:justify-start md:mr-8">
        <Link href="/" className="flex items-center gap-2 flex-col sm:flex-row sm:items-center gap-x-2 gap-y-0.5 text-foreground hover:opacity-80 transition-opacity" title="DynamoDB Sage">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex-shrink-0">
            <Sparkles className="h-5 w-5 text-white" />
          </span>
          <span className="text-xl font-bold leading-tight whitespace-nowrap">DynamoDB Sage</span>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium text-muted-foreground/80 bg-muted/50 rounded-full border border-border/50 leading-none">
            Type naturally, get results
          </span>
        </Link>
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {role && (
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border text-xs text-muted-foreground capitalize">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {role}
          </span>
        )}
        <NotificationBell />
        <Button variant="ghost" size="icon" onClick={toggle} title="Toggle theme">
          {theme === "dark" ? (
            <Sun className="w-5 h-5 text-muted-foreground" />
          ) : (
            <Moon className="w-5 h-5 text-muted-foreground" />
          )}
        </Button>
        <Button variant="ghost" size="icon" onClick={logout} title="Sign out">
          <LogOut className="w-5 h-5 text-muted-foreground" />
        </Button>
      </div>

      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden ml-2"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        <Menu className="w-5 h-5" />
      </Button>

      {/* Mobile nav dropdown */}
      {mobileOpen && (
        <div className="absolute top-16 left-0 right-0 z-50 bg-background border-b border-border md:hidden">
          <nav className="px-3 py-2 space-y-1">
            {mobileNavItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                    active
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                  )}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
