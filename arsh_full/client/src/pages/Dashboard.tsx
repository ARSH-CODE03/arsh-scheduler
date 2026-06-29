import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    CalendarDaysIcon, CheckCircle2Icon, TrendingUpIcon, UsersIcon,
    PlusIcon, Wand2Icon, ClockIcon, ZapIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import { PLATFORMS } from "../assets/assets";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../context/AuthContext";

const statusStyle: Record<string, string> = {
    scheduled: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    published: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    draft: "bg-slate-500/10 text-slate-400 border border-slate-500/20",
};

function PlatformBadge({ platformId }: { platformId: string }) {
    const platform = PLATFORMS.find((p) => p.id === platformId);
    if (!platform) return null;
    const Icon = platform.icon;
    return (
        <span className="size-5 rounded-full flex items-center justify-center bg-[#1e3a5f] text-blue-300">
            <Icon size={10} />
        </span>
    );
}

interface Post {
    _id: string;
    content: string;
    platforms: string[];
    status: string;
    scheduledFor: string;
    createdAt: string;
}

interface Activity {
    _id: string;
    description: string;
    createdAt: string;
}

export default function Dashboard() {
    const { theme } = useTheme();
    const { token, user } = useAuth();
    const dark = theme === "dark";

    const [posts, setPosts] = useState<Post[]>([]);
    const [activities, setActivities] = useState<Activity[]>([]);
    const [stats, setStats] = useState({ scheduled: 0, published: 0, draft: 0 });
    const [activeTab, setActiveTab] = useState("All");
    const [showCompose, setShowCompose] = useState(false);
    const [composeText, setComposeText] = useState("");
    const [posting, setPosting] = useState(false);

    const card = dark ? "bg-[#0b1528] border-[#1e3a5f]" : "bg-[#0f1c35] border-[#1e3a5f]";
    const text = "text-slate-100";
    const subtext = "text-slate-400";
    const divider = "divide-[#1e3a5f]";
    const hover = "hover:bg-[#0f1c35]";
    const tabActive = "bg-blue-600 text-white";
    const tabInactive = "text-slate-400 hover:text-slate-200";
    const inputCls = "bg-[#0b1528] border-[#1e3a5f] text-slate-200 placeholder:text-slate-600 focus:border-blue-500 outline-none";
    const composeBg = "bg-[#0a1525] border-[#1e3a5f]";

    const authHeaders = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [postsRes, activityRes, statsRes] = await Promise.all([
                    fetch(`${API_URL}/posts`, { headers: authHeaders }),
                    fetch(`${API_URL}/activity`, { headers: authHeaders }),
                    fetch(`${API_URL}/posts/stats/summary`, { headers: authHeaders }),
                ]);
                const postsData = await postsRes.json();
                const activityData = await activityRes.json();
                const statsData = await statsRes.json();

                if (postsData.success) setPosts(postsData.posts);
                if (activityData.success) setActivities(activityData.activities);
                if (statsData.success) setStats(statsData.stats);
            } catch (err) {
                toast.error("Failed to load dashboard data");
                console.error("Failed to fetch dashboard data", err);
            }
        };
        fetchData();
    }, [token]);

    const handlePostNow = async () => {
        if (!composeText.trim()) {
            toast.error("Please write something first!");
            return;
        }
        setPosting(true);
        try {
            const res = await fetch(`${API_URL}/posts`, {
                method: "POST",
                headers: authHeaders,
                body: JSON.stringify({ content: composeText, platforms: ["linkedin"], status: "published" }),
            });
            const data = await res.json();
            if (data.success) {
                setPosts((prev) => [data.post, ...prev]);
                setStats((s) => ({ ...s, published: s.published + 1 }));
                setComposeText("");
                setShowCompose(false);
                toast.success("Post published successfully! ");
            } else {
                toast.error(data.message || "Failed to publish post");
            }
        } catch (err) {
            toast.error("Something went wrong!");
            console.error(err);
        }
        setPosting(false);
    };

    const tabs = ["All", "Scheduled", "Published", "Drafts"];
    const filtered = posts.filter((p) => {
        if (activeTab === "All") return true;
        return p.status === activeTab.toLowerCase();
    });

    const statCards = [
        { label: "Scheduled Posts", value: String(stats.scheduled), icon: CalendarDaysIcon, change: "Upcoming", color: "text-blue-400 bg-blue-500/10" },
        { label: "Published", value: String(stats.published), icon: CheckCircle2Icon, change: "Total published", color: "text-emerald-400 bg-emerald-500/10" },
        { label: "Total Reach", value: "24.6K", icon: TrendingUpIcon, change: "+12% vs last month", color: "text-cyan-400 bg-cyan-500/10" },
        { label: "Followers", value: "3,841", icon: UsersIcon, change: "+124 this week", color: "text-purple-400 bg-purple-500/10" },
    ];

    return (
        <div className="p-6 space-y-6">
            <div className={`text-sm ${subtext}`}>
                Welcome back, <span className={`font-semibold font-serif ${text}`}>{user?.name} </span>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((s) => (
                    <div key={s.label} className={`rounded-2xl border p-5 ${card}`}>
                        <div className={`size-9 rounded-xl flex items-center justify-center mb-3 ${s.color}`}>
                            <s.icon className="size-4" />
                        </div>
                        <div className={`text-2xl font-bold font-serif tabular-nums ${text}`}>{s.value}</div>
                        <div className={`text-xs mt-0.5 ${subtext}`}>{s.label}</div>
                        <div className="text-xs text-emerald-400 mt-2 font-medium">{s.change}</div>
                    </div>
                ))}
            </div>

            {/* Posts Panel */}
            <div className={`rounded-2xl border ${card}`}>
                <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e3a5f]">
                    <div className="flex gap-1">
                        {tabs.map((t) => (
                            <button key={t} onClick={() => setActiveTab(t)}
                                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${activeTab === t ? tabActive : tabInactive}`}>
                                {t}
                            </button>
                        ))}
                    </div>
                    <button onClick={() => setShowCompose((v) => !v)}
                        className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-full transition-colors">
                        <PlusIcon className="size-3.5" /> New Post
                    </button>
                </div>

                {showCompose && (
                    <div className={`px-6 py-5 border-b ${composeBg} border-[#1e3a5f]`}>
                        <textarea
                            className={`w-full border rounded-xl px-4 py-3 text-sm resize-none transition-colors ${inputCls}`}
                            rows={3} placeholder="What would you like to post?"
                            value={composeText} onChange={(e) => setComposeText(e.target.value)}
                        />
                        <div className="flex items-center justify-end gap-2 mt-3">
                            <Link to="/ai-composer" className="flex items-center gap-1.5 text-xs text-blue-400 border border-blue-500/20 bg-blue-500/10 hover:bg-blue-500/20 px-3 py-1.5 rounded-full font-medium">
                                <Wand2Icon className="size-3" /> AI Write
                            </Link>
                            <Link to="/calendar" className="flex items-center gap-1.5 text-xs border px-3 py-1.5 rounded-full font-medium transition-colors text-slate-300 border-[#1e3a5f] hover:bg-[#1e3a5f]">
                                <ClockIcon className="size-3" /> Schedule
                            </Link>
                            <button
                                onClick={handlePostNow}
                                disabled={posting || !composeText.trim()}
                                className="text-xs bg-blue-600 text-white hover:bg-blue-700 px-4 py-1.5 rounded-full font-medium disabled:opacity-50">
                                {posting ? "Posting..." : "Post Now"}
                            </button>
                        </div>
                    </div>
                )}

                <div className={`divide-y ${divider}`}>
                    {filtered.length === 0 && (
                        <p className={`text-sm text-center py-10 ${subtext}`}>No posts yet. Create your first post!</p>
                    )}
                    {filtered.slice(0, 6).map((post) => (
                        <div key={post._id} className={`px-6 py-4 transition-colors ${hover}`}>
                            <div className="flex items-start justify-between gap-4">
                                <p className="text-sm leading-relaxed flex-1 line-clamp-2 text-slate-300">{post.content}</p>
                                <span className={`shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full capitalize ${statusStyle[post.status]}`}>{post.status}</span>
                            </div>
                            <div className="flex items-center gap-3 mt-3">
                                <div className="flex gap-1">
                                    {post.platforms.map((pid) => <PlatformBadge key={pid} platformId={pid} />)}
                                </div>
                                <span className={`text-xs flex items-center gap-1 ${subtext}`}>
                                    <ClockIcon className="size-3" />
                                    {new Date(post.scheduledFor || post.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Activity + Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className={`lg:col-span-2 rounded-2xl border p-5 ${card}`}>
                    <h3 className={`text-sm font-semibold font-serif mb-4 ${text}`}>Recent Activity</h3>
                    <div className="space-y-3">
                        {activities.length === 0 && <p className={`text-sm ${subtext}`}>No activity yet.</p>}
                        {activities.slice(0, 5).map((a) => (
                            <div key={a._id} className="flex items-start gap-3">
                                <div className="size-2 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm truncate text-slate-300">{a.description}</p>
                                    <p className={`text-xs mt-0.5 ${subtext}`}>
                                        {new Date(a.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="space-y-3">
                    {[
                        { icon: Wand2Icon, title: "AI Composer", desc: "Generate posts in seconds", color: "text-blue-400 bg-blue-500/10", to: "/ai-composer" },
                        { icon: CalendarDaysIcon, title: "Calendar", desc: "Plan your schedule", color: "text-cyan-400 bg-cyan-500/10", to: "/calendar" },
                        { icon: ZapIcon, title: "Connect Account", desc: "Add a social platform", color: "text-purple-400 bg-purple-500/10", to: "/accounts" },
                    ].map(({ icon: Icon, title, desc, color, to }) => (
                        <Link key={title} to={to} className={`rounded-2xl border p-4 flex items-start gap-3 transition-all ${card} hover:border-blue-500/40`}>
                            <div className={`size-8 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                                <Icon className="size-4" />
                            </div>
                            <div>
                                <div className={`text-sm font-medium font-serif ${text}`}>{title}</div>
                                <div className={`text-xs mt-0.5 ${subtext}`}>{desc}</div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}