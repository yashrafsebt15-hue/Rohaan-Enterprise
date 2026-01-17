import React, { useState, useMemo } from 'react';
import { BarChart3, Calendar, Tag, Package, AlertTriangle, TrendingUp, FileText, ShoppingBag, ArrowDown, Download, Filter } from 'lucide-react';
import { DataManager } from '../../utils/DataManager';

export default function Reports({ transactions, customers }) {
    const [activeTab, setActiveTab] = useState('product'); // product, date, sale, category, hot, inventory, low

    // --- Date Filter State ---
    const [dateRange, setDateRange] = useState(() => {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
        const end = now.toISOString().slice(0, 10);
        return { start, end };
    });

    const products = DataManager.getProducts();

    // --- Filter Logic ---
    const filteredTransactions = useMemo(() => {
        const start = new Date(dateRange.start);
        const end = new Date(dateRange.end);
        end.setHours(23, 59, 59, 999);

        return transactions.filter(t => {
            const tDate = new Date(t.date);
            return tDate >= start && tDate <= end;
        });
    }, [transactions, dateRange]);

    // Handle Preset Change
    const handlePresetChange = (e) => {
        const preset = e.target.value;
        if (!preset) return;

        const now = new Date();
        const end = now.toISOString().slice(0, 10);
        let start = new Date();

        switch (preset) {
            case '1m': start.setMonth(now.getMonth() - 1); break;
            case '3m': start.setMonth(now.getMonth() - 3); break;
            case '6m': start.setMonth(now.getMonth() - 6); break;
            case '1y': start.setFullYear(now.getFullYear() - 1); break;
            case 'all': start = new Date(2000, 0, 1); break;
            default: return;
        }
        setDateRange({ start: start.toISOString().slice(0, 10), end });
    };

    // --- Report Calculations (Using Filtered Data) ---

    // 1. Product Wise
    const productStats = useMemo(() => {
        const stats = {};
        filteredTransactions.forEach(tx => {
            if (tx.type === 'PAYMENT') return;
            tx.items.forEach(item => {
                if (!stats[item.product]) {
                    stats[item.product] = { name: item.product, quantity: 0, revenue: 0, category: item.category };
                }
                stats[item.product].quantity += item.quantity;
                stats[item.product].revenue += item.total;
            });
        });
        return Object.values(stats).sort((a, b) => b.revenue - a.revenue);
    }, [filteredTransactions]);

    // 2. Date Wise
    const dateStats = useMemo(() => {
        const stats = {};
        filteredTransactions.forEach(tx => {
            if (tx.type === 'PAYMENT') return;
            const date = new Date(tx.date).toLocaleDateString();
            if (!stats[date]) {
                stats[date] = { date, count: 0, revenue: 0 };
            }
            stats[date].count += 1;
            stats[date].revenue += Number(tx.amountOwed);
        });
        return Object.values(stats).sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [filteredTransactions]);

    // 4. Category Wise
    const categoryStats = useMemo(() => {
        const stats = {};
        // 1. Calculate Revenue & Sales
        filteredTransactions.forEach(tx => {
            if (tx.type === 'PAYMENT') return;
            tx.items.forEach(item => {
                const cat = item.category || 'Uncategorized';
                if (!stats[cat]) {
                    stats[cat] = { name: cat, quantity: 0, revenue: 0, stock: 0 };
                }
                stats[cat].quantity += item.quantity;
                stats[cat].revenue += item.total;
            });
        });

        // 2. Calculate Stock from Products
        const stockMap = {};
        products.forEach(p => {
            if (!stockMap[p.category]) stockMap[p.category] = 0;
            stockMap[p.category] += (Number(p.stock) || 0);
        });

        // 3. Merge Stock
        Object.keys(stats).forEach(cat => {
            stats[cat].stock = stockMap[cat] || 0;
        });

        return Object.values(stats).sort((a, b) => b.revenue - a.revenue);
    }, [filteredTransactions, products]);

    // 5. Hot Sale
    const hotStats = useMemo(() => {
        return [...productStats].sort((a, b) => b.quantity - a.quantity).slice(0, 10);
    }, [productStats]);


    const tabs = [
        { id: 'product', label: 'Product Performance', icon: Package, description: 'Sales volume & revenue by product' },
        { id: 'category', label: 'Category Analysis', icon: Tag, description: 'Revenue breakdown by category' },
        { id: 'date', label: 'Daily Sales', icon: Calendar, description: 'Transaction history by date' },
        { id: 'sale', label: 'Transaction Log', icon: FileText, description: 'Detailed invoice history' },
        { id: 'hot', label: 'Top Selling Products', icon: TrendingUp, description: 'Top 10 best performing items' },
        { id: 'inventory', label: 'Inventory Status', icon: BarChart3, description: 'Stock levels & value' },
    ];



    // --- CSV Download Logic ---
    const handleDownloadCSV = () => {
        let headers = [];
        let rows = [];
        let fileName = `${activeTab}_report_${new Date().toISOString().slice(0, 10)}.csv`;

        switch (activeTab) {
            case 'product':
                headers = ['Product Name', 'Category', 'Units Sold', 'Total Revenue'];
                rows = productStats.map(item => [item.name, item.category, item.quantity, item.revenue]);
                break;
            case 'date':
                headers = ['Date', 'Transaction Count', 'Revenue'];
                rows = dateStats.map(item => [item.date, item.count, item.revenue]);
                break;
            case 'sale':
                headers = ['Date', 'Customer', 'Items Summary', 'Total Amount'];
                rows = filteredTransactions.filter(t => t.type !== 'PAYMENT').map(tx => {
                    const customer = customers?.find(c => c.id === tx.customerId);
                    const customerName = customer ? customer.name : 'Unknown Customer';
                    return [
                        new Date(tx.date).toLocaleDateString(),
                        customerName,
                        `${tx.items.length} items (${tx.items.map(i => i.product).join(', ')})`,
                        tx.amountOwed
                    ];
                });
                break;
            case 'category':
                headers = ['Category Name', 'Units Sold', 'Total Revenue'];
                rows = categoryStats.map(item => [item.name, item.quantity, item.revenue]);
                break;
            case 'hot':
                headers = ['Rank', 'Product Name', 'Category', 'Units Sold', 'Revenue'];
                rows = hotStats.map((item, idx) => [idx + 1, item.name, item.category, item.quantity, item.revenue]);
                break;
            case 'inventory':
                headers = ['Product Name', 'Category', 'Unit Price', 'Status'];
                rows = products.map(p => [p.name, p.category, p.price, 'In Stock']);
                break;
            default:
                return;
        }

        // Convert to CSV
        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        ].join('\n');

        // Trigger Download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', fileName);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <div className="flex flex-col lg:flex-row gap-6 w-full animate-fade-in h-[calc(100vh-140px)] font-sans">
            {/* LEFT: Navigation Sidebar */}
            <div className="lg:w-64 flex flex-col gap-1 pr-2">
                <h3 className="text-xs font-bold text-[var(--saas-text-secondary)] uppercase tracking-widest mb-3 px-2">Analytics</h3>
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`group flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200 border text-left ${activeTab === tab.id
                            ? 'bg-[var(--saas-primary)] text-white border-transparent shadow-sm'
                            : 'bg-transparent text-[var(--saas-text-secondary)] border-transparent hover:bg-white hover:text-[var(--saas-text-primary)]'
                            }`}
                    >
                        <div className={`p-1.5 rounded-md ${activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-400 group-hover:text-[var(--saas-primary)]'}`}>
                            <tab.icon size={16} />
                        </div>
                        <div className="flex flex-col">
                            <span>{tab.label}</span>
                            <span className="text-[10px] font-normal opacity-70 leading-none mt-0.5 hidden md:block">{tab.description}</span>
                        </div>
                    </button>
                ))}
            </div>

            {/* RIGHT: Content Area with Filters */}
            <div className="flex-1 flex flex-col gap-6 overflow-hidden">
                {/* Header Logic */}
                <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 card p-4">
                    <div>
                        <h2 className="text-xl font-bold text-[var(--saas-text-primary)]">
                            {tabs.find(t => t.id === activeTab)?.label}
                        </h2>
                        <p className="text-xs text-[var(--saas-text-secondary)] mt-0.5">
                            {activeTab === 'inventory' ? 'Real-time inventory snapshot' : 'Filtering data based on selected period'}
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-2 w-full xl:w-auto">
                        {/* Date Filters (Hidden for Inventory) */}
                        {activeTab !== 'inventory' && (
                            <>
                                <div className="relative w-full sm:w-auto">
                                    <select
                                        className="w-full appearance-none bg-[#F9FAFB] pl-3 pr-8 py-2 rounded-lg border border-[var(--saas-border)] text-sm font-medium text-[var(--saas-text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--saas-primary)] cursor-pointer hover:border-gray-300 transition-colors"
                                        onChange={handlePresetChange}
                                        defaultValue=""
                                    >
                                        <option value="" disabled>Quick Filter...</option>
                                        <option value="1m">Last 30 Days</option>
                                        <option value="3m">Last 3 Months</option>
                                        <option value="6m">Last 6 Months</option>
                                        <option value="1y">Last Year</option>
                                        <option value="all">All Time</option>
                                    </select>
                                    <Filter size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--saas-text-secondary)] pointer-events-none" />
                                </div>

                                <div className="flex items-center gap-2 bg-[#F9FAFB] p-1 rounded-lg border border-[var(--saas-border)] w-full sm:w-auto">
                                    <input
                                        type="date"
                                        className="bg-transparent text-sm font-medium text-[var(--saas-text-primary)] px-2 outline-none cursor-pointer font-mono w-full sm:w-auto"
                                        value={dateRange.start}
                                        onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                                    />
                                    <span className="text-[var(--saas-text-secondary)]">-</span>
                                    <input
                                        type="date"
                                        className="bg-transparent text-sm font-medium text-[var(--saas-text-primary)] px-2 outline-none cursor-pointer font-mono w-full sm:w-auto"
                                        value={dateRange.end}
                                        onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                                    />
                                </div>
                            </>
                        )}

                        {/* Download Button (Always Visible) */}
                        <button
                            onClick={handleDownloadCSV}
                            className="p-2 text-[var(--saas-text-secondary)] hover:text-[var(--saas-primary)] hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-100"
                            title="Download CSV"
                        >
                            <Download size={18} />
                        </button>
                    </div>
                </div>

                {/* Report Content */}
                <div className="flex-1 overflow-y-auto pr-1 pb-4 scrollbar-hide">
                    {activeTab === 'product' && (
                        <div className="card overflow-hidden">
                            <table className="modern-table">
                                <thead>
                                    <tr>
                                        <th className="pl-6">Product Name</th>
                                        <th>Category</th>
                                        <th className="text-right !text-right">Units Sold</th>
                                        <th className="pr-6 text-right !text-right">Total Revenue</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {productStats.length === 0 ? (
                                        <tr><td colSpan="4" className="text-center py-12 text-[var(--saas-text-secondary)] italic">No data for selected period</td></tr>
                                    ) : productStats.map((item, idx) => (
                                        <tr key={idx} className="group">
                                            <td className="pl-6 py-4">
                                                <span className="font-medium text-[var(--saas-text-primary)] text-sm">{item.name}</span>
                                            </td>
                                            <td className="py-4">
                                                <span className="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                                                    {item.category}
                                                </span>
                                            </td>
                                            <td className="text-right py-4 text-sm text-[var(--saas-text-secondary)]">{item.quantity}</td>
                                            <td className="pr-6 text-right py-4 font-bold text-sm text-[var(--saas-text-primary)]">
                                                Rs {item.revenue.toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'date' && (
                        <div className="card overflow-hidden">
                            <table className="modern-table">
                                <thead>
                                    <tr>
                                        <th className="pl-6">Date</th>
                                        <th className="text-right !text-right">Tx Count</th>
                                        <th className="pr-6 text-right !text-right">Revenue</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {dateStats.map((item, idx) => (
                                        <tr key={idx}>
                                            <td className="pl-6 py-4 font-medium text-[var(--saas-text-primary)] text-sm">{item.date}</td>
                                            <td className="text-right py-4 text-sm text-[var(--saas-text-secondary)]">{item.count}</td>
                                            <td className="pr-6 text-right py-4 font-bold text-sm text-[var(--saas-text-primary)]">Rs {item.revenue.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'sale' && (
                        <div className="card overflow-hidden">
                            <table className="modern-table">
                                <thead>
                                    <tr>
                                        <th className="pl-6">Date</th>
                                        <th>Customer</th>
                                        <th>Items Summary</th>
                                        <th className="pr-6 text-right !text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredTransactions.filter(t => t.type !== 'PAYMENT').map((tx, idx) => {
                                        const customer = customers?.find(c => c.id === tx.customerId);
                                        const customerName = customer ? customer.name : 'Unknown';
                                        return (
                                            <tr key={idx}>
                                                <td className="pl-6 py-4 text-sm text-[var(--saas-text-primary)] font-medium">{new Date(tx.date).toLocaleDateString()}</td>
                                                <td className="py-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-xs font-bold text-indigo-600 border border-indigo-100 uppercase">
                                                            {customerName.substring(0, 2)}
                                                        </div>
                                                        <span className="text-sm font-medium text-[var(--saas-text-primary)]">{customerName}</span>
                                                    </div>
                                                </td>
                                                <td className="py-4 text-[var(--saas-text-secondary)] text-sm max-w-md truncate">
                                                    {tx.items.length} items <span className="text-gray-300">|</span> {tx.items.map(i => i.product).join(', ')}
                                                </td>
                                                <td className="pr-6 text-right py-4 font-bold text-sm text-[var(--saas-text-primary)]">Rs {Number(tx.amountOwed).toLocaleString()}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'category' && (
                        <div className="flex flex-col gap-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {categoryStats.map((item, idx) => (
                                    <div key={idx} className="card p-5 flex flex-col justify-between h-32 relative overflow-hidden group hover:border-[var(--saas-primary)]/30 transition-colors">
                                        <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-[var(--saas-primary)]/10 to-transparent rounded-bl-full opacity-50 group-hover:scale-110 transition-transform"></div>
                                        <div>
                                            <h4 className="font-semibold text-[var(--saas-text-primary)]">{item.name}</h4>
                                            <div className="flex items-center gap-3 mt-1 text-xs">
                                                <span className="text-[var(--saas-text-secondary)]">{item.quantity} units sold</span>
                                                <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                                                <span className="font-medium text-emerald-600">{item.stock} remaining</span>
                                            </div>
                                        </div>
                                        <div className="text-2xl font-bold text-[var(--saas-text-primary)] tracking-tight">
                                            <span className="text-sm text-[var(--saas-text-secondary)] font-normal mr-1">Rs</span>
                                            {item.revenue.toLocaleString()}
                                        </div>
                                        <div className="w-full bg-gray-100 h-1.5 rounded-full mt-2 overflow-hidden">
                                            <div
                                                className="bg-[var(--saas-primary)] h-full rounded-full"
                                                style={{ width: `${(item.revenue / (categoryStats[0]?.revenue || 1)) * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'hot' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                            {hotStats.map((item, idx) => (
                                <div key={idx} className="group relative bg-white rounded-2xl p-5 border border-zinc-100 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 hover:border-indigo-100 transition-all duration-300 overflow-hidden">

                                    {/* Top Rank Badge */}
                                    <div className={`absolute top-0 right-0 px-3 py-1.5 rounded-bl-xl text-xs font-bold leading-none shadow-sm
                                        ${idx === 0 ? 'bg-gradient-to-br from-amber-200 to-amber-400 text-amber-900' :
                                            idx === 1 ? 'bg-gradient-to-br from-slate-200 to-slate-400 text-slate-800' :
                                                idx === 2 ? 'bg-gradient-to-br from-orange-200 to-orange-400 text-orange-900' :
                                                    'bg-zinc-100 text-zinc-500'}`}
                                    >
                                        #{idx + 1}
                                    </div>

                                    {/* Content */}
                                    <div className="mt-2">

                                        {/* Content */}
                                        <div>
                                            <h3 className="font-bold text-zinc-900 text-lg leading-snug truncate pr-8 group-hover:text-indigo-600 transition-colors">
                                                {item.name}
                                            </h3>
                                            <span className="inline-block mt-1 px-2 py-0.5 bg-zinc-100 text-zinc-500 text-[10px] font-bold uppercase tracking-wider rounded border border-zinc-200">
                                                {item.category}
                                            </span>
                                        </div>

                                        <div className="mt-5 pt-4 border-t border-dashed border-zinc-100 flex items-end justify-between">
                                            <div>
                                                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Units Sold</p>
                                                <p className="text-xl font-bold text-zinc-800 tabular-nums">{item.quantity}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Revenue</p>
                                                <p className="text-xl font-bold text-indigo-600 tabular-nums">
                                                    <span className="text-xs font-medium text-indigo-300 mr-0.5">Rs</span>
                                                    {item.revenue.toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'inventory' && (
                        <div className="card overflow-hidden">
                            <div className="p-4 bg-amber-50 border-b border-amber-100 text-amber-700 text-sm flex items-center gap-2">
                                <AlertTriangle size={16} />
                                <span>Note: Inventory reports show current stock levels and are not affected by date filters.</span>
                            </div>
                            <table className="modern-table">
                                <thead>
                                    <tr>
                                        <th className="pl-6">Product Name</th>
                                        <th>Category</th>
                                        <th className="text-right !text-right">Unit Price</th>
                                        <th className="pr-6 text-right !text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map((p, idx) => (
                                        <tr key={idx}>
                                            <td className="pl-6 py-4 font-medium text-[var(--saas-text-primary)] text-sm">{p.name}</td>
                                            <td className="py-4 text-[var(--saas-text-secondary)] text-sm">{p.category}</td>
                                            <td className="text-right py-4 font-mono text-[var(--saas-text-secondary)] text-sm">Rs {p.price}</td>
                                            <td className="pr-6 text-right py-4">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-600 border border-emerald-100">
                                                    In Stock
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
