import React, { useState } from 'react';
import { X, Save, DollarSign } from 'lucide-react';

export default function PaymentModal({ isOpen, onClose, onSave }) {
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    if (!isOpen) return null;

    const handleSubmit = () => {
        if (!amount || Number(amount) <= 0) {
            alert("Please enter a valid amount");
            return;
        }
        onSave(Number(amount), date);
        setAmount('');
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-zinc-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-sm rounded-xl shadow-2xl border border-zinc-200 overflow-hidden animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>

                {/* Header */}
                <div className="px-6 py-5 border-b border-zinc-100 flex justify-between items-start bg-zinc-50/50">
                    <div className="flex gap-4">
                        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100 mb-auto">
                            <DollarSign size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
                                Receive Payment
                            </h2>
                            <p className="text-sm text-zinc-500 mt-1">
                                Record a payment from this customer.
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 p-2 rounded-lg transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 flex flex-col gap-6">
                    <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Amount Received</label>
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-600 font-bold text-xl pointer-events-none">
                                Rs
                            </div>
                            <input
                                type="number"
                                className="input-field pl-12 h-14 text-2xl font-bold text-emerald-700 placeholder:text-emerald-200/50"
                                placeholder="0"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                autoFocus
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Payment Date</label>
                        <input
                            type="date"
                            className="input-field"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                        />
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-100 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        className="btn bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/20 px-6"
                    >
                        Confirm Payment
                    </button>
                </div>
            </div>
        </div>
    );
}
