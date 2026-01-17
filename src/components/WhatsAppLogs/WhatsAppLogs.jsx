import React, { useState, useEffect } from 'react';
import { RefreshCw, CheckCircle, XCircle, Search, MessageSquare } from 'lucide-react';

export default function WhatsAppLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedLog, setSelectedLog] = useState(null); // For Modal

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const response = await fetch('http://localhost:3001/api/logs');
            if (response.ok) {
                const data = await response.json();
                setLogs(data);
            }
        } catch (error) {
            console.error('Failed to fetch logs', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredLogs = logs.filter(log =>
        log.customer?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.type?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col gap-6 animate-fade-in w-full h-[calc(100vh-140px)] font-sans relative">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 card p-4">
                <div>
                    <h2 className="text-xl font-bold text-[var(--saas-text-primary)] flex items-center gap-2">
                        <MessageSquare className="text-green-600" size={24} />
                        WhatsApp Logs
                    </h2>
                    <p className="text-xs text-[var(--saas-text-secondary)] mt-0.5">
                        Track all messages sent via the system
                    </p>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20"
                            placeholder="Search logs..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={fetchLogs}
                        className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors border border-gray-200 hover:border-green-200"
                        title="Refresh Logs"
                    >
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>
            </div>

            <div className="flex-1 card overflow-hidden flex flex-col">
                <div className="overflow-y-auto flex-1">
                    <table className="w-full text-left border-collapse">
                        <thead className="sticky top-0 bg-gray-50 z-10">
                            <tr className="border-b border-gray-200">
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Timestamp</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Details</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Message</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading && logs.length === 0 ? (
                                <tr><td colSpan="6" className="text-center py-12 text-gray-400">Loading logs...</td></tr>
                            ) : filteredLogs.length === 0 ? (
                                <tr><td colSpan="6" className="text-center py-12 text-gray-400">No logs found</td></tr>
                            ) : filteredLogs.map((log, idx) => (
                                <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-3 text-sm text-gray-600 whitespace-nowrap font-mono text-xs">
                                        {new Date(log.timestamp).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-3 text-sm">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${log.type === 'REMINDER' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                            log.type === 'INVOICE' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                                                'bg-gray-100 text-gray-700 border-gray-200'
                                            }`}>
                                            {log.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3 text-sm font-medium text-gray-900">
                                        {log.customer}
                                    </td>
                                    <td className="px-6 py-3">
                                        {log.status === 'SUCCESS' || log.status.includes('SIMULATED') ? (
                                            <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                                                <CheckCircle size={14} /> {log.status}
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                                                <XCircle size={14} /> {log.status}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-3 text-sm text-gray-500 max-w-xs truncate">
                                        {log.details || log.error || '-'}
                                    </td>
                                    <td className="px-6 py-3 text-sm">
                                        {log.messageBody ? (
                                            <button
                                                onClick={() => setSelectedLog(log)}
                                                className="text-xs text-blue-600 hover:text-blue-800 hover:underline font-medium"
                                            >
                                                View Content
                                            </button>
                                        ) : (
                                            <span className="text-gray-400 text-xs italic">No content</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Message Modal */}
            {selectedLog && (
                <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm animate-fade-in" onClick={() => setSelectedLog(null)}>
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-200" onClick={e => e.stopPropagation()}>
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="font-semibold text-gray-900">Message Content</h3>
                            <button onClick={() => setSelectedLog(null)} className="text-gray-400 hover:text-gray-600">
                                <XCircle size={20} />
                            </button>
                        </div>
                        <div className="p-6">
                            <div className="bg-gray-50 rounded-lg p-4 border border-gray-100 text-sm text-gray-700 whitespace-pre-wrap font-mono leading-relaxed">
                                {selectedLog.messageBody}
                            </div>
                            <div className="mt-4 flex justify-end">
                                <button
                                    onClick={() => setSelectedLog(null)}
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
