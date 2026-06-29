import { Link } from "react-router-dom";

const footerLinks = {
    Product: ["Features", "How it works", "Changelog"],
    Company: ["About", "Blog", "Careers", "Press"],
    Legal: ["Privacy", "Terms", "Security", "Cookies"],
};

export default function Footer() {
    return (
        <footer style={{ background: "#040d1a", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
                    <div className="lg:col-span-2">
                        <Link to="/" onClick={() => scrollTo(0, 0)} className="inline-flex items-center gap-2 mb-5">
                            <img src="/logo.png" alt="Arsh Logo" className="h-12 w-auto" />
                            <span className="font-medium font-serif text-xl text-white">Scheduler</span>
                        </Link>
                        <p className="text-sm text-slate-400 leading-relaxed max-w-xs">The AI-powered social media scheduler that helps creators and teams grow faster with less effort.</p>
                    </div>

                    {Object.entries(footerLinks).map(([category, links]) => (
                        <div key={category}>
                            <div className="text-xs font-semibold uppercase tracking-widest mb-5 text-slate-400">{category}</div>
                            <ul className="space-y-1">
                                {links.map((link) => (
                                    <li key={link}>
                                        <a href="#" className="text-sm text-slate-500 hover:text-cyan-400 transition-colors">{link}</a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                    <p className="text-xs text-slate-500">{new Date().getFullYear()} Arsh Scheduler. All rights reserved.</p>
                    <div className="flex items-center gap-6">
                        <a href="#" className="text-xs text-slate-500 hover:text-cyan-400 transition-colors">Privacy Policy</a>
                        <a href="#" className="text-xs text-slate-500 hover:text-cyan-400 transition-colors">Terms of Service</a>
                        <Link to="/login" className="text-xs text-slate-500 hover:text-cyan-400 transition-colors">Sign In</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}