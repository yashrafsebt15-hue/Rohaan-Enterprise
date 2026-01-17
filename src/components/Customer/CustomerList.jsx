import React, { useState } from 'react';
import { Search, Plus, ArrowUpRight, LayoutGrid } from 'lucide-react';
import { DataManager } from '../../utils/DataManager';

export default function CustomerList({ customers, transactions, onSelectCustomer, onAddCustomer }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('oldest');
    const [filterBlock, setFilterBlock] = useState('all');
    const [availableBlocks, setAvailableBlocks] = useState([]);

    // Load blocks from DataManager
    React.useEffect(() => {
        setAvailableBlocks(DataManager.getBlocks());
    }, []);

    const filteredCustomers = customers
        .filter(c => {
            const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.shopName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.phone.includes(searchTerm);

            const matchesBlock = filterBlock === 'all' || (c.block || 'A') === filterBlock;

            return matchesSearch && matchesBlock;
        })
        .sort((a, b) => {
            if (sortBy === 'debt-high') return b.totalDebt - a.totalDebt;
            const dateA = a.lastTransactionDate ? new Date(a.lastTransactionDate) : new Date(8640000000000000);
            const dateB = b.lastTransactionDate ? new Date(b.lastTransactionDate) : new Date(8640000000000000);
            if (sortBy === 'oldest') return dateA - dateB;
            if (sortBy === 'newest') return dateB - dateA;
            return 0;
        });

    return (
        <div className="flex flex-col gap-6 fade-in">
            <div className="flex flex-col md:flex-row justify-between gap-4 items-center bg-white/50 p-1 rounded-2xl md:bg-transparent md:p-0">
                {/* Search */}
                <div className="relative w-full md:w-96 group">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-violet-500 transition-colors">
                        <Search size={18} />
                    </div>
                    <input
                        className="w-full pl-11 pr-4 py-3 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-violet-100 focus:border-violet-500 transition-all shadow-sm hover:border-zinc-300 placeholder:text-zinc-400 text-zinc-700"
                        placeholder="Search customers..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>

                {/* Filters/Actions */}
                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative flex-1 md:flex-none">
                        <select
                            className="w-full md:w-auto pl-9 pr-10 py-3 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 transition-all shadow-sm hover:border-zinc-300 text-zinc-700 appearance-none cursor-pointer font-medium"
                            value={filterBlock}
                            onChange={e => setFilterBlock(e.target.value)}
                        >
                            <option value="all">All Blocks</option>
                            {availableBlocks.map((block, index) => (
                                <option key={index} value={block}>{block}</option>
                            ))}
                        </select>
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none">
                            <LayoutGrid size={16} />
                        </div>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                        </div>
                    </div>

                    <div className="relative flex-1 md:flex-none">
                        <select
                            className="w-full md:w-auto pl-4 pr-10 py-3 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-violet-100 focus:border-violet-500 transition-all shadow-sm hover:border-zinc-300 text-zinc-700 appearance-none cursor-pointer font-medium"
                            value={sortBy}
                            onChange={e => setSortBy(e.target.value)}
                        >
                            <option value="oldest">Oldest Due First</option>
                            <option value="newest">Recent Activity</option>
                            <option value="debt-high">Highest Debt</option>
                            <option value="all-clear">All Clear</option>
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                        </div>
                    </div>

                    <button
                        onClick={onAddCustomer}
                        className="flex-1 md:flex-none px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold shadow-lg shadow-violet-500/20 hover:shadow-violet-500/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                        <Plus size={18} />
                        <span>Add Customer</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredCustomers.length === 0 && (
                    <div className="col-span-full flex flex-col items-center justify-center py-16 text-zinc-400 border-2 border-dashed border-zinc-200 rounded-2xl bg-zinc-50/50">
                        <div className="w-16 h-16 rounded-full bg-zinc-100 flex items-center justify-center mb-4">
                            <Search size={24} className="opacity-50" />
                        </div>
                        <p className="font-semibold text-zinc-600 text-lg">No customers found</p>
                        <p className="text-zinc-400 text-sm mt-1">Try adjusting your search or filters</p>
                        <button onClick={onAddCustomer} className="mt-6 px-6 py-2 bg-white border border-zinc-200 shadow-sm rounded-lg text-sm font-medium hover:bg-zinc-50 transition-colors text-zinc-700">
                            Create New Customer
                        </button>
                    </div>
                )}

                {filteredCustomers.map(customer => {
                    // Calculate Paid Amount
                    const totalPaid = transactions
                        ? transactions
                            .filter(t => t.customerId === customer.id && t.type === 'PAYMENT')
                            .reduce((sum, t) => sum + Number(t.amountOwed), 0)
                        : 0;

                    return (
                        <div
                            key={customer.id}
                            onClick={() => onSelectCustomer(customer)}
                            className="group relative bg-white rounded-2xl p-5 border border-zinc-100 shadow-sm hover:shadow-xl hover:shadow-zinc-200/50 hover:border-violet-200/50 transition-all duration-300 cursor-pointer overflow-hidden"
                        >
                            {/* Hover Gradient line at top */}
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                            <div className="flex justify-between items-start mb-6">
                                <div className="flex items-start gap-4 flex-1 overflow-hidden">
                                    <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-zinc-50 text-zinc-500 font-bold border border-zinc-100 group-hover:bg-violet-50 group-hover:text-violet-600 group-hover:border-violet-100 transition-all flex items-center justify-center text-xl shadow-sm">
                                        {customer.name.substring(0, 2).toUpperCase()}
                                    </div>
                                    <div className="min-w-0 flex-1 pt-0.5">
                                        <h3 className="font-bold text-zinc-900 text-lg leading-tight group-hover:text-violet-700 transition-colors truncate">
                                            {customer.name}
                                        </h3>
                                        <p className="text-sm text-zinc-500 truncate font-medium mt-0.5">
                                            {customer.shopName}
                                        </p>

                                        {(customer.block && customer.block.length > 0) && (
                                            <div className="flex flex-wrap gap-2 mt-2.5">
                                                <div className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-100/50">
                                                    {customer.block}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-zinc-50 flex items-center justify-center text-zinc-300 group-hover:bg-violet-600 group-hover:text-white transition-all duration-300 transform group-hover:-rotate-45 group-hover:scale-110 shadow-sm">
                                    <ArrowUpRight size={16} strokeWidth={2.5} />
                                </div>
                            </div>

                            <div className="space-y-3 pt-4 border-t border-dashed border-zinc-100">
                                <div className="flex justify-between items-end">
                                    <div>
                                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1 block">Outstanding</span>
                                        {customer.totalDebt > 0 ? (
                                            <div className="text-2xl font-bold font-mono tracking-tight text-zinc-900 group-hover:text-violet-900 transition-colors">
                                                <span className="text-base text-zinc-400 font-normal mr-0.5">Rs</span>
                                                {customer.totalDebt.toLocaleString()}
                                            </div>
                                        ) : (
                                            <div className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg text-sm font-bold border border-emerald-100 inline-flex items-center gap-1.5">
                                                <span>All Clear</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-right">
                                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1 block">Total Paid</span>
                                        <div className="text-xl font-bold font-mono tracking-tight text-zinc-400 group-hover:text-emerald-600 transition-colors">
                                            <span className="text-xs text-zinc-300 group-hover:text-emerald-400/70 font-normal mr-0.5">Rs</span>
                                            {totalPaid.toLocaleString()}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-3 text-xs font-medium text-zinc-400 group-hover:text-zinc-500 transition-colors">
                                    <div className="flex items-center gap-1.5 bg-zinc-50 px-2.5 py-1 rounded-md">
                                        <span>📞 {customer.phone || 'N/A'}</span>
                                    </div>
                                    <span>Last: {customer.lastTransactionDate ? new Date(customer.lastTransactionDate).toLocaleDateString() : 'Never'}</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
