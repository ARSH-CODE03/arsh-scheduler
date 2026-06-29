import { useState, useEffect } from "react";
import { PlusIcon, CheckCircleIcon, AlertCircleIcon, RefreshCwIcon, Trash2Icon } from "lucide-react";
import toast from "react-hot-toast";
import { PLATFORMS } from "../assets/assets";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../context/AuthContext";

interface Account {
    _id: string;
    platform: string;
    handle: string;
    status: string;
}

export default function Accounts() {
    const { token } = useAuth();
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [loading, setLoading] = useState(true);
    const [connecting, setConnecting] = useState<string | null>(null);

    const card = "bg-[#0b1528] border-[#1e3a5f]";
    const text = "text-slate-100";
    const subtext = "text-slate-400";
    const authHeaders = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

    useEffect(() => {
        fetch(`${API_URL}/accounts`, { headers: authHeaders })
            .then((r) => r.json())
            .then((d) => { if (d.success) setAccounts(d.accounts); })
            .catch(() => toast.error("Failed to load accounts"))
            .finally(() => setLoading(false));
    }, [token]);

    const disconnect = async (id: string) => {
        try {
            await fetch(`${API_URL}/accounts/${id}`, { method: "DELETE", headers: authHeaders });
            setAccounts((prev) => prev.filter((a) => a._id !== id));
            toast.success("Account disconnected!");
        } catch {
            toast.error("Failed to disconnect account");
        }
    };

    const connect = async (platformId: string) => {
        const handle = prompt(`Enter your ${platformId} handle (without @):`);
        if (!handle) return;
        setConnecting(platformId);
        const toastId = toast.loading(`Connecting ${platformId}...`);
        try {
            const res = await fetch(`${API_URL}/accounts`, {
                method: "POST",
                headers: authHeaders,
                body: JSON.stringify({ platform: platformId, handle }),
            });
            const data = await res.json();
            if (data.success) {
                setAccounts((prev) => [...prev, data.account]);
                toast.success(`${platformId} connected! `, { id: toastId });
            } else {
                toast.error(data.message, { id: toastId });
            }
        } catch {
            toast.error("Failed to connect account", { id: toastId });
        }
        setConnecting(null);
    };

    const connectedIds = new Set(accounts.map((a) => a.platform));

    if (loading) return <div className={`p-6 text-sm ${subtext}`}>Loading accounts...</div>;

    return (
        <div className="p-6 space-y-6 max-w-3xl">
            <div className={`rounded-2xl border p-6 ${card}`}>
                <h3 className={`text-sm font-semibold mb-5 ${text}`}>Connected Accounts</h3>
                {accounts.length === 0 && <p className={`text-sm text-center py-8 ${subtext}`}>No accounts connected yet.</p>}
                <div className="space-y-3">
                    {accounts.map((acc) => {
                        const platform = PLATFORMS.find((p) => p.id === acc.platform);
                        if (!platform) return null;
                        const Icon = platform.icon;
                        return (
                            <div key={acc._id} className="flex items-center gap-4 p-4 rounded-xl border border-[#1e3a5f] hover:border-blue-500/30 transition-colors">
                                <div className="size-10 rounded-full flex items-center justify-center shrink-0 bg-[#1e3a5f]">
                                    <Icon size={18} className="text-blue-300" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-sm font-medium ${text}`}>@{acc.handle}</span>
                                        <span className="size-1.5 rounded-full bg-emerald-400" />
                                    </div>
                                    <div className={`text-xs ${subtext}`}>{platform.name}</div>
                                </div>
                                <div className="flex items-center gap-1 text-xs text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                                    <CheckCircleIcon className="size-3" />{acc.status}
                                </div>
                                <div className="flex items-center gap-1">
                                    <button className="p-1.5 rounded-lg transition-colors text-slate-500 hover:text-blue-400 hover:bg-blue-500/10">
                                        <RefreshCwIcon className="size-3.5" />
                                    </button>
                                    <button onClick={() => disconnect(acc._id)} className="p-1.5 rounded-lg transition-colors text-slate-500 hover:text-red-400 hover:bg-red-500/10">
                                        <Trash2Icon className="size-3.5" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className={`rounded-2xl border p-6 ${card}`}>
                <h3 className={`text-sm font-semibold mb-1 ${text}`}>Connect a New Account</h3>
                <p className={`text-xs mb-5 ${subtext}`}>Link your social media profiles to start scheduling posts.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {PLATFORMS.map((p) => {
                        const Icon = p.icon;
                        const isConnected = connectedIds.has(p.id);
                        return (
                            <div key={p.id} className={`flex items-center gap-3 p-4 rounded-xl border transition-colors ${
                                isConnected ? "border-emerald-500/20 bg-emerald-500/5" : "border-[#1e3a5f] hover:border-blue-500/30"
                            }`}>
                                <div className="size-10 rounded-full border border-[#1e3a5f] flex items-center justify-center shrink-0 bg-[#0a1525]">
                                    <Icon size={18} className="text-slate-300" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className={`text-sm font-medium ${text}`}>{p.name}</div>
                                    <div className={`text-xs ${subtext}`}>{p.description}</div>
                                </div>
                                {isConnected ? (
                                    <span className="text-xs text-emerald-400 font-medium shrink-0">Connected</span>
                                ) : (
                                    <button onClick={() => connect(p.id)} disabled={connecting === p.id}
                                        className="flex items-center gap-1 text-xs text-blue-400 border border-blue-500/20 hover:bg-blue-500/10 px-2.5 py-1.5 rounded-full font-medium shrink-0 transition-colors disabled:opacity-50">
                                        <PlusIcon className="size-3" /> {connecting === p.id ? "..." : "Connect"}
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="rounded-2xl p-4 flex items-start gap-3 bg-blue-500/5 border border-blue-500/20">
                <AlertCircleIcon className="size-4 text-blue-400 mt-0.5 shrink-0" />
                <p className="text-xs leading-relaxed text-blue-300">
                    Connecting your accounts allows Arsh Scheduler to publish posts on your behalf. You can disconnect at any time. Your credentials are stored securely and never shared.
                </p>
            </div>
        </div>
    );
}