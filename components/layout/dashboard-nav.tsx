"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bell,
  FileSpreadsheet,
  LayoutDashboard,
  MapPinned,
  Upload,
} from "lucide-react";

import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/locations", label: "Locations", icon: MapPinned },
  { href: "/bills", label: "Bills", icon: BarChart3 },
  { href: "/bills/upload", label: "Upload bill", icon: Upload },
  { href: "/interval-data", label: "Interval data", icon: FileSpreadsheet },
  { href: "/alerts", label: "Alerts", icon: Bell },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav className="grid gap-2">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active =
          pathname === item.href ||
          (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition",
              active
                ? "bg-white/12 text-white"
                : "text-teal-50/70 hover:bg-white/8 hover:text-white",
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
