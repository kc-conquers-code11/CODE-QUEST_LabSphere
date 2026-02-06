import { Binary, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

export const StatsCards = ({ stats }: { stats: any }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card icon={Binary} color="brand" label="Packets Decoded" value={stats.total} trend="+12%" />
            <Card icon={CheckCircle2} color="emerald" label="Valid Formats" value={stats.success} trend="100%" />
            <Card icon={AlertTriangle} color="amber" label="Abnormal Flags" value={stats.abnormal} />
            <Card icon={XCircle} color="red" label="Decoding Errors" value={stats.errors} />
        </div>
    );
};

// Helper Sub-component
const Card = ({ icon: Icon, color, label, value, trend }: any) => {
    const colors: any = {
        brand: 'bg-brand-50 text-brand-600',
        emerald: 'bg-emerald-50 text-emerald-600',
        amber: 'bg-amber-50 text-amber-600',
        red: 'bg-red-50 text-red-600',
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-soft border border-slate-200 flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${colors[color]}`}>
                    <Icon className="w-5 h-5" />
                </div>
                {trend && (
                    <span className={`text-xs font-bold px-2 py-1 rounded-full border ${color === 'brand' ? 'bg-brand-50 text-brand-700 border-brand-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'}`}>
                        {trend}
                    </span>
                )}
            </div>
            <div className="text-slate-600 text-sm font-semibold">{label}</div>
            <div className="text-3xl font-bold text-slate-900 mt-1">{value}</div>
        </div>
    )
}