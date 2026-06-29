import { Link } from "react-router-dom";
import { ArrowRightIcon } from "lucide-react";

export default function CTA() {
    return (
        <section className="py-20 bg-[#071428]">
            <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <div className="relative rounded-3xl overflow-hidden p-14 sm:p-20 text-center" style={{ border: "1px solid rgba(59,130,246,0.2)", background: "#0b1e38" }}>
                    <div className="absolute top-0 right-0 w-96 h-96 rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)" }} />
                    <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)" }} />

                    <div className="relative">
                        <div className="mb-6 inline-flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 text-cyan-400 text-[11px] font-medium tracking-[0.06em] uppercase px-3.5 py-1.5 rounded-full">Ready to grow?</div>
                        <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl leading-tight font-medium text-white">
                            Automate your social
                            <br />
                            <span className="text-cyan-400 italic">media today</span>
                        </h2>
                        <p className="mt-6 text-slate-400 max-w-lg mx-auto text-lg">Join thousands of creators and marketers who trust Scheduler to grow their audience on autopilot.</p>

                        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
                            <Link to="/login" className="bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 hover:shadow-[0_8px_24px_rgba(59,130,246,0.35)] inline-flex items-center gap-2 text-[15px] px-10 py-4 w-full sm:w-auto justify-center transition-all">
                                Get Started Free <ArrowRightIcon className="size-4" />
                            </Link>
                            <a href="#" className="bg-white/5 text-slate-300 border border-white/10 rounded-full font-medium hover:bg-white/10 inline-flex items-center gap-2 text-[15px] px-10 py-4 w-full sm:w-auto justify-center transition-all">
                                Learn More
                            </a>
                        </div>

                        <p className="mt-6 text-xs text-slate-500">No credit card required · Cancel anytime</p>
                    </div>
                </div>
            </div>
        </section>
    );
}