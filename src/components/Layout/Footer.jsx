import React from 'react';

export default function Footer() {
    return (
        <footer className="mt-auto py-6 px-8 flex flex-col md:flex-row justify-between items-center text-[11px] text-zinc-400 font-medium w-full opacity-60 hover:opacity-100 transition-opacity">
            <div className="flex items-center gap-4">
                <span>&copy; 2026 Rohaan Enterprise</span>
                <span className="w-0.5 h-3 bg-zinc-300"></span>
                <span>v3.0 (Beta)</span>
            </div>

            <div className="flex items-center gap-2 mt-2 md:mt-0">
                <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-emerald-600">System Operational</span>
            </div>
        </footer>
    );
}
