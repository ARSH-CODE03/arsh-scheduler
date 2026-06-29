import { Link } from "react-router-dom";
import { ArrowRightIcon } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
    const { user } = useAuth();

    return (
        <nav className="sticky top-0 z-50 bg-[#040d1a]/90 backdrop-blur-lg border-b border-slate-800">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                <Link to="/" onClick={() => scrollTo(0, 0)} className="flex items-center gap-3">
                    <img src="/logo.png" alt="Arsh Logo" className="h-10 w-auto" />
                    <span className="text-xl lg:text-2xl font-medium font-serif text-white">Arsh Scheduler</span>
                </Link>
               <div className="hidden md:flex items-center gap-10 text-sm text-slate-300">
                    <a href="#features" className="hover:text-cyan-400 transition-colors">Features</a>
                     <a href="#how-it-works" className="hover:text-cyan-400 transition-colors">How it works</a>
                </div>

                {user ? (
                    <Link to="/dashboard" className="flex items-center gap-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full shadow-sm hover:shadow-blue-200 hover:shadow-md transition-all">
                        Go to Dashboard <ArrowRightIcon className="size-3.5" />
                    </Link>
                ) : (
                    <div className="flex items-center gap-5">
                        <Link to="/login" className="text-sm text-slate-600 hover:text-slate-900 hidden sm:block">
                            Sign In
                        </Link>
                        <Link to="/login" className="flex items-center gap-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full shadow-sm hover:shadow-blue-200 hover:shadow-md transition-all">
                            Get Started <ArrowRightIcon className="size-3.5" />
                        </Link>
                    </div>
                )}
            </div>
        </nav>
    );
}