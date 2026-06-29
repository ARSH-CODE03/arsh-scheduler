import { useState } from "react";
import { Wand2Icon, SendIcon, CopyIcon, CalendarIcon, ImageIcon, CheckIcon, LoaderIcon } from "lucide-react";
import toast from "react-hot-toast";
import { PLATFORMS } from "../assets/assets";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../context/AuthContext";

const tones = ["Professional", "Casual", "Witty", "Inspirational", "Educational"];

interface Generation {
    _id?: string;
    prompt: string;
    content: string;
    mediaUrl?: string;
    createdAt?: string;
}

export default function AIComposer() {
    const { theme } = useTheme();
    const { token } = useAuth();
    const dark = theme === "dark";

    const [prompt, setPrompt] = useState("");
    const [tone, setTone] = useState("Professional");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<null | { content: string; mediaUrl?: string }>(null);
    const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(["linkedin"]);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState("");
    const [history, setHistory] = useState<Generation[]>([]);

    const card         = "bg-[#0b1528] border-[#1e3a5f]";
    const text         = "text-slate-100";
    const subtext      = "text-slate-400";
    const inputCls     = "bg-[#0a1525] border-[#1e3a5f] text-slate-200 placeholder:text-slate-600 focus:border-blue-500 outline-none";
    const resultBg     = "bg-[#0a1525] text-slate-300 border border-[#1e3a5f]";
    const historyHover = "border-[#1e3a5f] hover:border-blue-500/40 hover:bg-[#0f1c35]";

    const generate = async () => {
        if (!prompt.trim()) {
            toast.error("Please write a prompt first!");
            return;
        }
        setLoading(true);
        setError("");
        setResult(null);

        const toastId = toast.loading("AI is generating your content...");

        try {
            const res = await fetch(`${API_URL}/generate`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ prompt, tone }),
            });

            const data = await res.json();

            if (data.success) {
                const newResult = { content: data.content, mediaUrl: data.mediaUrl };
                setResult(newResult);
                setHistory((prev) => [{
                    _id: Date.now().toString(),
                    prompt,
                    content: data.content,
                    mediaUrl: data.mediaUrl,
                    createdAt: new Date().toISOString(),
                }, ...prev.slice(0, 9)]);
                toast.success("Content generated! ", { id: toastId });
            } else {
                setError(data.message || "Failed to generate");
                toast.error(data.message || "Failed to generate", { id: toastId });
            }
        } catch (err) {
            setError("Something went wrong. Check your connection.");
            toast.error("Connection error!", { id: toastId });
        }

        setLoading(false);
    };

    const copy = () => {
        if (result) {
            navigator.clipboard.writeText(result.content);
            setCopied(true);
            toast.success("Copied to clipboard!");
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const togglePlatform = (id: string) =>
        setSelectedPlatforms((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            <div className={`rounded-2xl border p-6 ${card}`}>
                <div className="flex items-center gap-2 mb-5">
                    <div className="size-8 rounded-xl bg-blue-500/10 flex items-center justify-center">
                        <Wand2Icon className="size-4 text-blue-400" />
                    </div>
                    <div>
                        <h2 className={`text-sm font-semibold ${text}`}>AI Content Generator</h2>
                        <p className={`text-xs ${subtext}`}>Describe what you want and let AI write it for you</p>
                    </div>
                </div>

                <textarea className={`w-full border rounded-xl px-4 py-3 text-sm resize-none transition-colors ${inputCls}`}
                    rows={4} placeholder="e.g. Write a post announcing a new AI course launch targeting developers..."
                    value={prompt} onChange={(e) => setPrompt(e.target.value)} />

                {error && <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mt-3">{error}</p>}

                <div className="flex flex-wrap items-center justify-between gap-4 mt-4">
                    <div>
                        <p className={`text-xs mb-2 font-medium ${subtext}`}>Tone</p>
                        <div className="flex flex-wrap gap-2">
                            {tones.map((t) => (
                                <button key={t} onClick={() => setTone(t)}
                                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                                        tone === t ? "bg-blue-600 text-white border-blue-600"
                                        : "text-slate-400 border-[#1e3a5f] hover:border-blue-500/50 hover:text-slate-200"
                                    }`}>{t}</button>
                            ))}
                        </div>
                    </div>
                    <button onClick={generate} disabled={!prompt.trim() || loading}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors disabled:opacity-50">
                        {loading ? <><div className="size-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Generating...</>
                        : <><Wand2Icon className="size-3.5" />Generate</>}
                    </button>
                </div>
            </div>

            {loading && (
                <div className={`rounded-2xl border p-6 space-y-4 ${card}`}>
                    <div className="flex items-center gap-2">
                        <LoaderIcon className="size-4 text-blue-400 animate-spin" />
                        <span className="text-sm text-slate-400">AI is writing your post...</span>
                    </div>
                    <div className="space-y-2">
                        <div className="h-3 bg-[#1e3a5f] rounded animate-pulse w-full" />
                        <div className="h-3 bg-[#1e3a5f] rounded animate-pulse w-4/5" />
                        <div className="h-3 bg-[#1e3a5f] rounded animate-pulse w-3/5" />
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                        <ImageIcon className="size-4 text-slate-500 animate-pulse" />
                        <span className="text-xs text-slate-500">Generating image too... (may take 10-20s)</span>
                    </div>
                </div>
            )}

            {result && !loading && (
                <div className={`rounded-2xl border p-6 space-y-4 ${card}`}>
                    <div className="flex items-center justify-between">
                        <h3 className={`text-sm font-semibold ${text}`}>Generated Content</h3>
                        <button onClick={copy} className="flex items-center gap-1.5 text-xs border px-3 py-1.5 rounded-full font-medium transition-colors text-slate-300 border-[#1e3a5f] hover:bg-[#1e3a5f]">
                            {copied ? <CheckIcon className="size-3 text-emerald-400" /> : <CopyIcon className="size-3" />}
                            {copied ? "Copied" : "Copy"}
                        </button>
                    </div>
                    <div className={`rounded-xl p-4 text-sm leading-relaxed whitespace-pre-wrap max-h-80 overflow-y-auto ${resultBg}`}>{result.content}</div>
                    {result.mediaUrl && (
                        <div>
                            <p className={`text-xs mb-2 flex items-center gap-1 ${subtext}`}><ImageIcon className="size-3" /> AI Generated Image</p>
                            <img src={result.mediaUrl} alt="Generated" className="rounded-xl w-full max-w-sm object-cover border border-[#1e3a5f]" />
                        </div>
                    )}
                    <div>
                        <p className={`text-xs font-medium mb-2 ${subtext}`}>Post to platforms</p>
                        <div className="flex flex-wrap gap-2">
                            {PLATFORMS.map((p) => {
                                const Icon = p.icon;
                                const active = selectedPlatforms.includes(p.id);
                                return (
                                    <button key={p.id} onClick={() => togglePlatform(p.id)}
                                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                                            active ? "bg-blue-500/10 text-blue-400 border-blue-500/20" : "text-slate-400 border-[#1e3a5f] hover:border-blue-500/40"
                                        }`}>
                                        <Icon size={12} />{p.name}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                    <div className="flex gap-2 pt-2">
                        <button className="flex items-center gap-1.5 text-sm border px-4 py-2 rounded-full font-medium transition-colors text-slate-300 border-[#1e3a5f] hover:bg-[#1e3a5f]">
                            <CalendarIcon className="size-3.5" /> Schedule
                        </button>
                        <button className="flex items-center gap-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full font-medium">
                            <SendIcon className="size-3.5" /> Post Now
                        </button>
                    </div>
                </div>
            )}

            {history.length > 0 && (
                <div className={`rounded-2xl border p-6 ${card}`}>
                    <h3 className={`text-sm font-semibold mb-4 ${text}`}>Past Generations</h3>
                    <div className="space-y-3">
                        {history.map((g) => (
                            <div key={g._id} onClick={() => setResult(g)}
                                className={`flex items-start gap-3 p-3 rounded-xl border transition-colors cursor-pointer ${historyHover}`}>
                                <div className="size-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                                    <Wand2Icon className="size-3.5 text-blue-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-medium truncate text-slate-300">{g.prompt}</p>
                                    <p className={`text-xs mt-0.5 truncate ${subtext}`}>{g.content.slice(0, 80)}...</p>
                                </div>
                                <span className={`text-[10px] shrink-0 ${subtext}`}>
                                    {g.createdAt ? new Date(g.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "now"}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}