import { Activity, Workflow, Binary, FileText, ScanSearch, TableProperties, Check, AlertCircle } from 'lucide-react';
import { Report } from '@/hooks/useLabSimulation';

export const ResultFeed = ({ reports }: { reports: Report[] }) => {
    return (
        <div className="flex-1 bg-white rounded-2xl shadow-soft border border-slate-200 flex flex-col overflow-hidden h-full min-h-[500px]">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-white">
                <div>
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-brand-500" /> Pipeline Process Logs
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">Real-time normalization & validation</p>
                </div>
                <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                    System Ready
                </span>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30 relative">
                {reports.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                        <Workflow className="w-8 h-8 opacity-50 mb-4" />
                        <p className="text-sm font-bold">No data pipeline activity</p>
                    </div>
                )}

                {reports.map((report) => (
                    <div key={report.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-slide-in">
                        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-brand-50 border border-brand-200 flex items-center justify-center font-bold text-xs text-brand-700">ID</div>
                                <div>
                                    <div className="font-bold text-sm text-slate-900">{report.id}</div>
                                    <div className="text-xs text-slate-600">{report.timestamp} • {report.device}</div>
                                </div>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-xs border font-bold ${report.status === 'NORMAL' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-red-100 text-red-800 border-red-200'}`}>
                                {report.status}
                            </div>
                        </div>

                        {/* Rows */}
                        <div className="bg-white pt-2">
                            {report.data.map((item, idx) => (
                                <div key={idx} className="grid grid-cols-12 gap-4 py-2 px-4 border-b border-slate-100 last:border-0 hover:bg-slate-50 items-center">
                                    <div className="col-span-3 text-sm font-semibold text-slate-700">{item.name}</div>
                                    <div className="col-span-2 text-sm text-right font-mono font-bold">{item.value}</div>
                                    <div className="col-span-1 text-xs text-slate-500">{item.unit}</div>
                                    <div className="col-span-4 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full ${item.flag === 'NORMAL' ? 'bg-brand-500' : 'bg-red-500'}`}
                                            style={{ width: `${item.percentage}%` }}
                                        />
                                    </div>
                                    <div className="col-span-2 text-xs text-right font-mono text-slate-500">
                                        {item.flag !== 'NORMAL' && <span className="text-red-600 font-bold">OUT</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};