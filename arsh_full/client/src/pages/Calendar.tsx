import { useState, useEffect } from "react";
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon, XIcon, Trash2Icon } from "lucide-react";
import toast from "react-hot-toast";
import { PLATFORMS } from "../assets/assets";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../context/AuthContext";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

interface Post {
    _id: string;
    content: string;
    platforms: string[];
    status: string;
    scheduledFor: string;
}

const statusStyle: Record<string, string> = {
    scheduled: "bg-amber-500/10 text-amber-400",
    published: "bg-emerald-500/10 text-emerald-400",
    draft: "bg-slate-500/10 text-slate-400",
};

export default function Calendar() {
    const { token } = useAuth();
    const today = new Date();

    const [current, setCurrent] = useState({ year: today.getFullYear(), month: today.getMonth() });
    const [selectedDay, setSelectedDay] = useState<number | null>(null);
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newContent, setNewContent] = useState("");
    const [newPlatforms, setNewPlatforms] = useState<string[]>(["linkedin"]);
    const [newTime, setNewTime] = useState("09:00");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const card = "bg-[#0b1528] border-[#1e3a5f]";
    const text = "text-slate-100";
    const subtext = "text-slate-400";
    const inputCls = "bg-[#0a1525] border-[#1e3a5f] text-slate-200 placeholder:text-slate-600 focus:border-blue-500 outline-none";
    const authHeaders = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

    useEffect(() => {
        fetch(`${API_URL}/posts`, { headers: authHeaders })
            .then((r) => r.json())
            .then((d) => { if (d.success) setPosts(d.posts); })
            .catch(() => toast.error("Failed to load posts"))
            .finally(() => setLoading(false));
    }, [token]);

    const daysInMonth = new Date(current.year, current.month + 1, 0).getDate();
    const firstDay = new Date(current.year, current.month, 1).getDay();

    const prev = () => setCurrent((c) => c.month === 0 ? { year: c.year - 1, month: 11 } : { ...c, month: c.month - 1 });
    const next = () => setCurrent((c) => c.month === 11 ? { year: c.year + 1, month: 0 } : { ...c, month: c.month + 1 });

    const getPostsForDay = (day: number) =>
        posts.filter((p) => {
            const d = new Date(p.scheduledFor);
            return d.getFullYear() === current.year && d.getMonth() === current.month && d.getDate() === day;
        });

    const selectedPosts = selectedDay ? getPostsForDay(selectedDay) : [];

    const togglePlatform = (id: string) =>
        setNewPlatforms((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

    const openAddModal = () => {
        if (!selectedDay) return;
        setNewContent(""); setNewPlatforms(["linkedin"]); setNewTime("09:00"); setError("");
        setShowModal(true);
    };

    const handleSavePost = async () => {
        if (!newContent.trim()) { setError("Please write some content."); return; }
        if (newPlatforms.length === 0) { setError("Select at least one platform."); return; }

        setSaving(true);
        setError("");

        const [hours, minutes] = newTime.split(":").map(Number);
        const scheduledDate = new Date(current.year, current.month, selectedDay!, hours, minutes);

        try {
            const res = await fetch(`${API_URL}/posts`, {
                method: "POST",
                headers: authHeaders,
                body: JSON.stringify({
                    content: newContent,
                    platforms: newPlatforms,
                    status: "scheduled",
                    scheduledFor: scheduledDate.toISOString(),
                }),
            });
            const data = await res.json();
            if (data.success) {
                setPosts((prev) => [data.post, ...prev]);
                setShowModal(false);
                toast.success("Post scheduled successfully! ");
            } else {
                setError(data.message || "Failed to save post.");
                toast.error(data.message || "Failed to schedule post");
            }
        } catch {
            setError("Server error. Make sure backend is running.");
            toast.error("Server error!");
        }
        setSaving(false);
    };

    const handleDeletePost = async (postId: string) => {
        if (!confirm("Delete this post?")) return;
        try {
            await fetch(`${API_URL}/posts/${postId}`, { method: "DELETE", headers: authHeaders });
            setPosts((prev) => prev.filter((p) => p._id !== postId));
            toast.success("Post deleted!");
        } catch (err) {
            toast.error("Failed to delete post");
            console.error(err);
        }
    };

    const upcomingPosts = posts
        .filter((p) => p.status === "scheduled")
        .sort((a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime());

    return (
        <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className={`lg:col-span-2 rounded-2xl border p-6 ${card}`}>
                    <div className="flex items-center justify-between mb-6">
                        <h2 className={`text-lg font-semibold ${text}`}>{MONTHS[current.month]} {current.year}</h2>
                        <div className="flex gap-1">
                            <button onClick={prev} className="p-2 rounded-lg transition-colors hover:bg-[#1e3a5f] text-slate-400"><ChevronLeftIcon className="size-4" /></button>
                            <button onClick={next} className="p-2 rounded-lg transition-colors hover:bg-[#1e3a5f] text-slate-400"><ChevronRightIcon className="size-4" /></button>
                        </div>
                    </div>
                    <div className="grid grid-cols-7 mb-2">
                        {DAYS.map((d) => <div key={d} className={`text-center text-xs font-semibold py-2 ${subtext}`}>{d}</div>)}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                        {Array.from({ length: firstDay }).map((_, i) => <div key={`e-${i}`} />)}
                        {Array.from({ length: daysInMonth }).map((_, i) => {
                            const day = i + 1;
                            const dayPosts = getPostsForDay(day);
                            const isToday = day === today.getDate() && current.month === today.getMonth() && current.year === today.getFullYear();
                            const isSelected = day === selectedDay;
                            return (
                                <button key={day} onClick={() => setSelectedDay(day === selectedDay ? null : day)}
                                    className={`relative aspect-square flex flex-col items-center justify-start pt-2 rounded-xl text-sm transition-colors ${
                                        isSelected ? "bg-blue-600 text-white"
                                        : isToday ? "bg-blue-500/10 text-blue-400 font-semibold"
                                        : "text-slate-300 hover:bg-[#1e3a5f]"
                                    }`}>
                                    {day}
                                    {dayPosts.length > 0 && (
                                        <div className="flex gap-0.5 mt-1">
                                            {dayPosts.slice(0, 3).map((_, idx) => (
                                                <span key={idx} className={`size-1 rounded-full ${isSelected ? "bg-white/70" : "bg-blue-400"}`} />
                                            ))}
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                    {loading && <p className={`text-xs text-center mt-4 ${subtext}`}>Loading posts...</p>}
                </div>

                <div className={`rounded-2xl border p-6 ${card}`}>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className={`text-sm font-semibold ${text}`}>{selectedDay ? `${MONTHS[current.month]} ${selectedDay}` : "Select a day"}</h3>
                        {selectedDay && (
                            <button onClick={openAddModal} className="flex items-center gap-1 text-xs text-white bg-blue-600 hover:bg-blue-700 px-2.5 py-1.5 rounded-full font-medium transition-colors">
                                <PlusIcon className="size-3" /> Add Post
                            </button>
                        )}
                    </div>
                    {!selectedDay && <p className={`text-xs text-center py-8 ${subtext}`}>Click a day to view or add posts.</p>}
                    {selectedDay && selectedPosts.length === 0 && <p className={`text-xs text-center py-8 ${subtext}`}>No posts on this day.</p>}
                    <div className="space-y-3">
                        {selectedPosts.map((post) => (
                            <div key={post._id} className="p-3 rounded-xl border border-[#1e3a5f] bg-[#0a1525]">
                                <div className="flex items-start justify-between gap-2">
                                    <p className="text-xs line-clamp-3 flex-1 text-slate-300">{post.content}</p>
                                    <button onClick={() => handleDeletePost(post._id)} className="shrink-0 p-1 rounded-lg transition-colors text-slate-600 hover:text-red-400 hover:bg-red-500/10">
                                        <Trash2Icon className="size-3" />
                                    </button>
                                </div>
                                <div className="flex items-center justify-between mt-2">
                                    <div className="flex gap-1">
                                        {post.platforms.map((pid) => {
                                            const pl = PLATFORMS.find((p) => p.id === pid);
                                            if (!pl) return null;
                                            const Icon = pl.icon;
                                            return <Icon key={pid} size={12} className="text-slate-400" />;
                                        })}
                                    </div>
                                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusStyle[post.status]}`}>{post.status}</span>
                                </div>
                                <p className={`text-[10px] mt-1 ${subtext}`}>{new Date(post.scheduledFor).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className={`rounded-2xl border p-6 ${card}`}>
                <h3 className={`text-sm font-semibold mb-4 ${text}`}>Upcoming Scheduled Posts</h3>
                {upcomingPosts.length === 0 && <p className={`text-sm text-center py-6 ${subtext}`}>No upcoming posts. Pick a day and schedule one!</p>}
                <div className="space-y-1">
                    {upcomingPosts.map((post) => (
                        <div key={post._id} className="flex items-center gap-3 p-3 rounded-xl transition-colors hover:bg-[#0f1c35]">
                            <div className={`text-xs w-32 shrink-0 ${subtext}`}>{new Date(post.scheduledFor).toLocaleDateString("en-IN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</div>
                            <p className="text-sm flex-1 truncate text-slate-300">{post.content}</p>
                            <div className="flex gap-1 shrink-0">
                                {post.platforms.map((pid) => {
                                    const pl = PLATFORMS.find((p) => p.id === pid);
                                    if (!pl) return null;
                                    const Icon = pl.icon;
                                    return <Icon key={pid} size={12} className="text-slate-400" />;
                                })}
                            </div>
                            <button onClick={() => handleDeletePost(post._id)} className="p-1 rounded-lg transition-colors text-slate-600 hover:text-red-400">
                                <Trash2Icon className="size-3" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {showModal && selectedDay && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
                    <div className="w-full max-w-md rounded-2xl border border-[#1e3a5f] p-6 shadow-2xl bg-[#0b1528]">
                        <div className="flex items-center justify-between mb-5">
                            <div>
                                <h3 className="text-sm font-semibold text-slate-100">Schedule a Post</h3>
                                <p className={`text-xs mt-0.5 ${subtext}`}>{MONTHS[current.month]} {selectedDay}, {current.year}</p>
                            </div>
                            <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-[#1e3a5f]"><XIcon className="size-4" /></button>
                        </div>
                        {error && <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-4">{error}</p>}
                        <div className="space-y-4">
                            <div>
                                <label className={`block text-xs font-medium mb-1.5 ${subtext}`}>Post Content</label>
                                <textarea className={`w-full border rounded-xl px-4 py-3 text-sm resize-none transition-colors ${inputCls}`} rows={4} placeholder="What would you like to post?" value={newContent} onChange={(e) => setNewContent(e.target.value)} />
                            </div>
                            <div>
                                <label className={`block text-xs font-medium mb-1.5 ${subtext}`}>Time</label>
                                <input type="time" className={`w-full border rounded-xl px-4 py-2.5 text-sm transition-colors ${inputCls}`} value={newTime} onChange={(e) => setNewTime(e.target.value)} />
                            </div>
                            <div>
                                <label className={`block text-xs font-medium mb-2 ${subtext}`}>Platforms</label>
                                <div className="flex flex-wrap gap-2">
                                    {PLATFORMS.map((p) => {
                                        const Icon = p.icon;
                                        const active = newPlatforms.includes(p.id);
                                        return (
                                            <button key={p.id} onClick={() => togglePlatform(p.id)}
                                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${active ? "bg-blue-500/10 text-blue-400 border-blue-500/20" : "text-slate-400 border-[#1e3a5f] hover:border-blue-500/50"}`}>
                                                <Icon size={11} /> {p.name}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-2 mt-6">
                            <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-full text-sm font-medium border transition-colors text-slate-400 border-[#1e3a5f] hover:bg-[#1e3a5f]">Cancel</button>
                            <button onClick={handleSavePost} disabled={saving} className="flex-1 py-2.5 rounded-full text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50">
                                {saving ? "Scheduling..." : "Schedule Post"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}