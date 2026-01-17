import React, { useState, useEffect } from 'react';
import { User, Store, Phone, MapPin, Save, X, DollarSign } from 'lucide-react';
import { DataManager } from '../../utils/DataManager';

export default function CustomerForm({ initialData = null, onSave, onCancel }) {
    const [formData, setFormData] = useState({
        name: initialData?.name || '',
        shopName: initialData?.shopName || '',
        phone: initialData?.phone || '',
        address: initialData?.address || '',
        creditLimit: initialData?.creditLimit || 50000,
        block: initialData?.block || '', // Default to empty, will set to first block
        id: initialData?.id || null
    });

    const [errors, setErrors] = useState({});
    const [availableBlocks, setAvailableBlocks] = useState([]);

    useEffect(() => {
        try {
            const loadedBlocks = DataManager.getBlocks();
            const blocks = Array.isArray(loadedBlocks) ? loadedBlocks : [];
            setAvailableBlocks(blocks);

            // If block is not set or not in list, default to first available
            if (!formData.block && blocks.length > 0) {
                const first = blocks[0];
                const safeValue = typeof first === 'object' ? JSON.stringify(first) : String(first);
                setFormData(prev => ({ ...prev, block: safeValue }));
            }
        } catch (error) {
            console.error("Failed to load blocks:", error);
            setAvailableBlocks([]);
        }
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = "Name is required";
        if (!formData.shopName.trim()) newErrors.shopName = "Shop Name is required";
        if (!formData.phone.trim()) newErrors.phone = "Phone is required";
        return newErrors;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        DataManager.saveCustomer({
            ...initialData,
            ...formData
        });

        onSave();
    };

    return (
        <div className="fade-in max-w-2xl mx-auto mt-8">
            <div className="bg-white rounded-2xl shadow-xl border border-zinc-200/60 overflow-hidden">
                {/* Header */}
                <div className="bg-zinc-50/50 px-8 py-6 border-b border-zinc-100 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-zinc-900">
                            {initialData ? 'Edit Customer Details' : 'Add New Customer'}
                        </h2>
                        <p className="text-sm text-zinc-500 mt-1">
                            {initialData ? 'Update the customer information below.' : 'Enter the details to register a new customer.'}
                        </p>
                    </div>
                    <button
                        onClick={onCancel}
                        className="p-2 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 rounded-full transition-all"
                        title="Close"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form Body */}
                <div className="p-8">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        {/* Name & Shop Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">Person Name</label>
                                <div className="relative group">
                                    <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center transition-colors group-focus-within:bg-violet-600 group-focus-within:text-white">
                                        <User size={16} />
                                    </div>
                                    <input
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className={`w-full pl-14 pr-4 py-3 bg-zinc-50 border ${errors.name ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-zinc-200 focus:border-violet-500 focus:ring-violet-200'} rounded-xl focus:bg-white outline-none focus:ring-4 transition-all duration-200 font-medium text-zinc-900 placeholder:text-zinc-400`}
                                        placeholder="e.g. Ali Khan"
                                    />
                                </div>
                                {errors.name && <span className="text-xs text-red-500 mt-1.5 font-medium ml-1 block">{errors.name}</span>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">Shop Name</label>
                                <div className="relative group">
                                    <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center transition-colors group-focus-within:bg-blue-600 group-focus-within:text-white">
                                        <Store size={16} />
                                    </div>
                                    <input
                                        name="shopName"
                                        value={formData.shopName}
                                        onChange={handleChange}
                                        className={`w-full pl-14 pr-4 py-3 bg-zinc-50 border ${errors.shopName ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-zinc-200 focus:border-blue-500 focus:ring-blue-200'} rounded-xl focus:bg-white outline-none focus:ring-4 transition-all duration-200 font-medium text-zinc-900 placeholder:text-zinc-400`}
                                        placeholder="e.g. Bismillah Store"
                                    />
                                </div>
                                {errors.shopName && <span className="text-xs text-red-500 mt-1.5 font-medium ml-1 block">{errors.shopName}</span>}
                            </div>
                        </div>

                        {/* Contact & Grouping Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Phone */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">Phone Number</label>
                                <div className="relative group">
                                    <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center transition-colors group-focus-within:bg-emerald-600 group-focus-within:text-white">
                                        <Phone size={16} />
                                    </div>
                                    <input
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        className={`w-full pl-14 pr-4 py-3 bg-zinc-50 border ${errors.phone ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-zinc-200 focus:border-emerald-500 focus:ring-emerald-200'} rounded-xl focus:bg-white outline-none focus:ring-4 transition-all duration-200 font-medium text-zinc-900 placeholder:text-zinc-400`}
                                        placeholder="0300-1234567"
                                    />
                                </div>
                                {errors.phone && <span className="text-xs text-red-500 mt-1.5 font-medium ml-1 block">{errors.phone}</span>}
                            </div>

                            {/* Block */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">Block / Group</label>
                                <div className="relative group">
                                    <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center transition-colors group-focus-within:bg-indigo-600 group-focus-within:text-white">
                                        {/* Fallback icon safely */}
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" /></svg>
                                    </div>
                                    <select
                                        name="block"
                                        value={typeof formData.block === 'object' ? '' : formData.block}
                                        onChange={handleChange}
                                        className="w-full pl-14 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:bg-white outline-none focus:ring-4 focus:ring-indigo-200 focus:border-indigo-500 transition-all duration-200 font-medium text-zinc-900 appearance-none cursor-pointer"
                                    >
                                        <option value="">Select Block</option>
                                        {Array.isArray(availableBlocks) && availableBlocks.map((block, index) => {
                                            const label = typeof block === 'object' ? JSON.stringify(block) : String(block);
                                            return <option key={index} value={label}>{label}</option>;
                                        })}
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                                    </div>
                                </div>
                            </div>

                            {/* Address */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">Address / Area</label>
                                <div className="relative group">
                                    <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center transition-colors group-focus-within:bg-amber-600 group-focus-within:text-white">
                                        <MapPin size={16} />
                                    </div>
                                    <input
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        className="w-full pl-14 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:bg-white outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500 transition-all duration-200 font-medium text-zinc-900 placeholder:text-zinc-400"
                                        placeholder="e.g. Main Market, Lahore"
                                    />
                                </div>
                            </div>

                            {/* Credit Limit */}
                            <div className="md:col-span-2">
                                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">Credit Limit (Rs)</label>
                                <div className="relative group">
                                    <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center transition-colors group-focus-within:bg-red-600 group-focus-within:text-white">
                                        <DollarSign size={16} />
                                    </div>
                                    <input
                                        name="creditLimit"
                                        type="number"
                                        value={formData.creditLimit}
                                        onChange={handleChange}
                                        className="w-full pl-14 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:bg-white outline-none focus:ring-4 focus:ring-red-200 focus:border-red-500 transition-all duration-200 font-medium text-zinc-900 placeholder:text-zinc-400"
                                        placeholder="50000"
                                    />
                                </div>
                                <p className="text-xs text-zinc-400 mt-1 ml-1">System will warn via WhatsApp if this limit is exceeded.</p>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-4 mt-8 pt-6 border-t border-zinc-100">
                            <button
                                type="button"
                                onClick={onCancel}
                                className="px-6 py-2.5 rounded-xl text-zinc-600 font-medium hover:bg-zinc-100 border border-transparent hover:border-zinc-200 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-8 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center gap-2"
                            >
                                <Save size={18} />
                                {initialData ? 'Update Customer' : 'Save Customer'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
