"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabaseBrowserClient";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  HiChartBar, 
  HiUsers, 
  HiSparkles, 
  HiCube, 
  HiCog,
  HiOutlineCollection,
  HiDocumentText
} from "react-icons/hi";
import { GiWheat, GiCow } from "react-icons/gi";
import { FaTractor } from "react-icons/fa";
import { IconType } from "react-icons";

type UserRole = "admin" | "field_worker" | "warehouse_manager" | "veterinary" | "worker" | "chief_mechanic";

interface SidebarProps {
  userRole: UserRole | null;
  userName: string | null;
  userPosition: string | null;
}

const menuItems: {
  label: string;
  href: string;
  icon: IconType;
  roles: UserRole[];
}[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: HiChartBar,
    roles: ["admin", "field_worker", "warehouse_manager", "veterinary", "worker", "chief_mechanic"],
  },
  {
    label: "Працівники",
    href: "/admin/employees",
    icon: HiUsers,
    roles: ["admin"],
  },
  {
    label: "Поля",
    href: "/dashboard/fields",
    icon: GiWheat,
    roles: ["admin", "field_worker", "worker"],
  },
  {
    label: "Культури",
    href: "/dashboard/crops",
    icon: HiSparkles,
    roles: ["admin", "field_worker", "worker"],
  },
  {
    label: "Склад",
    href: "/dashboard/warehouse",
    icon: HiCube,
    roles: ["admin", "warehouse_manager"],
  },
  {
    label: "Тварини",
    href: "/dashboard/animals",
    icon: GiCow,
    roles: ["admin", "veterinary", "worker"],
  },
  {
    label: "Техніка",
    href: "/dashboard/machinery",
    icon: FaTractor,
    roles: ["admin", "chief_mechanic"],
  },
  {
    label: "Операції на полях",
    href: "/dashboard/operations",
    icon: HiCog,
    roles: ["admin", "field_worker", "worker"],
  },
  {
    label: "Використані ресурси",
    href: "/dashboard/operation-resources",
    icon: HiOutlineCollection,
    roles: ["admin", "field_worker", "warehouse_manager", "worker"],
  },
  {
    label: "Аналітика",
    href: "/dashboard/analytics",
    icon: HiChartBar,
    roles: ["admin", "field_worker"],
  },
  {
    label: "Звіти",
    href: "/dashboard/reports",
    icon: HiDocumentText,
    roles: ["admin", "field_worker", "warehouse_manager"],
  },
];

export function Sidebar({ userRole, userName, userPosition }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const visibleItems = menuItems.filter((item) =>
    userRole ? item.roles.includes(userRole) : false
  );

  const isExpanded = isHovered || isOpen;

  return (
    <>
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`h-screen lg:h-full bg-white shadow-lg transition-all duration-300 ease-in-out flex-shrink-0 ${
          isExpanded ? "w-64" : "w-16"
        } ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } fixed lg:relative z-40`}
      >
        <div className="flex h-full flex-col border-r border-slate-200">
          <div className="border-b border-slate-200 p-4 lg:p-6">
            {isExpanded && (
              <div className="mt-2 space-y-1">
                {userName && (
                  <p className="text-lg text-slate-600">{userName}</p>
                )}
                {userPosition && (
                  <span className="inline-block rounded-full bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-700">
                    {userPosition}
                  </span>
                )}
              </div>
            )}
          </div>

          <nav className="flex-1 overflow-y-auto p-2 lg:p-4">
            <ul className="space-y-2">
              {visibleItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "text-slate-700 hover:bg-slate-50"
                      } ${isExpanded ? "justify-start" : "justify-center"}`}
                      title={!isExpanded ? item.label : undefined}
                    >
                      <Icon className="h-5 w-5 flex-shrink-0" />
                      {isExpanded && (
                        <span className="whitespace-nowrap">{item.label}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="border-t border-slate-200 p-2 lg:p-4">
            <button
              onClick={handleLogout}
              className={`w-full rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 ${
                isExpanded ? "text-center" : "flex items-center justify-center"
              }`}
              title={!isExpanded ? "Вийти" : undefined}
            >
              {isExpanded ? "Вийти" : "🚪"}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

