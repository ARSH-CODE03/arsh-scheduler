import { useState } from "react";
import { SaveIcon, BellIcon, ShieldIcon, PaletteIcon, UserIcon, CheckIcon, SunIcon, MoonIcon, MonitorIcon } from "lucide-react";
import toast from "react-hot-toast";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../context/AuthContext";

const sections = [
    { id: "profile", label: "Profile", icon: UserIcon },
    { id: "notifications", label: "Notifications", icon: BellIcon },
    { id: "security", label: "Security", icon: ShieldIcon },
    { id: "appearance", label: "Appearance", icon: PaletteIcon },
];

export default function Settings() {
    const { theme, setTheme } = useTheme();
    const { user, token, updateUser } = useAuth();

    const [activeSection, setActiveSection] = useState("profile");
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState("");
    const [name, setName] = useState(user?.name ?? "");
    const [email, setEmail] = useState(user?.email ?? "");
    const [timezone, setTimezone] = useState(user?.timezone ?? "Asia/Kolkata");
    const [notifications, setNotifications] = useState(user?.notifications ?? {
        postPublished: true, scheduledReminder: true, weeklyReport: false, accountAlerts: true,
    });
    const [currentPw, setCurrentPw] = useState("");
    const [newPw, setNewPw] = useState("");
    const [confirmPw, setConfirmPw] = useState("");

    const card = "bg-[#0b1528] border-[#1e3a5f]";
    const text = "text-slate-100";
    const subtext = "text-slate-400";
    const inputCls = "bg-[#0a1525] border-[#1e3a5f] text-slate-200 focus:border-blue-500 placeholder:text-slate-600 outline-none";
    const labelCls = "text-slate-400";
    const authHeaders = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

    const save = async () => {
        setError("");
        try {
            if (activeSection === "security") {
                if (!currentPw || !newPw || !confirmPw) { setError("Please fill all fields."); return; }
                if (newPw !== confirmPw) { setError("Passwords do not match."); toast.error("Passwords do not match!"); return; }
                if (newPw.length < 6) { setError("Password must be at least 6 characters."); return; }
                const res = await fetch(`${API_URL}/auth/change-password`, {
                    method: "PUT", headers: authHeaders,
                    body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
                });
                const data = await res.json();
                if (!data.success) { setError(data.message); toast.error(data.message); return; }
                setCurrentPw(""); setNewPw(""); setConfirmPw("");
                toast.success("Password changed successfully! ");
            } else if (activeSection === "profile" || activeSection === "notifications") {
                const res = await fetch(`${API_URL}/auth/update-profile`, {
                    method: "PUT", headers: authHeaders,
                    body: JSON.stringify({ name, email, timezone, notifications }),
                });
                const data = await res.json();
                if (!data.success) { setError(data.message); toast.error(data.message); return; }
                updateUser({ name, email, timezone, notifications });
                toast.success("Settings saved! ");
            }
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch {
            setError("Failed to save. Please try again.");
            toast.error("Failed to save settings!");
        }
    };

    return (
        <div className="p-6 max-w-4xl">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-1">
                    <nav className="space-y-1">
                        {sections.map(({ id, label, icon: Icon }) => (
                            <button key={id} onClick={() => { setActiveSection(id); setError(""); }}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                                    activeSection === id ? "bg-blue-600/10 text-blue-400"
                                    : "text-slate-400 hover:bg-[#0f1c35] hover:text-slate-200"
                                }`}>
                                <Icon className="size-4" />{label}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className={`md:col-span-3 rounded-2xl border p-6 space-y-6 ${card}`}>
                    {error && <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>}

                    {activeSection === "profile" && (
                        <>
                            <h3 className={`text-sm font-semibold ${text}`}>Profile Information</h3>
                            <div className="flex items-center gap-4">
                                <div className="size-16 rounded-full bg-blue-600 text-white font-bold text-2xl flex items-center justify-center">{name.charAt(0).toUpperCase()}</div>
                                <div><p className={`text-sm font-medium ${text}`}>{name}</p><p className={`text-xs ${subtext}`}>{email}</p></div>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className={`block text-xs font-medium mb-1.5 ${labelCls}`}>Full Name</label>
                                    <input className={`w-full border rounded-xl px-4 py-2.5 text-sm transition-colors ${inputCls}`} value={name} onChange={(e) => setName(e.target.value)} />
                                </div>
                                <div>
                                    <label className={`block text-xs font-medium mb-1.5 ${labelCls}`}>Email Address</label>
                                    <input type="email" className={`w-full border rounded-xl px-4 py-2.5 text-sm transition-colors ${inputCls}`} value={email} onChange={(e) => setEmail(e.target.value)} />
                                </div>
                                <div>
                                    <label className={`block text-xs font-medium mb-1.5 ${labelCls}`}>Timezone</label>
                                    <select className={`w-full border rounded-xl px-4 py-2.5 text-sm transition-colors ${inputCls}`} value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                                        <option value="Asia/Kolkata">Asia/Kolkata (IST +5:30)</option>
                                        <option value="America/New_York">America/New_York (EST)</option>
                                        <option value="Europe/London">Europe/London (GMT)</option>
                                        <option value="Asia/Dubai">Asia/Dubai (GST +4)</option>
                                    </select>
                                </div>
                            </div>
                        </>
                    )}

                    {activeSection === "notifications" && (
                        <>
                            <h3 className={`text-sm font-semibold ${text}`}>Notification Preferences</h3>
                            <div className="space-y-1">
                                {(Object.entries(notifications) as [keyof typeof notifications, boolean][]).map(([key, value]) => {
                                    const labels: Record<string, string> = {
                                        postPublished: "Post published successfully",
                                        scheduledReminder: "Upcoming scheduled post reminder",
                                        weeklyReport: "Weekly analytics report",
                                        accountAlerts: "Account connection alerts",
                                    };
                                    return (
                                        <div key={key} className="flex items-center justify-between py-3.5 border-b last:border-0 border-[#1e3a5f]">
                                            <span className="text-sm text-slate-300">{labels[key]}</span>
                                            <button onClick={() => setNotifications((prev) => ({ ...prev, [key]: !prev[key] }))}
                                                className={`relative w-10 h-5 rounded-full transition-colors ${value ? "bg-blue-600" : "bg-[#1e3a5f]"}`}>
                                                <span className={`absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform ${value ? "translate-x-5" : ""}`} />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}

                    {activeSection === "security" && (
                        <>
                            <h3 className={`text-sm font-semibold ${text}`}>Change Password</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className={`block text-xs font-medium mb-1.5 ${labelCls}`}>Current Password</label>
                                    <input type="password" placeholder="Enter current password" className={`w-full border rounded-xl px-4 py-2.5 text-sm transition-colors ${inputCls}`} value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} />
                                </div>
                                <div>
                                    <label className={`block text-xs font-medium mb-1.5 ${labelCls}`}>New Password</label>
                                    <input type="password" placeholder="Enter new password" className={`w-full border rounded-xl px-4 py-2.5 text-sm transition-colors ${inputCls}`} value={newPw} onChange={(e) => setNewPw(e.target.value)} />
                                </div>
                                <div>
                                    <label className={`block text-xs font-medium mb-1.5 ${labelCls}`}>Confirm New Password</label>
                                    <input type="password" placeholder="Confirm new password" className={`w-full border rounded-xl px-4 py-2.5 text-sm transition-colors ${inputCls}`} value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} />
                                </div>
                            </div>
                        </>
                    )}

                    {activeSection === "appearance" && (
                        <>
                            <h3 className={`text-sm font-semibold ${text}`}>Appearance</h3>
                            <div>
                                <p className={`text-xs font-medium mb-3 ${labelCls}`}>Theme</p>
                                <div className="grid grid-cols-3 gap-3">
                                    {[{ id: "light" as const, label: "Light", icon: SunIcon }, { id: "dark" as const, label: "Dark", icon: MoonIcon }].map(({ id, label, icon: Icon }) => (
                                        <button key={id} onClick={() => { setTheme(id); toast.success(`${label} mode enabled!`); }}
                                            className={`flex flex-col items-center gap-2 border rounded-xl p-4 text-sm font-medium transition-colors ${
                                                theme === id ? "border-blue-500 text-blue-400 bg-blue-500/10" : "border-[#1e3a5f] text-slate-400 hover:border-blue-500/40"
                                            }`}>
                                            <Icon className="size-5" />{label}
                                        </button>
                                    ))}
                                    <button onClick={() => setTheme(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")}
                                        className="flex flex-col items-center gap-2 border rounded-xl p-4 text-sm font-medium transition-colors border-[#1e3a5f] text-slate-400 hover:border-blue-500/40">
                                        <MonitorIcon className="size-5" />System
                                    </button>
                                </div>
                                <p className={`text-xs mt-3 ${subtext}`}>Currently: <span className="font-medium text-blue-400 capitalize">{theme}</span> mode</p>
                            </div>
                        </>
                    )}

                    {activeSection !== "appearance" && (
                        <button onClick={save} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors">
                            {saved ? <CheckIcon className="size-4" /> : <SaveIcon className="size-4" />}
                            {saved ? "Saved!" : "Save Changes"}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}