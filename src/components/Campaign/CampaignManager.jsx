import React, { useState, useEffect } from 'react';
import { DataManager } from '../../utils/DataManager';
import { Send, Users, CheckCircle, Smartphone, AlertCircle, LayoutGrid } from 'lucide-react';
import axios from 'axios';

const CampaignManager = () => {
    const [customers, setCustomers] = useState([]);
    const [selectedCustomerIds, setSelectedCustomerIds] = useState([]);
    const [blockFilter, setBlockFilter] = useState('all');
    const [message, setMessage] = useState('');
    const [campaignStatus, setCampaignStatus] = useState('idle'); // idle, sending, completed, error
    const [campaignReport, setCampaignReport] = useState(null);
    const [availableBlocks, setAvailableBlocks] = useState([]);

    useEffect(() => {
        loadCustomers();
        setAvailableBlocks(DataManager.getBlocks());
    }, []);

    const loadCustomers = () => {
        const allCustomers = DataManager.getCustomers();
        // Filter valid customers if needed, for now show all
        setCustomers(allCustomers);
    };

    const filteredCustomers = customers.filter(c =>
        blockFilter === 'all' || (c.block || 'A') === blockFilter
    );

    const toggleSelectAll = () => {
        const visibleIds = filteredCustomers.map(c => c.id);
        const allSelected = visibleIds.every(id => selectedCustomerIds.includes(id));

        if (allSelected) {
            // Deselect visible
            setSelectedCustomerIds(selectedCustomerIds.filter(id => !visibleIds.includes(id)));
        } else {
            // Select all visible (merge unique)
            const newSelection = [...new Set([...selectedCustomerIds, ...visibleIds])];
            setSelectedCustomerIds(newSelection);
        }
    };

    const toggleCustomer = (id) => {
        if (selectedCustomerIds.includes(id)) {
            setSelectedCustomerIds(selectedCustomerIds.filter(cId => cId !== id));
        } else {
            setSelectedCustomerIds([...selectedCustomerIds, id]);
        }
    };

    const handleSendCampaign = async () => {
        if (selectedCustomerIds.length === 0) return;

        setCampaignStatus('sending');
        setCampaignReport(null);

        const recipients = customers
            .filter(c => selectedCustomerIds.includes(c.id))
            .map(c => ({ name: c.name, phone: c.phone }));

        try {
            // Check for server URL, default to localhost:3001
            const response = await axios.post('http://localhost:3001/api/send-campaign', {
                recipients,
                messageTemplate: message // Passed but primarily using template on backend for now
            });

            setCampaignReport(response.data.data); // { sent, failed, details }
            setCampaignStatus('completed');

            // Clear selection after success? Maybe keep for review.
            // setSelectedCustomerIds([]); 

        } catch (error) {
            console.error("Campaign Failed", error);
            setCampaignStatus('error');
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-emerald-900 flex items-center gap-2">
                            <Users className="w-6 h-6 text-emerald-600" />
                            WhatsApp Campaign
                        </h2>
                        <p className="text-stone-500 mt-1">Send bulk updates or reminders to your customers.</p>
                    </div>
                    <div className="bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100 text-emerald-800 text-sm font-medium">
                        {customers.length} Total Customers
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left: Customer Selection */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-stone-100 flex flex-col h-[600px]">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-lg text-stone-800">Select Recipients</h3>
                        <div className="text-sm text-stone-500">
                            Selected: <span className="font-bold text-emerald-600">{selectedCustomerIds.length}</span>
                        </div>
                    </div>

                    {/* Toolbar */}
                    <div className="flex gap-2 mb-4 pb-4 border-b border-stone-100 items-center justify-between">
                        <div className="relative">
                            <select
                                className="pl-9 pr-8 py-1.5 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-stone-700 appearance-none cursor-pointer font-medium"
                                value={blockFilter}
                                onChange={e => setBlockFilter(e.target.value)}
                            >
                                <option value="all">All Groups</option>
                                {availableBlocks.map((block, index) => (
                                    <option key={index} value={block}>{block}</option>
                                ))}
                            </select>
                            <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none">
                                <LayoutGrid size={14} />
                            </div>
                        </div>

                        <button
                            onClick={toggleSelectAll}
                            className="text-sm font-medium text-stone-600 hover:text-emerald-700 px-3 py-1.5 rounded-lg hover:bg-stone-50 transition-colors"
                        >
                            Select All
                        </button>
                    </div>

                    {/* Report View (Overlay or conditional? let's keep it simple: List) */}
                    <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                        {filteredCustomers.map(customer => (
                            <div
                                key={customer.id}
                                onClick={() => toggleCustomer(customer.id)}
                                className={`
                                    flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all duration-200
                                    ${selectedCustomerIds.includes(customer.id)
                                        ? 'border-emerald-500 bg-emerald-50/50 shadow-sm'
                                        : 'border-stone-100 hover:border-emerald-200 hover:bg-stone-50'
                                    }
                                `}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`
                                        w-5 h-5 rounded-full border flex items-center justify-center transition-colors
                                        ${selectedCustomerIds.includes(customer.id) ? 'bg-emerald-500 border-emerald-500' : 'border-stone-300 bg-white'}
                                    `}>
                                        {selectedCustomerIds.includes(customer.id) && <CheckCircle className="w-3.5 h-3.5 text-white" />}
                                    </div>
                                    <div>
                                        <div className="font-medium text-stone-800">{customer.name}</div>
                                        <div className="text-xs text-stone-500 flex items-center gap-1">
                                            <Smartphone className="w-3 h-3" />
                                            {customer.phone || 'No Phone'}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-xs font-mono text-stone-400">
                                    {customer.shopName}
                                </div>
                            </div>
                        ))}

                        {customers.length === 0 && (
                            <div className="text-center py-12 text-stone-400">
                                No customers found. Add some first!
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Composer & Status */}
                <div className="space-y-6">
                    {/* Composer */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
                        <h3 className="font-semibold text-lg text-stone-800 mb-4">Compose Message</h3>

                        <div className="bg-amber-50 border border-amber-100 rounded-lg p-3 mb-4 text-xs text-amber-800 flex gap-2">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            Note: For new conversations, WhatsApp requires using pre-approved Templates. Custom text effectively only works if they replied recently.
                        </div>

                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Type your message here... (Currently using 'hello_world' template for safe testing)"
                            className="w-full h-32 p-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none resize-none text-stone-700 mb-4 bg-stone-50"
                        />

                        <button
                            onClick={handleSendCampaign}
                            disabled={selectedCustomerIds.length === 0 || campaignStatus === 'sending'}
                            className={`
                                w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all
                                ${selectedCustomerIds.length === 0 || campaignStatus === 'sending'
                                    ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                                    : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/30'
                                }
                            `}
                        >
                            {campaignStatus === 'sending' ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <Send className="w-5 h-5" />
                                    Send Campaign
                                </>
                            )}
                        </button>
                    </div>

                    {/* Results / Status */}
                    {campaignReport && (
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 animate-slide-up">
                            <h3 className="font-semibold text-stone-800 mb-3 flex items-center gap-2">
                                <CheckCircle className="w-5 h-5 text-emerald-500" />
                                Campaign Results
                            </h3>
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <div className="bg-emerald-50 p-3 rounded-xl text-center border border-emerald-100">
                                    <div className="text-2xl font-bold text-emerald-600">{campaignReport.sent}</div>
                                    <div className="text-xs text-emerald-800 font-medium">Sent</div>
                                </div>
                                <div className="bg-red-50 p-3 rounded-xl text-center border border-red-100">
                                    <div className="text-2xl font-bold text-red-600">{campaignReport.failed}</div>
                                    <div className="text-xs text-red-800 font-medium">Failed</div>
                                </div>
                            </div>

                            <div className="max-h-40 overflow-y-auto text-xs space-y-1 custom-scrollbar">
                                {campaignReport.details.map((detail, idx) => (
                                    <div key={idx} className="flex justify-between items-center py-1 border-b border-stone-50 last:border-0">
                                        <span className="truncate max-w-[120px] text-stone-600">{detail.name}</span>
                                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${detail.status === 'SUCCESS' ? 'bg-emerald-100 text-emerald-700' :
                                            detail.status === 'SIMULATED' ? 'bg-blue-100 text-blue-700' :
                                                'bg-red-100 text-red-700'
                                            }`}>
                                            {detail.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CampaignManager;
