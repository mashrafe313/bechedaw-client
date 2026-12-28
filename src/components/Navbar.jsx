"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell, CalendarCheck, LayoutDashboard, LogOut, Menu, Moon, Search,
  Settings, ShoppingBag, Store, Sun, Tag, X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth, dashboardPath } from "@/context/AuthContext";
import { api } from "@/lib/api";

const links = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [theme, setTheme] = useState("light");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem("bch-theme") || "light";
    setTheme(saved);
    document.documentElement.setAttribute("data-theme", saved);
  }, []);

  useEffect(() => {
    if (!user) return;
    api.get("/api/sellers/notifications")
      .then((r) => { setNotifications(r.data || []); setUnread(r.unread || 0); })
      .catch(() => {});
  }, [user, pathname]);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("bch-theme", next);
    document.documentElement.setAttribute("data-theme", next);
  };

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out. See you soon!");
    router.push("/");
  };

  const submitSearch = (e) => {
    e.preventDefault();
    router.push(`/listings${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ""}`);
    setMobileOpen(false);
  };

  const markRead = async () => {
    try {
      await api.patch("/api/sellers/notifications/read");
      setUnread(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch { /* ignore */ }
  };

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const profileHref =
    user?.role === "admin" ? "/dashboard/admin" : user?.role === "seller" ? "/dashboard/seller/profile" : "/dashboard/user/profile";
  const ordersHref = user?.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders";

  return (
    <header className="sticky top-0 z-50 bg-base-100/95 backdrop-blur border-b border-base-300 shadow-sm">
      <div className="navbar max-w-7xl mx-auto w-full px-2 sm:px-4 gap-1 sm:gap-2 min-h-14">
        <div className="navbar-start w-auto">
          <button className="btn btn-ghost btn-sm px-2 lg:hidden" aria-label="Toggle menu" onClick={() => setMobileOpen((v) => !v)}>
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <Link href="/" className="flex items-center gap-1.5 sm:gap-2 text-base sm:text-xl font-extrabold whitespace-nowrap font-display">
            <span className="bg-primary text-primary-content rounded-xl p-1.5"><Tag size={20} /></span>
            Bechedaw<span className="text-accent -ml-2">.com</span>
          </Link>
        </div>

        <nav className="navbar-center hidden lg:flex flex-1 justify-center">
          <ul className="menu menu-horizontal px-1 gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={isActive(l.href) ? "text-primary font-bold" : ""}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="navbar-end w-auto flex-none ml-auto gap-0.5 sm:gap-1">
          <form onSubmit={submitSearch} className="hidden md:flex items-center">
            <label className="input input-bordered input-sm flex items-center gap-2 w-44 xl:w-56">
              <Search size={15} className="opacity-60" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products…" className="grow" />
            </label>
          </form>
          <button onClick={toggleTheme} className="btn btn-ghost btn-circle btn-sm" aria-label="Toggle dark mode">
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {loading ? (
            <span className="loading loading-spinner loading-sm" />
          ) : user ? (
            <>
              <div className="dropdown dropdown-end">
                <button tabIndex={0} className="btn btn-ghost btn-circle btn-sm" aria-label="Notifications" onClick={markRead}>
                  <span className="indicator">
                    <Bell size={19} />
                    {unread > 0 && <span className="badge badge-error badge-xs indicator-item">{unread}</span>}
                  </span>
                </button>
                <ul tabIndex={0} className="menu dropdown-content bg-base-100 rounded-box z-50 mt-3 w-[calc(100vw-2rem)] max-w-80 p-2 shadow-lg border border-base-300 max-h-96 overflow-y-auto">
                  <li className="menu-title">Notifications</li>
                  {notifications.length === 0 && <li className="px-3 py-2 opacity-60">No notifications yet</li>}
                  {notifications.map((n) => (
                    <li key={n._id} className="px-3 py-2">
                      <p className="font-semibold text-sm">{n.title}</p>
                      <p className="text-xs opacity-70">{n.message}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="dropdown dropdown-end">
                <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar" title={user.name}>
                  <div className="w-9 sm:w-10 rounded-full ring ring-primary ring-offset-2 ring-offset-base-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || "Bechedaw User")}&background=059669&color=fff&size=150`} alt={user.name || "Profile"} />
                  </div>
                </div>
                <ul tabIndex={0} className="menu dropdown-content bg-base-100 rounded-box z-50 mt-3 w-64 p-2 shadow-lg border border-base-300">
                  <li className="menu-title">
                    <span className="text-base-content">{user.name}</span>
                    <span className="text-xs font-normal opacity-60">{user.email} · {user.role}</span>
                  </li>
                  <li><Link href={dashboardPath(user)}><LayoutDashboard size={16} /> Dashboard</Link></li>
                  {user.role === "seller" && (
                    <li><Link href="/dashboard/seller/listings"><Store size={16} /> My Listings</Link></li>
                  )}
                  {user.role !== "admin" && (
                    <li><Link href={ordersHref}><ShoppingBag size={16} /> My Orders</Link></li>
                  )}
                  <li><Link href={profileHref}><Settings size={16} /> Profile Settings</Link></li>
                  <li><button onClick={handleLogout} className="text-error"><LogOut size={16} /> Logout</button></li>
                </ul>
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm hidden sm:inline-flex">Login</Link>
              <Link href="/register" className="btn btn-primary btn-sm px-2.5 sm:px-4">Register</Link>
            </>
          )}
        </div>
      </div>

      {mobileOpen && (
        <nav className="lg:hidden border-t border-base-300 px-4 py-3">
          <form onSubmit={submitSearch} className="md:hidden mb-2">
            <label className="input input-bordered flex items-center gap-2">
              <Search size={16} className="opacity-60" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products…" className="grow" />
            </label>
          </form>
          <ul className="menu w-full">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setMobileOpen(false)} className={isActive(l.href) ? "text-primary font-bold" : ""}>
                  {l.label}
                </Link>
              </li>
            ))}
            {!user && <li><Link href="/login" onClick={() => setMobileOpen(false)}><CalendarCheck size={16} /> Login</Link></li>}
          </ul>
        </nav>
      )}
    </header>
  );
}
