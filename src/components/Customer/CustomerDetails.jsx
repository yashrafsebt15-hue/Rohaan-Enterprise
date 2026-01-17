import React, { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Phone, MapPin, Edit, DollarSign, Building2, Calendar, ShoppingBag, ChevronDown, ChevronRight, Search, MessageCircle, Loader2 } from 'lucide-react';
import { DataManager } from '../../utils/DataManager';
import { WhatsAppService } from '../../services/WhatsAppService';
import PaymentModal from '../Payment/PaymentModal';

export default function CustomerDetails({ customer, onBack, onAddTransaction, onEditCustomer }) {
    const [transactions, setTransactions] = useState([]);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [expandedTxId, setExpandedTxId] = useState(null);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        if (customer) {
            refreshTransactions();
        }
    }, [customer]);

    const refreshTransactions = () => {
        const txs = DataManager.getTransactions(customer.id);
        setTransactions(txs.sort((a, b) => new Date(b.date) - new Date(a.date)));
    };

    const handlePayment = async (amount, date) => {
        DataManager.addTransaction({
            customerId: customer.id,
            amountOwed: amount,
            date: date,
            type: 'PAYMENT',
            items: []
        });

        const newDebt = customer.totalDebt - amount;
        onEditCustomer({ ...customer, totalDebt: newDebt });
        refreshTransactions();

        // Phase 2: Auto-send WhatsApp Confirmation
        if (customer.phone) {
            // We don't await this to keep UI snappy, but we trigger it
            WhatsAppService.sendPaymentReceived(
                customer.name,
                customer.phone,
                amount,
                newDebt
            );
        }
    };

    const handleSendReminder = async () => {
        if (!customer.phone) {
            alert('Customer has no phone number connected.');
            return;
        }
        if (customer.totalDebt <= 0) {
            alert('Customer has no outstanding debt.');
            return;
        }

        const confirmSend = window.confirm(`Send WhatsApp payment reminder to ${customer.name} for Rs ${customer.totalDebt.toLocaleString()}?`);
        if (!confirmSend) return;

        setSending(true);
        const result = await WhatsAppService.sendReminder(
            customer.name,
            customer.phone,
            customer.totalDebt,
            'Previous Balance'
        );
        setSending(false);

        if (result.success) {
            alert('WhatsApp reminder sent successfully!');
        } else {
            alert(`Failed to send reminder: ${result.error || 'Check server logs'}`);
        }
    };

    const handleSendInvoice = async (transaction) => {
        if (!customer.phone) {
            alert('Customer has no phone number connected.');
            return;
        }

        const confirmSend = window.confirm(`Send invoice for sale (Rs ${Number(transaction.amountOwed).toLocaleString()}) to ${customer.name}?`);
        if (!confirmSend) return;

        // In a real app, you might trigger PDF generation here or just send transaction details
        const result = await WhatsAppService.sendInvoice(
            customer.name,
            customer.phone,
            transaction
        );

        if (result.success) {
            alert('Invoice sent successfully via WhatsApp!');
        } else {
            alert(`Failed to send invoice: ${result.error || 'Check server logs'}`);
        }
    };

    const toggleExpand = (id) => {
        setExpandedTxId(expandedTxId === id ? null : id);
    };

    if (!customer) return null;

    const getInitials = (name) => name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);

    return (
        <div className="flex flex-col gap-8 animate-fade-in max-w-7xl mx-auto w-full pb-10">
            <PaymentModal
                isOpen={isPaymentModalOpen}
                onClose={() => setIsPaymentModalOpen(false)}
                onSave={handlePayment}
            />

            {/* Top Navigation */}
            <div className="flex items-center gap-2 text-sm text-zinc-500 mb-[-1rem]">
                <button onClick={onBack} className="hover:text-zinc-900 transition-colors">Customers</button>
                <ChevronRight size={14} />
                <span className="text-zinc-900 font-medium truncate">{customer.name}</span>
            </div>

            {/* Header Card */}
            <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-zinc-50 rounded-full mix-blend-multiply filter blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative z-10">
                    <div className="flex gap-5">
                        <div className="w-20 h-20 rounded-2xl bg-zinc-900 text-white flex items-center justify-center text-2xl font-bold shadow-lg shrink-0">
                            {getInitials(customer.name)}
                        </div>
                        <div className="space-y-1">
                            <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">{customer.name}</h1>
                            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-500">
                                {customer.shopName && (
                                    <div className="flex items-center gap-2">
                                        <Building2 size={16} className="text-indigo-500" />
                                        <span>{customer.shopName}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-2">
                                    <Phone size={16} className="text-indigo-500" />
                                    <span>{customer.phone || 'N/A'}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <MapPin size={16} className="text-indigo-500" />
                                    <span className="max-w-[300px] truncate">{customer.address || 'N/A'}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 w-full lg:w-auto">
                        <button
                            onClick={handleSendReminder}
                            disabled={sending}
                            className="btn bg-green-50 border border-green-200 text-green-700 hover:bg-green-100 px-4 py-2.5 h-auto flex-1 lg:flex-none justify-center disabled:opacity-50"
                            title="Send WhatsApp Reminder"
                        >
                            {sending ? <Loader2 size={16} className="animate-spin" /> : <MessageCircle size={16} />}
                            <span className="hidden sm:inline ml-2">WhatsApp</span>
                        </button>
                        <button
                            onClick={() => onEditCustomer(customer)}
                            className="btn bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-50 px-4 py-2.5 h-auto flex-1 lg:flex-none justify-center"
                        >
                            <Edit size={16} /> <span className="hidden sm:inline">Edit</span>
                        </button>
                        <button
                            onClick={() => setIsPaymentModalOpen(true)}
                            className="btn bg-white border border-zinc-200 text-zinc-900 hover:bg-zinc-50 hover:border-zinc-300 px-5 py-2.5 h-auto flex-1 lg:flex-none justify-center font-medium"
                        >
                            <DollarSign size={16} /> Receive Payment
                        </button>
                        <button
                            onClick={() => onAddTransaction(customer)}
                            className="btn bg-zinc-900 text-white hover:bg-zinc-800 px-5 py-2.5 h-auto flex-1 lg:flex-none justify-center shadow-lg shadow-zinc-200"
                        >
                            <Plus size={16} /> New Sale
                        </button>
                    </div>
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Outstanding Balance */}
                <div className="relative group overflow-hidden rounded-2xl bg-zinc-900 p-6 text-white shadow-xl shadow-zinc-200/50">
                    <div className="absolute top-0 right-0 p-8 opacity-10 transition-transform group-hover:scale-110 duration-500">
                        <DollarSign size={100} />
                    </div>
                    <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                        <div>
                            <p className="text-zinc-400 text-sm font-medium uppercase tracking-wider">Total Outstanding</p>
                            <h2 className="text-4xl font-bold font-mono mt-2 tracking-tight">
                                Rs {customer.totalDebt.toLocaleString()}
                            </h2>
                        </div>
                        <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500 w-[60%] animate-pulse"></div>
                        </div>
                    </div>
                </div>

                {/* Last Transaction */}
                <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                            <Calendar size={24} />
                        </div>
                        {transactions.length > 0 && (
                            <span className="text-xs font-medium px-2 py-1 bg-zinc-100 text-zinc-600 rounded-full border border-zinc-200">
                                {transactions[0].type === 'PAYMENT' ? 'Payment' : 'Sale'}
                            </span>
                        )}
                    </div>
                    <div>
                        <p className="text-zinc-500 text-sm font-medium">Last Activity</p>
                        <h3 className="text-2xl font-bold text-zinc-900 mt-1">
                            {transactions.length > 0 ? new Date(transactions[0].date).toLocaleDateString() : 'No activity'}
                        </h3>
                    </div>
                </div>

                {/* Total Orders */}
                <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                            <ShoppingBag size={24} />
                        </div>
                    </div>
                    <div>
                        <p className="text-zinc-500 text-sm font-medium">Total Orders</p>
                        <div className="flex items-baseline gap-2 mt-1">
                            <h3 className="text-2xl font-bold text-zinc-900">{transactions.length}</h3>
                            <span className="text-sm text-zinc-400">transactions found</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Transactions Table */}
            <div className="flex flex-col gap-4">
                <h3 className="text-lg font-bold text-zinc-900 px-1">Transaction History</h3>

                <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-sm">
                    {transactions.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                            <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mb-4">
                                <Search className="text-zinc-400" size={24} />
                            </div>
                            <h4 className="text-zinc-900 font-medium">No transactions found</h4>
                            <p className="text-zinc-500 text-sm mt-1 max-w-sm">
                                No sales or payments have been recorded for this customer yet.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-zinc-100 bg-zinc-50/50">
                                        <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider w-8"></th>
                                        <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Date</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Type</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Details</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider text-right">Amount</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100">
                                    {transactions.map((tx) => (
                                        <React.Fragment key={tx.id}>
                                            <tr
                                                className={`group transition-colors cursor-pointer ${expandedTxId === tx.id ? 'bg-zinc-50' : 'hover:bg-zinc-50'}`}
                                                onClick={() => tx.items?.length > 0 && toggleExpand(tx.id)}
                                            >
                                                <td className="px-6 py-4 text-zinc-400">
                                                    {tx.items?.length > 0 && (
                                                        <ChevronDown
                                                            size={16}
                                                            className={`transition-transform duration-200 ${expandedTxId === tx.id ? 'rotate-180' : ''}`}
                                                        />
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-zinc-600 whitespace-nowrap font-medium">
                                                    {new Date(tx.date).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${tx.type === 'PAYMENT'
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                        : 'bg-zinc-100 text-zinc-700 border-zinc-200'
                                                        }`}>
                                                        {tx.type === 'PAYMENT' ? <DollarSign size={12} /> : <ShoppingBag size={12} />}
                                                        {tx.type === 'PAYMENT' ? 'Payment' : 'Sale'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-zinc-500">
                                                    {tx.type === 'PAYMENT' ? (
                                                        <span className="text-zinc-400 italic">Payment Received</span>
                                                    ) : (
                                                        <span>{tx.items?.length || 0} items included</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right whitespace-nowrap">
                                                    <span className={`font-mono font-bold ${tx.type === 'PAYMENT' ? 'text-emerald-600' : 'text-zinc-900'
                                                        }`}>
                                                        {tx.type === 'PAYMENT' ? '-' : ''} Rs {Number(tx.amountOwed).toLocaleString()}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                                    {tx.type !== 'PAYMENT' && (
                                                        <button
                                                            onClick={() => handleSendInvoice(tx)}
                                                            className="p-1.5 text-zinc-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                                            title="Send Invoice on WhatsApp"
                                                        >
                                                            <MessageCircle size={16} />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                            {/* Expandable Row Details */}
                                            {expandedTxId === tx.id && tx.items?.length > 0 && (
                                                <tr className="bg-zinc-50/50">
                                                    <td colSpan="6" className="px-6 pb-6 pt-0">
                                                        <div className="bg-white border boundary-l-4 border-zinc-200 rounded-lg overflow-hidden shadow-sm ml-8 mt-2">
                                                            <table className="w-full text-xs">
                                                                <thead className="bg-zinc-100 border-b border-zinc-200">
                                                                    <tr>
                                                                        <th className="px-4 py-2 text-left font-medium text-zinc-900">Item</th>
                                                                        <th className="px-4 py-2 text-right font-medium text-zinc-900">Qty</th>
                                                                        <th className="px-4 py-2 text-right font-medium text-zinc-900">Price</th>
                                                                        <th className="px-4 py-2 text-right font-medium text-zinc-900">Total</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody className="divide-y divide-zinc-100">
                                                                    {tx.items.map((item, idx) => (
                                                                        <tr key={idx}>
                                                                            <td className="px-4 py-2 text-zinc-700">{item.product}</td>
                                                                            <td className="px-4 py-2 text-right text-zinc-500 font-mono">{item.quantity}</td>
                                                                            <td className="px-4 py-2 text-right text-zinc-500 font-mono">{item.price}</td>
                                                                            <td className="px-4 py-2 text-right text-zinc-900 font-medium font-mono">{item.total}</td>
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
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

