import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
    HomeIcon, CalendarDaysIcon, BarChart3Icon, Settings2Icon,
    LogOutIcon, BellIcon, Wand2Icon, Share2Icon, MenuIcon, XIcon, SunIcon, MoonIcon,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

const navItems = [
    { icon: HomeIcon, label: "Dashboard", path: "/dashboard" },
    { icon: CalendarDaysIcon, label: "Calendar", path: "/calendar" },
    { icon: Wand2Icon, label: "AI Composer", path: "/ai-composer" },
    { icon: Share2Icon, label: "Accounts", path: "/accounts" },
    { icon: BarChart3Icon, label: "Analytics", path: "/analytics" },
    { icon: Settings2Icon, label: "Settings", path: "/settings" },
];

export default function Layout() {
    const location = useLocation();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { theme, toggle } = useTheme();
    const { user, logout } = useAuth();
    const dark = theme === "dark";

    const pageTitle = navItems.find((n) => n.path === location.pathname)?.label ?? "Dashboard";

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const userInitial = user?.name?.charAt(0).toUpperCase() ?? "U";

    const SidebarContent = () => (
        <>
            <Link to="/" className="flex items-center gap-3 px-2 mb-8">
                <img src="/logo.png" alt="Arsh Logo" className="h-10 w-auto" />
                <span className={`text-xl font-semibold font-serif ${dark ? "text-white" : "text-slate-800"}`}>Arsh Scheduler</span>
            </Link>

            <nav className="space-y-1 flex-1">
                {navItems.map(({ icon: Icon, label, path }) => {
                    const active = location.pathname === path;
                    return (
                        <Link
                            key={label}
                            to={path}
                            onClick={() => setSidebarOpen(false)}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                                active
                                    ? "bg-blue-500/10 text-blue-600"
                                    : dark
                                    ? "text-slate-400 hover:bg-slate-800 hover:text-white"
                                    : "text-slate-500 hover:bg-blue-50 hover:text-slate-800"
                            }`}
                        >
                            <Icon className="size-4 shrink-0" />
                            {label}
                        </Link>
                    );
                })}
            </nav>

            {user && (
                <div className={`mt-6 pt-4 border-t ${dark ? "border-slate-700" : "border-slate-100"}`}>
                    <div className="flex items-center gap-3 px-3 py-2">
                        <div className="size-8 rounded-full bg-blue-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                            {userInitial}
                        </div>
                        <div className="min-w-0">
                            <p className={`text-sm font-medium truncate ${dark ? "text-white" : "text-slate-800"}`}>{user.name}</p>
                            <p className={`text-xs truncate ${dark ? "text-slate-50" : "text-slate-50"}`}>{user.email}</p>
                        </div>
                    </div>
                </div>
            )}

            <button
                onClick={handleLogout}
                className={`mt-2 flex items-center gap-2 px-3 py-2 text-sm rounded-xl transition-colors w-full ${
                    dark ? "text-slate-400 hover:bg-slate-800 hover:text-cyan-400" : "text-slate-50 hover:text-blue-600 hover:bg-blue-50"
                }`}
            >
                <LogOutIcon className="size-4" />
                Sign Out
            </button>
        </>
    );

    return (
        <div className={`min-h-screen flex ${dark ? "bg-[#020810]" : "bg-[#040d1a]"}`}>  
                  {/* Desktop Sidebar */}
            <aside className={`w-64 shrink-0 hidden md:flex flex-col py-6 px-4 border-r ${dark ? "bg-[#071428] border-slate-700/50" : "bg-[#071428] border-slate-700/50"}`}>
                <SidebarContent />
            </aside>

            {/* Mobile Sidebar */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
                    <aside className={`absolute left-0 top-0 bottom-0 w-64 flex flex-col py-6 px-4 shadow-2xl ${dark ? "bg-[#071428]" : "bg-white"}`}>
                        <button className={`absolute top-4 right-4 ${dark ? "text-slate-100" : "text-slate-100"}`} onClick={() => setSidebarOpen(false)}>
                            <XIcon className="size-5" />
                        </button>
                        <SidebarContent />
                    </aside>
                </div>
            )}

            {/* Main */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className={`h-16 flex items-center justify-between px-6 border-b ${dark ? "bg-[#071428] border-slate-700/50" : "bg-[#071428] border-slate-700/50"}`}>
                    <div className="flex items-center gap-3">
                        <button className={`md:hidden ${dark ? "text-slate-400" : "text-slate-500"}`} onClick={() => setSidebarOpen(true)}>
                            <MenuIcon className="size-5" />
                        </button>
                        <h1 className={`text-lg font-semibold font-serif ${dark ? "text-white" : "text-slate-800"}`}>{pageTitle}</h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={toggle}
                            className={`p-2 rounded-xl transition-colors ${dark ? "text-slate-400 hover:bg-slate-700 hover:text-yellow-400" : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"}`}
                            title="Toggle dark mode"
                        >
                            {dark ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />}
                        </button>
                        <button className={`relative p-2 rounded-xl transition-colors ${dark ? "text-slate-400 hover:bg-slate-700" : "text-slate-400 hover:bg-slate-100"}`}>
                            <BellIcon className="size-5" />
                            <span className="absolute top-1.5 right-1.5 size-1.5 bg-blue-500 rounded-full" />
                        </button>
                        <div className="size-8 rounded-full bg-blue-600 text-white font-semibold text-sm flex items-center justify-center">
                            {userInitial}
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}