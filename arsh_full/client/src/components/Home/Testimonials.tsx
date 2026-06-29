import { StarIcon, XIcon, SendIcon, MessageSquarePlusIcon } from "lucide-react";
import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const avatarColors = [
    "from-blue-400 to-cyan-400",
    "from-violet-400 to-purple-500",
    "from-sky-400 to-blue-500",
    "from-pink-400 to-rose-500",
    "from-emerald-400 to-teal-500",
    "from-amber-400 to-orange-500",
];

interface Review {
    _id: string;
    name: string;
    role: string;
    text: string;
    rating: number;
    createdAt: string;
}

// Fallback reviews if DB is empty
const fallbackReviews = [
    { _id: "1", name: "Sarah K.",  role: "Marketing Manager", rating: 5, createdAt: "", text: "Scheduler has saved our team 10+ hours a week. The AI composer is genuinely impressive — it writes content that sounds like us." },
    { _id: "2", name: "Marcus L.", role: "Indie Creator",      rating: 5, createdAt: "", text: "I used to dread posting. Now I queue up a whole week of content in 20 minutes. The smart scheduling feature alone is worth it." },
    { _id: "3", name: "Priya D.",  role: "Startup Founder",   rating: 5, createdAt: "", text: "Finally a scheduler that's beautiful AND powerful. The clean dashboard makes it easy to see exactly what's going out and when." },
];

export default function Testimonials() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [showPopup, setShowPopup] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({ name: "", role: "", text: "", rating: 5 });

    useEffect(() => {
        fetch(`${API_URL}/reviews`)
            .then((r) => r.json())
            .then((d) => { if (d.success && d.reviews.length > 0) setReviews(d.reviews); })
            .catch(() => {});
    }, []);

    const displayReviews = reviews.length > 0 ? reviews : fallbackReviews;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if (!form.name || !form.role || !form.text) { setError("Please fill all fields."); return; }
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/reviews`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (data.success) {
                setReviews((prev) => [data.review, ...prev]);
                setSubmitted(true);
                setForm({ name: "", role: "", text: "", rating: 5 });
                setTimeout(() => { setShowPopup(false); setSubmitted(false); }, 2000);
            } else {
                setError(data.message);
            }
        } catch {
            setError("Something went wrong. Try again.");
        }
        setLoading(false);
    };

    return (
        <section className="py-24 bg-[#040d1a] relative">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">

                {/* Header */}
                <div className="text-center mb-14">
                    <div className="mb-6 inline-flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 text-cyan-400 text-[11px] font-medium tracking-[0.06em] uppercase px-3.5 py-1.5 rounded-full">
                        <StarIcon className="size-3" /> Testimonials
                    </div>
                    <h2 className="font-serif font-medium text-4xl sm:text-5xl leading-tight text-white">
                        Loved by <span className="text-cyan-400">creators &amp; teams</span>
                    </h2>
                    <p className="mt-5 text-slate-400 max-w-md mx-auto">
                        Join thousands of people who automate their social media with Scheduler.
                    </p>
                </div>

                {/* Review Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {displayReviews.slice(0, 3).map((t, i) => (
                        <div key={t._id}
                            className="bg-[#071428] rounded-2xl border border-slate-700/50 hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/5 p-6 transition-all flex flex-col gap-4">
                            {/* Stars */}
                            <div className="flex gap-0.5">
                                {Array.from({ length: t.rating }).map((_, j) => (
                                    <StarIcon key={j} className="size-3.5 text-amber-400 fill-amber-400" />
                                ))}
                            </div>
                            <p className="text-slate-300 text-sm leading-relaxed flex-1">"{t.text}"</p>
                            <div className="flex items-center gap-3 pt-2 border-t border-slate-700/50">
                                <div className={`size-9 rounded-full bg-gradient-to-br ${avatarColors[i % avatarColors.length]} flex items-center justify-center text-white text-sm font-bold shrink-0`}>
                                    {t.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-white">{t.name}</div>
                                    <div className="text-xs text-slate-400">{t.role}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Leave a Review Button */}
                <div className="flex justify-center mt-10">
                    <button onClick={() => setShowPopup(true)}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-6 py-3 rounded-full transition-all hover:shadow-[0_8px_24px_rgba(59,130,246,0.35)]">
                        <MessageSquarePlusIcon className="size-4" />
                        Share Your Experience
                    </button>
                </div>
            </div>

            {/* Popup Modal */}
            {showPopup && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-md bg-[#0b1528] border border-[#1e3a5f] rounded-2xl p-6 shadow-2xl">

                        {submitted ? (
                            <div className="text-center py-8">
                                <div className="size-14 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                                    <SendIcon className="size-6 text-emerald-400" />
                                </div>
                                <h3 className="text-white font-semibold text-lg mb-2">Thank you! 🎉</h3>
                                <p className="text-slate-400 text-sm">Your review has been published!</p>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center justify-between mb-5">
                                    <h3 className="text-white font-semibold">Share Your Experience</h3>
                                    <button onClick={() => setShowPopup(false)}
                                        className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-[#1e3a5f] transition-colors">
                                        <XIcon className="size-4" />
                                    </button>
                                </div>

                                {error && (
                                    <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-4">{error}</p>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    {/* Rating */}
                                    <div>
                                        <label className="block text-xs font-medium text-slate-400 mb-2">Rating</label>
                                        <div className="flex gap-1">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button key={star} type="button" onClick={() => setForm((f) => ({ ...f, rating: star }))}>
                                                    <StarIcon className={`size-6 transition-colors ${star <= form.rating ? "text-amber-400 fill-amber-400" : "text-slate-600"}`} />
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Your Name</label>
                                        <input
                                            type="text" placeholder="e.g. Sarah K."
                                            className="w-full border rounded-xl px-4 py-2.5 text-sm bg-[#0a1525] border-[#1e3a5f] text-slate-200 placeholder:text-slate-600 focus:border-blue-500 outline-none transition-colors"
                                            value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Your Role</label>
                                        <input
                                            type="text" placeholder="e.g. Marketing Manager"
                                            className="w-full border rounded-xl px-4 py-2.5 text-sm bg-[#0a1525] border-[#1e3a5f] text-slate-200 placeholder:text-slate-600 focus:border-blue-500 outline-none transition-colors"
                                            value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Your Review</label>
                                        <textarea
                                            placeholder="Tell us about your experience..."
                                            rows={4}
                                            className="w-full border rounded-xl px-4 py-2.5 text-sm bg-[#0a1525] border-[#1e3a5f] text-slate-200 placeholder:text-slate-600 focus:border-blue-500 outline-none transition-colors resize-none"
                                            value={form.text} onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))}
                                        />
                                    </div>

                                    <button type="submit" disabled={loading}
                                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                                        {loading ? (
                                            <><div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting...</>
                                        ) : (
                                            <><SendIcon className="size-4" /> Submit Review</>
                                        )}
                                    </button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}