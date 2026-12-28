"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BarChart3, FolderTree, Heart, LayoutDashboard, LogOut, Menu, Package,
  PlusCircle, Receipt, ShieldCheck, ShoppingBag, Star, Store, Tags,
  UserCog, Users, Wallet, X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { PrivateRoute } from "./Shared";

const NAV = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
    { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store },
    { href: "/dashboard/user/profile", label: "Profile", icon: UserCog },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller/listings", label: "My Listings", icon: Tags },
    { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: PlusCircle },
    { href: "/dashboard/seller/sales", label: "My Sales", icon: Wallet },
    { href: "/dashboard/seller/purchases", label: "My Purchases", icon: ShoppingBag },
    { href: "/dashboard/seller/profile", label: "Profile", icon: UserCog },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: BarChart3 },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Manage Sellers", icon: ShieldCheck },
    { href: "/dashboard/admin/listings", label: "Manage Listings", icon: Tags },
    { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree },
    { href: "/dashboard/admin/orders", label: "Orders", icon: Package },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
  ],
};

const TITLES = { user: "Buyer Dashboard", seller: "Seller Dashboard", admin: "Admin Dashboard" };

export default function DashboardShell({ role, title, children }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const nav = NAV[role] || NAV.user;

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out. See you soon!");
    router.push("/");
  };

  const sidebar = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-base-300">
        <p className="text-xs uppercase tracking-widest text-primary font-bold">{TITLES[role]}</p>
        <div className="flex items-center gap-3 mt-3">
          <div className="avatar">
            <div className="w-12 rounded-full ring ring-primary ring-offset-2 ring-offset-base-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={user?.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "Bechedaw User")}&background=059669&color=fff&size=150`} alt={user?.name || ""} />
            </div>
          </div>
          <div className="min-w-0">
            <p className="font-bold truncate">{user?.name}</p>
            <p className="text-xs opacity-60 truncate">{user?.email}</p>
            <span className="badge badge-primary badge-xs capitalize mt-1">{user?.role}{user?.sellerStatus ? ` · ${user.sellerStatus}` : ""}</span>
          </div>
        </div>
      </div>
      <ul className="menu p-3 gap-1 flex-1">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = href === `/dashboard/${role}` ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                className={active ? "bg-primary text-primary-content font-semibold" : ""}
              >
                <Icon size={17} /> {label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="p-3 border-t border-base-300">
        <button onClick={handleLogout} className="btn btn-ghost text-error w-full justify-start gap-2">
          <LogOut size={17} /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <PrivateRoute roles={[role]} requireApprovedSeller={role === "seller"}>
      <div className="max-w-[1400px] mx-auto w-full px-4 py-6 lg:py-8">
        <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-6 items-start">
          <aside className="hidden lg:block card bg-base-100 border border-base-300 shadow-sm sticky top-24 overflow-hidden">
            {sidebar}
          </aside>

          <div className="min-w-0">
            <div className="flex items-center gap-3 mb-5">
              <button className="btn btn-ghost btn-circle lg:hidden" onClick={() => setOpen(true)} aria-label="Open dashboard menu">
                <Menu size={22} />
              </button>
              <h1 className="text-2xl md:text-3xl font-extrabold">{title}</h1>
            </div>
            {children}
          </div>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} aria-label="Close menu" />
          <aside className="absolute left-0 top-0 h-full w-72 bg-base-100 shadow-2xl overflow-y-auto">
            <button className="btn btn-ghost btn-circle btn-sm absolute right-2 top-2 z-10" onClick={() => setOpen(false)} aria-label="Close">
              <X size={18} />
            </button>
            {sidebar}
          </aside>
        </div>
      )}
    </PrivateRoute>
  );
}
