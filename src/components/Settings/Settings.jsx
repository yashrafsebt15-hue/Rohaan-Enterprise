import React, { useState, useEffect } from 'react';
import { Save, Bell, Clock, ToggleLeft, ToggleRight, MessageSquare, LayoutGrid, Plus, Trash2, Edit2, X, Check } from 'lucide-react';
import { DataManager } from '../../utils/DataManager';

export default function Settings() {
    const [enabled, setEnabled] = useState(true);
    const [reminderDays, setReminderDays] = useState('3, 7, 15');
    const [saved, setSaved] = useState(false);

    // Blocks State
    const [blocks, setBlocks] = useState([]);
    const [newBlockName, setNewBlockName] = useState('');
    const [editingBlockIndex, setEditingBlockIndex] = useState(null);
    const [editBlockName, setEditBlockName] = useState('');

    useEffect(() => {
        const config = JSON.parse(localStorage.getItem('WA_REMINDER_CONFIG') || '{"enabled": true, "days": [3, 7, 15]}');
        setEnabled(config.enabled);
        setReminderDays(config.days.join(', '));

        // Load Blocks
        setBlocks(DataManager.getBlocks());
    }, []);

    const handleSave = () => {
        const days = reminderDays.split(',').map(d => parseInt(d.trim())).filter(n => !isNaN(n));
        const config = { enabled, days };
        localStorage.setItem('WA_REMINDER_CONFIG', JSON.stringify(config));

        // Save Blocks
        DataManager.saveBlocks(blocks);

        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const addBlock = () => {
        if (!newBlockName.trim()) return;
        if (blocks.includes(newBlockName.trim())) return; // Prevent duplicates
        setBlocks([...blocks, newBlockName.trim()]);
        setNewBlockName('');
    };

    const removeBlock = (index) => {
        const newBlocks = blocks.filter((_, i) => i !== index);
        setBlocks(newBlocks);
    };

    const startEditing = (index) => {
        setEditingBlockIndex(index);
        setEditBlockName(blocks[index]);
    };

    const saveEditBlock = (index) => {
        if (!editBlockName.trim()) return;
        const newBlocks = [...blocks];
        newBlocks[index] = editBlockName.trim();
        setBlocks(newBlocks);
        setEditingBlockIndex(null);
    };

    return (
        <div className="fade-in max-w-4xl mx-auto mt-8">
            <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 overflow-hidden">
                <div className="px-8 py-6 border-b border-zinc-100 flex items-center gap-3">
                    <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                        <MessageSquare size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-zinc-900">WhatsApp Automation Settings</h2>
                        <p className="text-sm text-zinc-500">Configure when and how automatic messages are sent.</p>
                    </div>
                </div>

                <div className="p-8 flex flex-col gap-8">

                    {/* Toggle Section */}
                    <div className="flex items-start justify-between p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                        <div className="flex gap-4">
                            <div className="p-2 bg-white rounded-lg border border-zinc-200 shadow-sm text-zinc-600">
                                <Bell size={20} />
                            </div>
                            <div>
                                <h3 className="font-semibold text-zinc-900">Automatic Payment Reminders</h3>
                                <p className="text-sm text-zinc-500 max-w-sm mt-1">
                                    When enabled, the system will automatically send WhatsApp reminders to customers with overdue balances.
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setEnabled(!enabled)}
                            className={`transition-colors duration-200 ${enabled ? 'text-green-600' : 'text-zinc-400'}`}
                        >
                            {enabled ? <ToggleRight size={48} strokeWidth={1.5} /> : <ToggleLeft size={48} strokeWidth={1.5} />}
                        </button>
                    </div>

                </div>

                {/* Customer Groups Configuration */}
                <div className="bg-white rounded-xl border border-zinc-200 p-6 flex flex-col gap-6">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded">
                                <LayoutGrid size={18} />
                            </div>
                            <h3 className="font-semibold text-zinc-900">Customer Groups / Blocks</h3>
                        </div>
                        <p className="text-sm text-zinc-500">Manage the list of groups available for categorizing customers.</p>
                    </div>

                    <div className="flex flex-col gap-2">
                        {blocks.map((block, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-zinc-50 border border-zinc-200 rounded-lg group hover:border-indigo-200 transition-colors">
                                {editingBlockIndex === index ? (
                                    <div className="flex items-center gap-2 flex-1 mr-2">
                                        <input
                                            autoFocus
                                            value={editBlockName}
                                            onChange={(e) => setEditBlockName(e.target.value)}
                                            className="flex-1 px-3 py-1.5 bg-white border border-indigo-300 rounded-md text-sm outline-none focus:ring-2 focus:ring-indigo-100"
                                        />
                                        <button onClick={() => saveEditBlock(index)} className="p-1 text-green-600 hover:bg-green-50 rounded"><Check size={16} /></button>
                                        <button onClick={() => setEditingBlockIndex(null)} className="p-1 text-red-500 hover:bg-red-50 rounded"><X size={16} /></button>
                                    </div>
                                ) : (
                                    <>
                                        <span className="font-medium text-zinc-700">{block}</span>
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => startEditing(index)} className="p-1.5 text-zinc-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors" title="Rename"><Edit2 size={14} /></button>
                                            <button onClick={() => removeBlock(index)} className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors" title="Delete"><Trash2 size={14} /></button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}

                        {/* Add New Block Input */}
                        <div className="flex items-center gap-2 mt-2">
                            <input
                                value={newBlockName}
                                onChange={(e) => setNewBlockName(e.target.value)}
                                placeholder="Add new group name..."
                                className="flex-1 px-4 py-2 bg-white border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium placeholder:text-zinc-400"
                                onKeyDown={(e) => e.key === 'Enter' && addBlock()}
                            />
                            <button
                                onClick={addBlock}
                                disabled={!newBlockName.trim()}
                                className="px-4 py-2 bg-indigo-50 text-indigo-600 font-medium rounded-lg hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
                            >
                                <Plus size={16} />
                                Add
                            </button>
                        </div>
                    </div>
                </div>

                {/* Days Configuration */}
                <div className={`transition-opacity duration-300 ${enabled ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                    <label className="block text-sm font-semibold text-zinc-700 mb-2 flex items-center gap-2">
                        <Clock size={16} />
                        Reminder Schedule (Days Overdue)
                    </label>
                    <input
                        value={reminderDays}
                        onChange={(e) => setReminderDays(e.target.value)}
                        className="w-full max-w-md px-4 py-3 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-green-100 focus:border-green-500 transition-all font-mono text-zinc-800"
                        placeholder="e.g. 3, 7, 15"
                    />
                    <p className="text-xs text-zinc-400 mt-2">
                        Enter the number of days after the last transaction to verify. Separate with commas.
                    </p>
                </div>

                {/* Save Action */}
                <div className="pt-6 border-t border-zinc-100 flex items-center gap-4">
                    <button
                        onClick={handleSave}
                        className="px-6 py-2.5 bg-zinc-900 text-white rounded-xl font-medium hover:bg-zinc-800 transition-all flex items-center gap-2 shadow-lg shadow-zinc-200"
                    >
                        <Save size={18} />
                        Save Settings
                    </button>
                    {saved && (
                        <span className="text-green-600 text-sm font-medium animate-fade-in">
                            Settings saved successfully!
                        </span>
                    )}
                </div>

            </div>
        </div>
    );
}
