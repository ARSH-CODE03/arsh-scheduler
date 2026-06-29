import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MailIcon, LockIcon, ArrowRightIcon, User2Icon, AlertCircleIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { login, register } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        let result;
        if (isLogin) {
            result = await login(email, password);
        } else {
            if (!name.trim()) { setError("Name is required"); setLoading(false); return; }
            result = await register(name, email, password);
        }

        setLoading(false);
        if (result.success) {
            navigate("/dashboard");
        } else {
            setError(result.message || "Something went wrong");
        }
    };

    return (
        <div className="min-h-screen bg-[#040d1a] flex items-center justify-center p-4">

            {/* Glow effects */}
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative w-full max-w-md">

                {/* Card */}
                <div className="bg-[#0b1528] border border-[#1e3a5f] rounded-2xl shadow-2xl p-8">

                    {/* Logo */}
                    <div className="flex flex-col items-center mb-8">
                        <Link to="/" className="flex items-center gap-2 mb-2">
                            <img src="/logo.png" alt="Logo" className="h-10 w-auto" />
                            <h1 className="text-2xl font-serif text-white">Arsh Scheduler</h1>
                        </Link>
                        <p className="text-slate-400 text-sm">
                            {isLogin ? "Sign in to your Dashboard" : "Create your free account"}
                        </p>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="mb-5 flex items-center gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                            <AlertCircleIcon className="size-4 shrink-0" />
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4 text-sm">

                        {!isLogin && (
                            <div>
                                <label className="block mb-1.5 text-slate-400 text-xs font-medium">Name</label>
                                <div className="relative">
                                    <User2Icon className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input
                                        type="text"
                                        required
                                        placeholder="Enter your name"
                                        className="w-full pl-10 pr-4 py-2.5 bg-[#0a1525] border border-[#1e3a5f] text-slate-200 placeholder:text-slate-600 rounded-full outline-none focus:border-blue-500 transition-colors"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                    />
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="block mb-1.5 text-slate-400 text-xs font-medium">Email</label>
                            <div className="relative">
                                <MailIcon className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                                <input
                                    type="email"
                                    required
                                    placeholder="you@example.com"
                                    className="w-full pl-10 pr-4 py-2.5 bg-[#0a1525] border border-[#1e3a5f] text-slate-200 placeholder:text-slate-600 rounded-full outline-none focus:border-blue-500 transition-colors"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block mb-1.5 text-slate-400 text-xs font-medium">Password</label>
                            <div className="relative">
                                <LockIcon className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                                <input
                                    type="password"
                                    required
                                    placeholder="••••••••"
                                    className="w-full pl-10 pr-4 py-2.5 bg-[#0a1525] border border-[#1e3a5f] text-slate-200 placeholder:text-slate-600 rounded-full outline-none focus:border-blue-500 transition-colors"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white rounded-full text-sm font-medium transition-all disabled:opacity-60 flex items-center justify-center gap-2 mt-2 shadow-lg shadow-blue-500/20"
                        >
                            {loading ? (
                                <>
                                    <div className="size-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    {isLogin ? "Signing in..." : "Creating account..."}
                                </>
                            ) : (
                                <>
                                    {isLogin ? "Sign In" : "Create Account"}
                                    <ArrowRightIcon className="size-4" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-5">
                        <div className="flex-1 h-px bg-[#1e3a5f]" />
                        <span className="text-xs text-slate-600">or</span>
                        <div className="flex-1 h-px bg-[#1e3a5f]" />
                    </div>

                    {/* Switch mode */}
                    <div className="text-center text-sm text-slate-500">
                        {isLogin ? (
                            <>
                                Don't have an account?{" "}
                                <button onClick={() => { setIsLogin(false); setError(""); }}
                                    className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                                    Create one free
                                </button>
                            </>
                        ) : (
                            <>
                                Already have an account?{" "}
                                <button onClick={() => { setIsLogin(true); setError(""); }}
                                    className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                                    Sign In
                                </button>
                            </>
                        )}
                    </div>

                    {/* Footer note */}
                    <p className="text-center text-xs text-slate-600 mt-5">
                        No credit card required · Free forever plan available
                    </p>
                </div>
            </div>
        </div>
    );
}