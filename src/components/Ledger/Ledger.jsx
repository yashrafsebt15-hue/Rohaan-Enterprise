import React, { useState, useMemo } from 'react';
import { Search, Calendar, User, FileText, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { DataManager } from '../../utils/DataManager';

export default function Ledger({ transactions, customers }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDate, setFilterDate] = useState('');
    const [viewMode, setViewMode] = useState('summary'); // 'summary' or 'detailed'

    // Combine Transaction + Customer Data (Detailed)
    const ledgerData = useMemo(() => {
        return transactions.map(tx => {
            const customer = customers.find(c => c.id === tx.customerId);
            return {
                ...tx,
                customerName: customer ? customer.name : 'Unknown Customer',
                shopName: customer ? customer.shopName : '',
            };
        }).sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [transactions, customers]);

    // Aggregate Data for Summary View
    const summaryData = useMemo(() => {
        const summary = {};

        ledgerData.forEach(tx => {
            if (!summary[tx.customerId]) {
                summary[tx.customerId] = {
                    customerId: tx.customerId,
                    customerName: tx.customerName,
                    shopName: tx.shopName,
                    totalSales: 0,
                    totalReceived: 0,
                    netBalance: 0
                };
            }

            const amount = Number(tx.amountOwed);
            if (tx.type === 'PAYMENT') {
                summary[tx.customerId].totalReceived += amount;
                summary[tx.customerId].netBalance -= amount; // Payments reduce balance
            } else {
                summary[tx.customerId].totalSales += amount;
                summary[tx.customerId].netBalance += amount; // Sales increase balance (debt)
            }
        });

        return Object.values(summary);
    }, [ledgerData]);


    const filteredDetailedData = ledgerData.filter(item => {
        const matchesSearch =
            item.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.shopName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDate = filterDate ? item.date.startsWith(filterDate) : true;
        return matchesSearch && matchesDate;
    });

    const filteredSummaryData = summaryData.filter(item => {
        return item.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.shopName.toLowerCase().includes(searchTerm.toLowerCase());
    });

    return (
        <div className="flex flex-col gap-6 animate-fade-in font-sans">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-[var(--saas-text-primary)]">General Ledger</h1>
                    <p className="text-[var(--saas-text-secondary)] text-sm mt-1">Global financial overview and history.</p>
                </div>

                <div className="flex items-center bg-white p-1 rounded-lg border border-[var(--saas-border)] shadow-sm">
                    <button
                        onClick={() => setViewMode('summary')}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'summary' ? 'bg-[var(--saas-primary)] text-white shadow-sm' : 'text-[var(--saas-text-secondary)] hover:text-[var(--saas-text-primary)]'}`}
                    >
                        Summary
                    </button>
                    <button
                        onClick={() => setViewMode('detailed')}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'detailed' ? 'bg-[var(--saas-primary)] text-white shadow-sm' : 'text-[var(--saas-text-secondary)] hover:text-[var(--saas-text-primary)]'}`}
                    >
                        Detailed History
                    </button>
                </div>
            </div>

            <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto self-end">
                <div className="relative flex-1 md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--saas-text-secondary)]" size={16} />
                    <input
                        className="pl-9 pr-4 py-2 w-full bg-white border border-[var(--saas-border)] rounded-lg text-sm text-[var(--saas-text-primary)] focus:ring-1 focus:ring-[var(--saas-primary)] outline-none placeholder:text-[var(--saas-text-secondary)]"
                        placeholder="Search customer..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                {viewMode === 'detailed' && (
                    <input
                        type="date"
                        className="pl-3 pr-4 py-2 bg-white border border-[var(--saas-border)] rounded-lg text-sm text-[var(--saas-text-primary)] focus:ring-1 focus:ring-[var(--saas-primary)] outline-none"
                        value={filterDate}
                        onChange={e => setFilterDate(e.target.value)}
                    />
                )}
            </div>

            {/* Premium Table Card */}
            <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                    {viewMode === 'summary' ? (
                        <table className="modern-table">
                            <thead>
                                <tr>
                                    <th className="pl-6">Customer</th>
                                    <th className="!text-right">Total Sales</th>
                                    <th className="!text-right">Received</th>
                                    <th className="!text-right pr-6">Net Balance</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredSummaryData.length === 0 ? (
                                    <tr><td colSpan="4" className="text-center py-12 text-[var(--saas-text-secondary)] italic">No records found matching your search.</td></tr>
                                ) : (
                                    filteredSummaryData.map(item => (
                                        <tr key={item.customerId} className="group">
                                            <td className="pl-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center font-semibold text-xs text-gray-600">
                                                        {item.customerName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-[var(--saas-text-primary)] text-sm">{item.customerName}</div>
                                                        <div className="text-xs text-[var(--saas-text-secondary)] mt-0.5">{item.shopName}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="text-right font-medium text-[var(--saas-text-secondary)] text-sm">
                                                Rs {item.totalSales.toLocaleString()}
                                            </td>
                                            <td className="text-right font-medium text-[var(--saas-success)] text-sm">
                                                Rs {item.totalReceived.toLocaleString()}
                                            </td>
                                            <td className="text-right pr-6">
                                                <div className={`font-bold text-sm tracking-tight ${item.netBalance > 0 ? 'text-[var(--saas-text-primary)]' : 'text-[var(--saas-success)]'}`}>
                                                    Rs {item.netBalance.toLocaleString()}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    ) : (
                        <table className="modern-table">
                            <thead>
                                <tr>
                                    <th className="pl-6">Date</th>
                                    <th className="px-6">Customer</th>
                                    <th className="px-6">Details</th>
                                    <th className="!text-right px-6">Type</th>
                                    <th className="!text-right pr-6">Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredDetailedData.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="text-center py-12 text-[var(--saas-text-secondary)] italic">
                                            No transactions found matching your criteria.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredDetailedData.map(tx => (
                                        <tr key={tx.id} className="group">
                                            <td className="pl-6 py-5 align-top">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-medium text-[var(--saas-text-primary)]">
                                                        {new Date(tx.date).toLocaleDateString()}
                                                    </span>
                                                    <span className="text-xs text-[var(--saas-text-secondary)] font-mono mt-0.5">
                                                        {new Date(tx.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 align-top">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px] text-gray-500 font-bold border border-gray-200">
                                                        {tx.customerName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                                                    </div>
                                                    <div className="font-medium text-[var(--saas-text-primary)] text-sm">{tx.customerName}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 align-top">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {(tx.items || []).map((item, idx) => (
                                                        <span key={idx} className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded border border-gray-200">
                                                            {item.quantity}x {item.product}
                                                        </span>
                                                    ))}
                                                    {(tx.items || []).length === 0 && <span className="text-xs text-[var(--saas-text-secondary)] italic">Balance adjustment</span>}
                                                </div>
                                            </td>
                                            <td className="text-right px-6 py-5 align-top">
                                                {tx.type === 'PAYMENT' ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-[var(--saas-success)] border border-emerald-100">
                                                        <ArrowDownLeft size={10} strokeWidth={2} /> Received
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                                                        <ArrowUpRight size={10} strokeWidth={2} /> Sale
                                                    </span>
                                                )}
                                            </td>
                                            <td className="text-right pr-6 py-5 align-top">
                                                <span className={`text-sm font-bold tracking-tight ${tx.type === 'PAYMENT' ? 'text-[var(--saas-success)]' : 'text-[var(--saas-text-primary)]'}`}>
                                                    Rs {Number(tx.amountOwed).toLocaleString()}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
