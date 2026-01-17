import React, { useMemo } from 'react';
import { ShoppingBag, Package, Users, BarChart3, DollarSign, MoreVertical, Calendar, Plus, TrendingUp, ArrowUpRight } from 'lucide-react';
import { DataManager } from '../../utils/DataManager';

export default function Dashboard({ transactions, customers, onNavigate }) {
    // Default to current month
    const [dateRange, setDateRange] = React.useState(() => {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
        const end = now.toISOString().slice(0, 10);
        return { start, end };
    });

    const handlePresetChange = (e) => {
        const val = e.target.value;
        const now = new Date();
        let start = now.toISOString().slice(0, 10);
        let end = now.toISOString().slice(0, 10);

        if (val === '7days') {
            const d = new Date();
            d.setDate(d.getDate() - 7);
            start = d.toISOString().slice(0, 10);
        } else if (val === '30days') {
            const d = new Date();
            d.setDate(d.getDate() - 30);
            start = d.toISOString().slice(0, 10);
        } else if (val === 'month') {
            start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
        } else if (val === 'all') {
            start = '2020-01-01'; // Far past
        }
        setDateRange({ start, end });
    };

    const filteredTransactions = useMemo(() => {
        const start = new Date(dateRange.start);
        const end = new Date(dateRange.end);
        end.setHours(23, 59, 59, 999);

        return transactions.filter(t => {
            const tDate = new Date(t.date);
            return tDate >= start && tDate <= end;
        });
    }, [transactions, dateRange]);

    const metrics = useMemo(() => {
        const totalSales = filteredTransactions.filter(t => t.type !== 'PAYMENT').length;

        const productsSold = filteredTransactions
            .filter(t => t.type !== 'PAYMENT')
            .reduce((acc, tx) => acc + (tx.items ? tx.items.reduce((sum, item) => sum + item.quantity, 0) : 0), 0);

        // Dynamic Active Products (Unique items sold in this period)
        const activeProductsSet = new Set();
        filteredTransactions.forEach(tx => {
            if (tx.items) {
                tx.items.forEach(item => activeProductsSet.add(item.product));
            }
        });
        const activeProducts = activeProductsSet.size;

        // Dynamic Active Customers (Unique customers with transactions in this period)
        const activeCustomersSet = new Set();
        filteredTransactions.forEach(tx => activeCustomersSet.add(tx.customerId));
        const activeCustomers = activeCustomersSet.size;

        const totalRevenue = filteredTransactions
            .filter(t => t.type !== 'PAYMENT')
            .reduce((sum, t) => sum + Number(t.amountOwed), 0);

        const totalCredit = filteredTransactions
            .filter(t => t.type === 'PAYMENT')
            .reduce((sum, t) => sum + Number(t.amountOwed), 0);

        return { totalSales, productsSold, activeProducts, activeCustomers, totalRevenue, totalDebit: totalRevenue, totalCredit };
    }, [filteredTransactions]);

    // 2. Get Recent Sales (Filtered)
    const recentSales = filteredTransactions
        .filter(t => t.type !== 'PAYMENT')
        .sort((a, b) => new Date(b.date) - new Date(a.date)) // Ensure sorted by date
        .slice(0, 5);

    // 3. Weekly Chart Data (Last 7 Days)
    const weeklyChartData = useMemo(() => {
        const days = [];
        const today = new Date();
        today.setHours(23, 59, 59, 999); // Ensure we cover the full current day

        // Generate last 7 days buckets
        for (let i = 6; i >= 0; i--) {
            const endOfDay = new Date(today);
            endOfDay.setDate(today.getDate() - i);
            endOfDay.setHours(23, 59, 59, 999);

            const startOfDay = new Date(endOfDay);
            startOfDay.setHours(0, 0, 0, 0);

            const dayStr = startOfDay.toLocaleDateString('en-US', { weekday: 'short' });

            // Filter transactions for this specific day range
            const dayRevenue = transactions.reduce((sum, t) => {
                if (t.type === 'PAYMENT') return sum;

                try {
                    const tDate = new Date(t.date);
                    // Check if transaction date falls within this day's range (inclusive)
                    if (tDate >= startOfDay && tDate <= endOfDay) {
                        return sum + (Number(t.amountOwed) || 0);
                    }
                } catch (e) {
                    console.error("Date error", e);
                }
                return sum;
            }, 0);

            days.push({
                day: dayStr,
                date: startOfDay.toLocaleDateString(), // For debug/tooltip
                revenue: dayRevenue
            });
        }

        const maxRevenue = Math.max(...days.map(d => d.revenue), 100);
        return days.map(d => ({
            ...d,
            height: (d.revenue / maxRevenue) * 100
        }));
    }, [transactions]);

    return (
        <div className="flex flex-col gap-8 fade-in p-2">
            {/* --- HERO SECTION (Simplified for Business) --- */}
            <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 border-b border-[var(--saas-border)] pb-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[var(--saas-text-primary)]">Overview</h1>
                    <p className="text-[var(--saas-text-secondary)] text-sm mt-1">Track your store performance and sales activity.</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Calendar size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--saas-text-secondary)]" />
                        <select
                            className="pl-8 pr-3 py-1.5 bg-white border border-[var(--saas-border)] rounded-md text-sm font-medium text-[var(--saas-text-primary)] outline-none focus:ring-2 focus:ring-[var(--saas-primary)]/20 focus:border-[var(--saas-primary)] cursor-pointer shadow-sm hover:bg-gray-50 transition-colors"
                            onChange={handlePresetChange}
                            defaultValue="month"
                        >
                            <option value="today">Today</option>
                            <option value="7days">Last 7 Days</option>
                            <option value="30days">Last 30 Days</option>
                            <option value="month">This Month</option>
                            <option value="all">All Time</option>
                        </select>
                    </div>
                    <button
                        onClick={() => onNavigate && onNavigate('sales')}
                        className="flex items-center gap-2 px-3 py-1.5 bg-[var(--saas-primary)] text-white text-sm font-medium rounded-md shadow-sm hover:brightness-110 transition-all">
                        <Plus size={16} />
                        <span>New Sale</span>
                    </button>
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                {/* Revenue Card */}
                <div className="card p-6 relative overflow-hidden group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-indigo-50 rounded-lg border border-indigo-100/50 text-indigo-600 group-hover:scale-110 transition-transform duration-300">
                            <DollarSign size={20} />
                        </div>
                        <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 bg-emerald-50 text-[var(--saas-success)] rounded-full border border-emerald-100">
                            <TrendingUp size={10} /> +12.5%
                        </span>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[var(--saas-text-secondary)] text-xs font-semibold uppercase tracking-wider">Total Revenue</div>
                        <div className="text-2xl font-bold text-[var(--saas-text-primary)] tracking-tight">Rs {metrics.totalRevenue.toLocaleString()}</div>
                    </div>
                </div>

                {/* Total Debit Card (New) */}
                <div className="card p-6 relative overflow-hidden group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-cyan-50 rounded-lg border border-cyan-100/50 text-cyan-600 group-hover:scale-110 transition-transform duration-300">
                            <ArrowUpRight size={20} />
                        </div>
                        <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 bg-gray-100 text-[var(--saas-text-secondary)] rounded-full border border-gray-200">
                            Total Given
                        </span>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[var(--saas-text-secondary)] text-xs font-semibold uppercase tracking-wider">Total Debit</div>
                        <div className="text-2xl font-bold text-[var(--saas-text-primary)] tracking-tight">Rs {metrics.totalDebit.toLocaleString()}</div>
                    </div>
                </div>

                {/* Total Credit Card (New) */}
                <div className="card p-6 relative overflow-hidden group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-emerald-50 rounded-lg border border-emerald-100/50 text-emerald-600 group-hover:scale-110 transition-transform duration-300">
                            <DollarSign size={20} />
                        </div>
                        <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 bg-emerald-50 text-[var(--saas-success)] rounded-full border border-emerald-100">
                            Received
                        </span>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[var(--saas-text-secondary)] text-xs font-semibold uppercase tracking-wider">Total Credit</div>
                        <div className="text-2xl font-bold text-[var(--saas-text-primary)] tracking-tight">Rs {metrics.totalCredit.toLocaleString()}</div>
                    </div>
                </div>

                {/* Sales Card */}
                <div className="card p-6 relative overflow-hidden group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-blue-50 rounded-lg border border-blue-100/50 text-blue-600 group-hover:scale-110 transition-transform duration-300">
                            <ShoppingBag size={20} />
                        </div>
                        <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 bg-emerald-50 text-[var(--saas-success)] rounded-full border border-emerald-100">
                            <TrendingUp size={10} /> +8.2%
                        </span>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[var(--saas-text-secondary)] text-xs font-semibold uppercase tracking-wider">Total Sales</div>
                        <div className="text-2xl font-bold text-[var(--saas-text-primary)] tracking-tight">{metrics.totalSales}</div>
                    </div>
                </div>

                {/* Products Card */}
                <div className="card p-6 relative overflow-hidden group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-amber-50 rounded-lg border border-amber-100/50 text-amber-600 group-hover:scale-110 transition-transform duration-300">
                            <Package size={20} />
                        </div>
                        <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 bg-gray-100 text-[var(--saas-text-secondary)] rounded-full border border-gray-200">
                            Sold
                        </span>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[var(--saas-text-secondary)] text-xs font-semibold uppercase tracking-wider">Active Products</div>
                        <div className="text-2xl font-bold text-[var(--saas-text-primary)] tracking-tight">{metrics.activeProducts}</div>
                    </div>
                </div>

                {/* Customers Card */}
                <div className="card p-6 relative overflow-hidden group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-rose-50 rounded-lg border border-rose-100/50 text-rose-600 group-hover:scale-110 transition-transform duration-300">
                            <Users size={20} />
                        </div>
                        <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 bg-gray-100 text-[var(--saas-text-secondary)] rounded-full border border-gray-200">
                            <ArrowUpRight size={10} /> Active
                        </span>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[var(--saas-text-secondary)] text-xs font-semibold uppercase tracking-wider">Active Customers</div>
                        <div className="text-2xl font-bold text-[var(--saas-text-primary)] tracking-tight">{metrics.activeCustomers}</div>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Recent Activity Table */}
                <div className="lg:col-span-2 flex flex-col gap-5">
                    <div className="flex justify-between items-center px-1">
                        <div className="flex items-center gap-2">
                            <h3 className="font-bold text-[var(--saas-text-primary)] text-base">Recent Transactions</h3>
                            <span className="px-2 py-0.5 rounded-full bg-gray-100 text-[var(--saas-text-secondary)] text-xs font-medium border border-[var(--saas-border)]">{recentSales.length}</span>
                        </div>
                        <button className="text-sm font-medium text-[var(--saas-primary)] hover:brightness-110 hover:underline">View All</button>
                    </div>

                    <div className="card overflow-hidden">
                        <table className="modern-table">
                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Status</th>
                                    <th className="text-right !text-right">Debit</th>
                                    <th className="text-right !text-right">Credit</th>
                                    <th className="text-right !text-right">Balance</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentSales.map((tx) => {
                                    const customer = customers.find(c => c.id === tx.customerId);
                                    // Soft avatar colors
                                    const avatarColors = ['bg-blue-50 text-blue-700', 'bg-emerald-50 text-emerald-700', 'bg-amber-50 text-amber-700', 'bg-indigo-50 text-indigo-700', 'bg-rose-50 text-rose-700'];
                                    const colorClass = customer ? avatarColors[customer.name.length % avatarColors.length] : 'bg-gray-100 text-gray-600';

                                    const isPayment = tx.type === 'PAYMENT';
                                    const debitAmount = !isPayment ? Number(tx.amountOwed).toLocaleString() : '-';
                                    const creditAmount = isPayment ? Number(tx.amountOwed).toLocaleString() : '-';

                                    return (
                                        <tr key={tx.id} className="group">
                                            <td>
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${colorClass} shadow-sm border border-white`}>
                                                        {customer ? customer.name.substring(0, 2).toUpperCase() : 'UN'}
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-[var(--saas-text-primary)] text-sm">{customer ? customer.name : 'Unknown User'}</div>
                                                        <div className="text-xs text-[var(--saas-text-secondary)] font-mono">#{tx.id.toString().substring(0, 8)}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border shadow-sm ${isPayment ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-blue-50 border-blue-100 text-blue-700'}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${isPayment ? 'bg-emerald-500' : 'bg-blue-500'}`}></span>
                                                    {isPayment ? 'Received' : 'Sale'}
                                                </span>
                                            </td>
                                            <td className="text-right">
                                                <div className={`font-bold text-sm ${!isPayment ? 'text-[var(--saas-text-primary)]' : 'text-gray-400'}`}>
                                                    {!isPayment && 'Rs '}{debitAmount}
                                                </div>
                                                {!isPayment && <div className="text-[10px] text-[var(--saas-text-secondary)]">{tx.items ? tx.items.length : 0} items</div>}
                                            </td>
                                            <td className="text-right">
                                                <div className={`font-bold text-sm ${isPayment ? 'text-[var(--saas-success)]' : 'text-gray-400'}`}>
                                                    {isPayment && 'Rs '}{creditAmount}
                                                </div>
                                            </td>
                                            <td className="text-right">
                                                <div className="font-bold text-[var(--saas-text-primary)] text-sm">
                                                    Rs {customer ? Number(customer.totalDebt).toLocaleString() : '0'}
                                                </div>
                                            </td>
                                            <td className="text-right">
                                                <button className="p-1.5 rounded-md hover:bg-gray-100 hover:text-[var(--saas-text-primary)] border border-transparent text-[var(--saas-text-secondary)] transition-all">
                                                    <MoreVertical size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {recentSales.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="text-center py-12 text-[var(--saas-text-secondary)]">
                                            <div className="flex flex-col items-center gap-2">
                                                <div className="p-3 bg-gray-50 rounded-full">
                                                    <ShoppingBag size={24} className="text-gray-300" />
                                                </div>
                                                <span className="text-sm">No recent transactions found.</span>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Sidebar Widgets - Weekly Chart & Actions */}
                <div className="flex flex-col gap-6">
                    {/* Weekly Chart */}
                    <div className="card p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h4 className="font-bold text-[var(--saas-text-primary)] text-sm">Weekly Performance</h4>
                            <BarChart3 size={16} className="text-[var(--saas-text-secondary)]" />
                        </div>

                        {/* CHART BARS */}
                        <div className="h-40 flex items-end justify-between gap-3 px-2">
                            {weeklyChartData.map((d, i) => {
                                // Distinct colors for each day
                                const colors = ['#8b5cf6', '#ec4899', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6'];
                                const barColor = colors[i % colors.length];

                                return (
                                    <div key={i} className="flex-1 flex flex-col justify-end group relative h-full">
                                        {/* Label on top of bar */}
                                        <div className={`text-[10px] font-bold text-gray-500 text-center mb-1 transition-opacity ${d.revenue > 0 ? 'opacity-100' : 'opacity-0'}`}>
                                            {(d.revenue / 1000).toFixed(1)}k
                                        </div>

                                        {/* Bar */}
                                        <div
                                            className="w-full rounded-t-md shadow-sm transition-all duration-300 mx-auto"
                                            style={{
                                                height: d.revenue > 0 ? `${Math.max(4, d.height)}%` : '4px',
                                                backgroundColor: d.revenue > 0 ? barColor : '#f3f4f6',
                                                width: '80%'
                                            }}
                                        ></div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* CHART LABELS */}
                        <div className="flex justify-between text-[11px] text-[var(--saas-text-secondary)] font-medium mt-4 px-2">
                            {weeklyChartData.map((d, i) => (
                                <span key={i} className="flex-1 text-center">{d.day}</span>
                            ))}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="card p-6">
                        <h4 className="font-bold text-[var(--saas-text-primary)] mb-4 text-sm">Quick Actions</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={() => onNavigate && onNavigate('sales')}
                                className="flex flex-col items-center justify-center gap-3 p-4 bg-gray-50 border border-[var(--saas-border)] rounded-xl hover:bg-white hover:border-[var(--saas-primary)]/30 hover:shadow-md hover:text-[var(--saas-primary)] hover:-translate-y-0.5 transition-all duration-300 text-[var(--saas-text-secondary)] group">
                                <div className="p-2 bg-white rounded-lg shadow-sm group-hover:text-[var(--saas-primary)] text-gray-400 transition-colors">
                                    <ShoppingBag size={20} />
                                </div>
                                <span className="text-xs font-semibold">New Sale</span>
                            </button>
                            <button
                                onClick={() => onNavigate && onNavigate('products')}
                                className="flex flex-col items-center justify-center gap-3 p-4 bg-gray-50 border border-[var(--saas-border)] rounded-xl hover:bg-white hover:border-[var(--saas-primary)]/30 hover:shadow-md hover:text-[var(--saas-primary)] hover:-translate-y-0.5 transition-all duration-300 text-[var(--saas-text-secondary)] group">
                                <div className="p-2 bg-white rounded-lg shadow-sm group-hover:text-[var(--saas-primary)] text-gray-400 transition-colors">
                                    <Package size={20} />
                                </div>
                                <span className="text-xs font-semibold">Add Product</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div >
    );
}
