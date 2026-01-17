import React from 'react';
import { Search, Bell, ChevronDown, User } from 'lucide-react';

export default function Header({ title, subtitle }) {
    return (
        <div className="flex w-full justify-between items-center bg-transparent">
            {/* Left: Title Context */}
            <div className={`flex items-center gap-3 transition-opacity duration-300`}>
                <h1 className="text-lg font-bold text-[var(--saas-text-primary)] tracking-tight">{title}</h1>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-6 ml-auto">
                {/* Search Bar */}
                <div className="relative group hidden md:block">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--saas-text-secondary)] group-hover:text-[var(--saas-primary)] transition-colors" />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="pl-10 pr-4 py-2 h-9 bg-white border border-[var(--saas-border)] rounded-lg text-sm font-normal w-48 focus:w-64 focus:border-[var(--saas-primary)] focus:ring-2 focus:ring-[var(--saas-primary)]/10 outline-none transition-all placeholder:text-[var(--saas-text-secondary)] text-[var(--saas-text-primary)] shadow-sm"
                    />
                </div>

                <div className="flex items-center gap-4 pl-4 border-l border-[var(--saas-border)]">
                    {/* Notifications */}
                    <button className="relative text-[var(--saas-text-secondary)] hover:text-[var(--saas-text-primary)] transition-colors group p-1">
                        <Bell size={20} />
                        <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-[var(--saas-warning)] rounded-full border border-white"></span>
                    </button>

                    {/* Profile Toggle */}
                    <button className="flex items-center gap-2 group p-1">
                        <ChevronDown size={18} className="text-[var(--saas-text-secondary)] group-hover:text-[var(--saas-text-primary)]" />
                    </button>
                </div>
            </div>
        </div>
    );
}
