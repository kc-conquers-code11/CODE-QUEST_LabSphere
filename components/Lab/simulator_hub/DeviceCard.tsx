import { Play } from 'lucide-react';

interface DeviceCardProps {
    name: string;
    protocol: string;
    color: 'brand' | 'purple' | 'orange';
    onRun: () => void;
}

export const DeviceCard = ({ name, protocol, color, onRun }: DeviceCardProps) => {
    const colorStyles = {
        brand: { bar: 'bg-brand-500', btn: 'bg-gradient-to-br from-brand-500 to-brand-600 shadow-brand-200' },
        purple: { bar: 'bg-purple-500', btn: 'bg-purple-600 hover:bg-purple-700 shadow-purple-200' },
        orange: { bar: 'bg-orange-500', btn: 'bg-orange-500 hover:bg-orange-600 shadow-orange-200' },
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-soft border border-slate-200 hover:border-slate-300 transition-colors relative overflow-hidden group">
            <div className={`absolute top-0 left-0 w-1 h-full ${colorStyles[color].bar}`}></div>
            <div className="flex justify-between items-start mb-4">
                <div>
                    <div className="font-bold text-slate-900 text-lg">{name}</div>
                    <div className="text-xs text-slate-600 font-bold mt-1 bg-slate-100 px-2 py-0.5 rounded w-fit border border-slate-200">
                        PROTOCOL: {protocol}
                    </div>
                </div>
                <div className="px-2 py-1 rounded bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> ONLINE
                </div>
            </div>
            <button
                onClick={onRun}
                className={`w-full py-3 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 ${colorStyles[color].btn}`}
            >
                <Play className="w-4 h-4 fill-current" /> Generate Stream
            </button>
        </div>
    );
};