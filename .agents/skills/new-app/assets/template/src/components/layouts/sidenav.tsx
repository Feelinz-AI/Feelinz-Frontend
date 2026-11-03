"use client";

import React from "react";
import { AppLogo, AppLogoIcon } from "../atoms/logo";
import {
  LayoutDashboard,
  Boxes,
  Settings,
  User,
  Grip,
} from "lucide-react";
import { Separator } from "../ui/separator";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { usePathname } from "next/navigation";
import { Link } from "next-view-transitions";

export function Sidenav() {
  const pathname = usePathname();

  const navlinks = [
    {
      icon: <LayoutDashboard size={18} />,
      label: "Dashboard",
      path: "/dashboard",
    },
    {
      icon: <Boxes size={18} />,
      label: "Items",
      path: "/dashboard/items",
    },
  ];

  const footerLinks = [
    {
      icon: <Settings size={18} />,
      label: "Settings",
      path: "/dashboard/settings",
    },
    {
      icon: (
        <Avatar className="size-6 text-[10px]">
          <AvatarFallback>AD</AvatarFallback>
        </Avatar>
      ),
      label: "Profile",
      path: "/dashboard/profile",
    },
  ];

  return (
    <div className="w-48 shrink-0 border-r border-border bg-card">
      <div className="group w-16 hover:w-48 duration-150 transition-all p-3 h-full flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2 h-10 px-2">
            <span className="group-hover:hidden">
              <AppLogoIcon width={24} height={24} />
            </span>
            <span className="group-hover:block hidden">
              <AppLogo />
            </span>
          </div>

          <Separator />

          <ul className="text-foreground text-sm space-y-1">
            {navlinks.map((link) => (
              <li key={link.label}>
                <Link
                  className={cn(
                    "flex gap-3 items-center h-10 px-3 hover:bg-muted duration-150 transition cursor-pointer rounded-lg",
                    pathname === link.path
                      ? "border-primary/20 bg-primary/10 border text-primary font-medium"
                      : null
                  )}
                  href={link.path}
                >
                  <span className="shrink-0">{link.icon}</span>
                  <span className="hidden group-hover:block truncate">{link.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <ul className="text-foreground text-sm space-y-1">
          <Separator className="mb-2" />
          {footerLinks.map((link) => (
            <li key={link.label}>
              <Link
                className={cn(
                  "flex gap-3 items-center h-10 px-3 hover:bg-muted duration-150 transition cursor-pointer rounded-lg",
                  pathname.startsWith(link.path)
                    ? "border-primary/20 bg-primary/10 border text-primary font-medium"
                    : null
                )}
                href={link.path}
              >
                <span className="shrink-0">{link.icon}</span>
                <span className="hidden group-hover:block truncate">{link.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Sidenav;
