import { TrendingUpIcon, UsersIcon, HeartIcon, MessageCircleIcon, RepeatIcon, EyeIcon } from "lucide-react";
import { dummyPostsData, PLATFORMS } from "../assets/assets";
import { useTheme } from "../context/ThemeContext";

const metricCards = [
    { label: "Total Impressions", value: "124.3K", change: "+18%", icon: EyeIcon, color: "text-blue-400 bg-blue-500/10" },
    { label: "Total Reach", value: "24.6K", change: "+12%", icon: TrendingUpIcon, color: "text-cyan-400 bg-cyan-500/10" },
    { label: "Followers", value: "3,841", change: "+124", icon: UsersIcon, color: "text-purple-400 bg-purple-500/10" },
    { label: "Avg Engagement", value: "4.8%", change: "+0.6%", icon: HeartIcon, color: "text-pink-400 bg-pink-500/10" },
];

const platformStats = [
    { platform: "linkedin", reach: 14200, followers: 2100, engagement: "5.2%", posts: 18 },
    { platform: "instagram", reach: 7400, followers: 1200, engagement: "6.1%", posts: 14 },
    { platform: "twitter", reach: 2100, followers: 410, engagement: "2.4%", posts: 12 },
    { platform: "facebook", reach: 900, followers: 131, engagement: "1.8%", posts: 4 },
];

const topPosts = dummyPostsData
    .filter((p: { status: string }) => p.status === "published")
    .slice(0, 4)
    .map((p: { _id: string; content: string; platforms: string[]; scheduledFor: string }) => ({
        ...p,
        likes: Math.floor(Math.random() * 300) + 50,
        comments: Math.floor(Math.random() * 50) + 5,
        shares: Math.floor(Math.random() * 80) + 10,
    }));

export default function Analytics() {
    const { theme } = useTheme();
    const dark = theme === "dark";

    // Unified dark tokens
    const card = "bg-[#0b1528] border-[#1e3a5f]";
    const text = "text-slate-100";
    const subtext = "text-slate-400";
    const tableHead = "text-slate-500 border-[#1e3a5f]";
    const tableRow = "border-[#1e3a5f] text-slate-300";
    const barBg = "bg-[#1e3a5f]";

    return (
        <div className="p-6 space-y-6">
            {/* Metric Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {metricCards.map((m) => (
                    <div key={m.label} className={`rounded-2xl border p-5 ${card}`}>
                        <div className={`size-9 rounded-xl flex items-center justify-center mb-3 ${m.color}`}>
                            <m.icon className="size-4" />
                        </div>
                        <div className={`text-2xl font-bold ${text}`}>{m.value}</div>
                        <div className={`text-xs mt-0.5 ${subtext}`}>{m.label}</div>
                        <div className="text-xs text-emerald-400 mt-2 font-medium">{m.change} this month</div>
                    </div>
                ))}
            </div>

            {/* Platform Performance */}
            <div className={`rounded-2xl border p-6 ${card}`}>
                <h3 className={`text-sm font-semibold mb-5 ${text}`}>Platform Performance</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className={`text-left text-xs border-b ${tableHead}`}>
                                <th className="pb-3 font-medium">Platform</th>
                                <th className="pb-3 font-medium">Reach</th>
                                <th className="pb-3 font-medium">Followers</th>
                                <th className="pb-3 font-medium">Engagement</th>
                                <th className="pb-3 font-medium">Posts</th>
                                <th className="pb-3 font-medium">Reach Bar</th>
                            </tr>
                        </thead>
                        <tbody>
                            {platformStats.map((ps) => {
                                const pl = PLATFORMS.find((p) => p.id === ps.platform);
                                if (!pl) return null;
                                const Icon = pl.icon;
                                const pct = Math.round((ps.reach / 14200) * 100);
                                return (
                                    <tr key={ps.platform} className={`border-b last:border-0 ${tableRow}`}>
                                        <td className="py-3">
                                            <div className="flex items-center gap-2">
                                                <Icon size={14} className={subtext} />
                                                <span>{pl.name}</span>
                                            </div>
                                        </td>
                                        <td className="py-3">{ps.reach.toLocaleString()}</td>
                                        <td className="py-3">{ps.followers.toLocaleString()}</td>
                                        <td className="py-3 text-emerald-400 font-medium">{ps.engagement}</td>
                                        <td className="py-3">{ps.posts}</td>
                                        <td className="py-3 w-32">
                                            <div className={`h-2 rounded-full ${barBg}`}>
                                                <div className="h-2 bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Top Performing Posts */}
            <div className={`rounded-2xl border p-6 ${card}`}>
                <h3 className={`text-sm font-semibold mb-4 ${text}`}>Top Performing Posts</h3>
                <div className="space-y-3">
                    {topPosts.map((post: { _id: string; content: string; platforms: string[]; likes: number; comments: number; shares: number }) => (
                        <div key={post._id} className="p-4 rounded-xl border border-[#1e3a5f] hover:border-blue-500/30 transition-colors">
                            <p className="text-sm line-clamp-2 mb-3 text-slate-300">{post.content}</p>
                            <div className="flex items-center justify-between">
                                <div className={`flex gap-4 text-xs ${subtext}`}>
                                    <span className="flex items-center gap-1"><HeartIcon className="size-3 text-pink-400" /> {post.likes}</span>
                                    <span className="flex items-center gap-1"><MessageCircleIcon className="size-3 text-blue-400" /> {post.comments}</span>
                                    <span className="flex items-center gap-1"><RepeatIcon className="size-3 text-emerald-400" /> {post.shares}</span>
                                </div>
                                <div className="flex gap-1">
                                    {post.platforms.map((pid: string) => {
                                        const pl = PLATFORMS.find((p) => p.id === pid);
                                        if (!pl) return null;
                                        const Icon = pl.icon;
                                        return <Icon key={pid} size={12} className={subtext} />;
                                    })}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}