"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: string;
  roles: string[];
}

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dasbor", icon: "📊", roles: ["admin_kwarran", "operator_gudep", "viewer"] },
  { href: "/anggota", label: "Data Anggota", icon: "👥", roles: ["admin_kwarran", "operator_gudep", "viewer"] },
  { href: "/gudep", label: "Gugus Depan", icon: "🏕️", roles: ["admin_kwarran", "viewer"] },
  { href: "/users", label: "Kelola Pengguna", icon: "⚙️", roles: ["admin_kwarran"] },
];

interface SidebarProps {
  role: string;
  namaTampilan: string;
  onClose?: () => void;
}

export default function Sidebar({ role, namaTampilan, onClose }: SidebarProps) {
  const pathname = usePathname();

  const allowedItems = navItems.filter((item) => item.roles.includes(role));

  const roleLabel: Record<string, string> = {
    admin_kwarran: "Admin Kwarran",
    operator_gudep: "Operator Gudep",
    viewer: "Viewer",
  };

  return (
    <aside className="w-64 bg-green-900 min-h-screen flex flex-col">
      {/* Logo */}
      <div className="p-5 border-b border-green-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white overflow-hidden flex-shrink-0 shadow border-2 border-yellow-400">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-pramuka.jpg"
              alt="Logo Pramuka"
              style={{ width: "100%", height: "100%", objectFit: "contain", objectPosition: "center" }}
            />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">Pramuka</p>
            <p className="text-green-300 text-xs">Kwarran Parengan</p>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-green-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-yellow-400 flex items-center justify-center text-green-900 font-bold text-sm flex-shrink-0">
            {namaTampilan.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-medium truncate">{namaTampilan}</p>
            <p className="text-green-300 text-xs">{roleLabel[role] ?? role}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {allowedItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-green-700 text-white"
                  : "text-green-200 hover:bg-green-800 hover:text-white"
              )}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-green-800">
        <form action="/api/auth/logout" method="POST">
          <button
            type="submit"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-green-200 hover:bg-green-800 hover:text-white transition-colors"
          >
            <span>🚪</span> Keluar
          </button>
        </form>
      </div>
    </aside>
  );
}
