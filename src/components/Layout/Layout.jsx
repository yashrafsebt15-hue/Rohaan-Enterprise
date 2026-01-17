import React from 'react';
import { LayoutDashboard, Package, ShoppingCart, FileText, BarChart3, Users, MessageSquare, Settings } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';

export default function Layout({ children, onViewChange, currentView }) {

    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'products', label: 'Products', icon: Package },
        { id: 'sales', label: 'Sales & POS', icon: ShoppingCart },
        { id: 'reports', label: 'Reports', icon: BarChart3 },
        { id: 'ledger', label: 'Ledger', icon: FileText },
        { id: 'campaign', label: 'Campaigns', icon: Users },
        { id: 'whatsapp-logs', label: 'Message Logs', icon: MessageSquare },
        { id: 'settings', label: 'Settings', icon: Settings },
    ];

    const getPageTitle = () => {
        const item = navItems.find(i => i.id === currentView);
        return item ? item.label : 'Dashboard';
    };

    return (
        <div className="min-h-screen bg-[var(--saas-bg)] flex text-[var(--saas-text-primary)] font-sans antialiased selection:bg-purple-100 selection:text-purple-700">
            {/* Sidebar */}
            <aside className="fixed top-0 left-0 h-screen w-[240px] bg-white border-r border-[var(--saas-border)] z-40 flex flex-col shadow-sm">
                <div className="h-16 flex items-center px-6 border-b border-[var(--saas-border)]">
                    <div className="flex items-center gap-3 font-bold text-lg tracking-tight text-[var(--saas-primary)]">
                        <div className="w-8 h-8 bg-gradient-to-br from-[#9042FF] to-[#6B0AF3] text-white rounded-lg flex items-center justify-center text-sm shadow-md shadow-purple-200">R</div>
                        <span className="text-[#011A35]">RohaanEnt</span>
                    </div>
                </div>

                <div className="p-4 flex flex-col gap-1.5 flex-1 overflow-y-auto mt-2">
                    <div className="text-[11px] font-bold text-[var(--saas-text-secondary)] px-3 mb-2 uppercase tracking-wider">
                        Menu
                    </div>
                    {navItems.map(item => (
                        <button
                            key={item.id}
                            onClick={() => onViewChange(item.id)}
                            className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 w-full border border-transparent
                                ${currentView === item.id
                                    ? 'bg-purple-50 text-[var(--saas-primary)] border-purple-100 shadow-sm'
                                    : 'text-[var(--saas-text-secondary)] hover:bg-slate-50 hover:text-[var(--saas-text-primary)]'
                                }`}
                        >
                            <item.icon
                                size={18}
                                strokeWidth={currentView === item.id ? 2.5 : 2}
                                className={`transition-colors duration-200 ${currentView === item.id ? "text-[#6B0AF3]" : "text-gray-400 group-hover:text-gray-600"}`}
                            />
                            <span>{item.label}</span>
                            {currentView === item.id && (
                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#6B0AF3]"></div>
                            )}
                        </button>
                    ))}
                </div>

                {/* Sidebar Footer/User */}
                <div className="p-4 border-t border-[var(--saas-border)] bg-slate-50/50">
                    <button className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-white hover:shadow-sm border border-transparent hover:border-[var(--saas-border)] transition-all group">
                        <div className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[var(--saas-primary)] text-xs font-bold shadow-sm">YH</div>
                        <div className="flex flex-col items-start">
                            <span className="text-sm font-semibold text-[var(--saas-text-primary)]">Yashraf Haroon</span>
                            <span className="text-[11px] text-[var(--saas-text-secondary)]">Administrator</span>
                        </div>
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 ml-[240px] flex flex-col min-h-screen relative bg-[var(--saas-bg)]">

                {/* Modern Header */}
                <Header title={getPageTitle()} />

                {/* Page Content */}
                <main className="flex-1 px-8 py-8 max-w-7xl mx-auto w-full animate-fade-in">
                    {children}
                </main>

                {/* Modern Footer */}
                <Footer />
            </div>
        </div>
    );
}
