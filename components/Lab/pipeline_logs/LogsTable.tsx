import { ScrollText, Trash2 } from 'lucide-react';
import { LogEntry } from '@/hooks/useLabSimulation';

interface LogsTableProps {
    logs: LogEntry[];
    onClear: () => void;
}

export const LogsTable = ({ logs, onClear }: LogsTableProps) => {
    return (
        <div className="bg-white rounded-2xl shadow-soft border border-slate-200 overflow-hidden flex flex-col h-full min-h-[600px]">
            {/* Card Header */}
            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                <div>
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <ScrollText className="w-5 h-5 text-slate-500" />
                        Transmission Logs
                    </h3>
                    <p className="text-sm text-slate-600 font-medium">Historical record of all simulated packets</p>
                </div>
                <button
                    onClick={onClear}
                    className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700 font-bold px-4 py-2 rounded hover:bg-red-50 transition-colors border border-transparent hover:border-red-200"
                >
                    <Trash2 className="w-4 h-4" />
                    Clear History
                </button>
            </div>

            {/* Table Area */}
            <div className="overflow-auto flex-1 relative">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 sticky top-0 z-10">
                        <tr>
                            <th className="px-6 py-3 whitespace-nowrap">Timestamp</th>
                            <th className="px-6 py-3 whitespace-nowrap">Device</th>
                            <th className="px-6 py-3 whitespace-nowrap">Sample ID</th>
                            <th className="px-6 py-3 whitespace-nowrap">Format</th>
                            <th className="px-6 py-3 whitespace-nowrap">Status</th>
                            <th className="px-6 py-3 whitespace-nowrap text-right">Raw Size</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {logs.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-12 text-center text-slate-500 font-medium">
                                    <div className="flex flex-col items-center justify-center gap-2 opacity-60">
                                        <ScrollText className="w-8 h-8" />
                                        No logs generated yet. Run a simulation in the Hub.
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            logs.map((log, index) => (
                                <tr key={index} className="hover:bg-slate-50 transition-colors animate-slide-in">
                                    <td className="px-6 py-3 font-mono text-xs text-slate-700 font-medium">{log.timestamp}</td>
                                    <td className="px-6 py-3 font-bold text-slate-800">{log.device}</td>
                                    <td className="px-6 py-3 font-mono text-xs text-slate-600">{log.sampleId}</td>
                                    <td className="px-6 py-3">
                                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs font-bold border border-slate-200">
                                            {log.format}
                                        </span>
                                    </td>
                                    <td className={`px-6 py-3 font-bold text-xs ${log.status === 'Success' ? 'text-emerald-700' : 'text-amber-700'}`}>
                                        {log.status}
                                    </td>
                                    <td className="px-6 py-3 text-right font-mono text-xs text-slate-600">{log.size}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};