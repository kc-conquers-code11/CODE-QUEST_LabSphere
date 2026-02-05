"use client";

import { useLabSimulation } from '@/hooks/useLabSimulation';
import { LogsTable } from '@/components/Lab/pipeline_logs/LogsTable';
import { Bell, ScrollText } from 'lucide-react';

export default function PipelineLogsPage() {
    // We use the same hook to get the state. 
    // NOTE: In a real app, this state would need to be global (Context/Redux) 
    // to persist between the "Simulator" tab and this "Logs" tab.
    // For this UI demo, it initializes empty.
    const { logs, clearLogs } = useLabSimulation();

    return (
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-medical-bg">
            {/* Header */}
            {/* <header className="h-20 bg-white/80 backdrop-blur border-b border-slate-200 flex items-center justify-between px-8 z-10 flex-shrink-0">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        System Logs
                    </h2>
                    <p className="text-xs text-slate-600 font-semibold mt-0.5">Audit Trail of Generated Packets • Raw Data Dump</p>
                </div>
                <div className="flex items-center gap-4">
                    <button className="p-2 text-slate-500 hover:text-brand-600 transition-colors relative bg-white rounded-full shadow-sm border border-slate-200">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                    </button>
                    <div className="flex items-center gap-3 pl-4 border-l border-slate-300">
                        <div className="text-right hidden sm:block">
                            <div className="text-sm font-bold text-slate-800">Dr. Admin</div>
                            <div className="text-xs text-slate-600 font-medium">Lab Manager</div>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-100 to-brand-50 border-2 border-white shadow-sm flex items-center justify-center text-brand-600 font-bold">
                            DA
                        </div>
                    </div>
                </div>
            </header> */}

            {/* Main Content Area */}
            <div className="flex-1 overflow-auto p-8">
                <LogsTable logs={logs} onClear={clearLogs} />
            </div>
        </div>
    );
}