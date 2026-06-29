import { Link } from "react-router-dom";
import { ArrowRightIcon, DotIcon } from "lucide-react";
import { useEffect, useState, useRef } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function AnimatedNumber({ target, suffix = "" }: { target: number; suffix?: string }) {
    const [count, setCount] = useState(0);
    const ref = useRef<HTMLDivElement>(null);
    const started = useRef(false);

    useEffect(() => {
        if (target === 0) return;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && !started.current) {
                started.current = true;
                let start = 0;
                const duration = 1500;
                const step = Math.ceil(target / (duration / 16));
                const timer = setInterval(() => {
                    start += step;
                    if (start >= target) { setCount(target); clearInterval(timer); }
                    else setCount(start);
                }, 16);
            }
        });
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, [target]);

    return (
        <div ref={ref} className="text-2xl font-bold font-serif text-white tabular-nums">
            {count.toLocaleString()}{suffix}
        </div>
    );
}

function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    const hrs = Math.floor(mins / 60);
    const days = Math.floor(hrs / 24);
    if (days > 0) return `${days}d ago`;
    if (hrs > 0) return `${hrs}h ago`;
    if (mins > 0) return `${mins}m ago`;
    return "just now";
}

interface Activity {
    _id: string;
    description: string;
    createdAt: string;
}

export default function Hero() {
    const [stats, setStats] = useState({ totalUsers: 0, totalPublished: 0, totalScheduled: 0, platforms: 4 });
    const [activities, setActivities] = useState<Activity[]>([]);

    useEffect(() => {
        fetch(`${API_URL}/stats`)
            .then((r) => r.json())
            .then((d) => {
                if (d.success) {
                    setStats(d.stats);
                    if (d.recentActivities?.length) setActivities(d.recentActivities);
                }
            })
            .catch(() => {});
    }, []);

    const statCards = [
        { target: stats.totalScheduled, suffix: "+", label: "Posts Scheduled" },
        { target: stats.totalPublished, suffix: "+", label: "Posts Published" },
        { target: stats.totalUsers,     suffix: "+", label: "Users" },
        { target: stats.platforms,      suffix: "",  label: "Platforms" },
    ];

    // Fallback if no real activities yet
    const fallbackActivities = [
        { _id: "1", description: "Post published to LinkedIn & Twitter", createdAt: new Date(Date.now() - 2 * 60000).toISOString() },
        { _id: "2", description: "AI generated caption for 3 posts",     createdAt: new Date(Date.now() - 15 * 60000).toISOString() },
        { _id: "3", description: "New post scheduled for tomorrow 9am",  createdAt: new Date(Date.now() - 60 * 60000).toISOString() },
    ];

    const displayActivities = activities.length > 0 ? activities : fallbackActivities;

    return (
        <section className="relative overflow-hidden bg-[#040d1a]">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-225 h-140 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.1)_0%,transparent_70%)] pointer-events-none" />

            <div className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-20 pb-12 text-center">
                <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-cyan-400 text-sm px-3.5 py-1.5 rounded-full mb-8">
                    <span className="size-1.5 bg-cyan-400 rounded-full animate-pulse" />
                    AI-Powered Social Media Automation
                </div>

                <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl xl:text-8xl text-white">
                    Schedule smarter.
                    <br />
                    <span className="text-cyan-400 italic">Grow faster.</span>
                </h1>

                <p className="mt-7 text-slate-400 max-w-2xl mx-auto">
                    Scheduler lets you create, schedule, and auto-engage across all your social platforms — powered by AI that writes your captions and replies for you.
                </p>

                <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link to="/login"
                        className="bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 hover:shadow-[0_8px_24px_rgba(59,130,246,0.35)] inline-flex items-center gap-2 text-[15px] px-8 py-3.5 w-full sm:w-auto justify-center transition-all">
                        Start for free <ArrowRightIcon className="size-4" />
                    </Link>
                    <a href="#how-it-works"
                        className="bg-white/5 text-slate-300 border border-white/10 rounded-full font-medium hover:bg-white/10 inline-flex items-center gap-2 text-[15px] px-8 py-3.5 w-full sm:w-auto justify-center transition-all">
                        See how it works
                    </a>
                </div>

                <p className="mt-5 text-xs text-slate-500">No credit card required · Free forever plan available</p>
            </div>

            <div className="relative max-w-5xl mx-auto px-5 sm:px-8 pb-0">
                <div className="rounded-t-2xl overflow-hidden border border-slate-700 border-b-0">
                    <div className="flex items-center gap-2 px-4 py-3"
                        style={{ background: "#0a1628", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                        <div className="w-3 h-3 rounded-full bg-cyan-400" />
                        <div className="w-3 h-3 rounded-full bg-amber-400" />
                        <div className="w-3 h-3 rounded-full bg-emerald-400" />
                        <div className="flex-1 mx-4 rounded-md h-5 max-w-xs bg-white/10" />
                    </div>

                    <div className="p-6" style={{ background: "#071428" }}>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                            {statCards.map((s) => (
                                <div key={s.label} className="rounded-xl p-4 bg-[#0b1e38]"
                                    style={{ border: "1px solid rgba(59,130,246,0.15)" }}>
                                    <AnimatedNumber target={s.target} suffix={s.suffix} />
                                    <div className="text-xs text-slate-400 mt-1">{s.label}</div>
                                </div>
                            ))}
                        </div>

                        <div className="rounded-xl p-4 space-y-3 bg-[#0b1e38]"
                            style={{ border: "1px solid rgba(59,130,246,0.15)" }}>
                            <div className="flex items-center gap-2 mb-3">
                                <div className="size-1.5 bg-cyan-400 rounded-full animate-pulse" />
                                <div className="text-[10px] font-semibold text-cyan-400 uppercase tracking-widest">Live Activity</div>
                            </div>
                            {displayActivities.map((item) => (
                                <div key={item._id} className="flex items-center gap-3">
                                    <DotIcon className="size-5 text-cyan-400 shrink-0" />
                                    <span className="text-sm text-slate-300 flex-1">{item.description}</span>
                                    <span className="text-xs text-slate-500 shrink-0">{timeAgo(item.createdAt)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}