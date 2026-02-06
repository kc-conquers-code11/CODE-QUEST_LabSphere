import { Analyte } from '@/hooks/useLabConfig';

interface AnalyteCardProps {
    code: string;
    config: Analyte;
    onUpdate: (code: string, field: keyof Analyte, value: string | number) => void;
}

export const AnalyteCard = ({ code, config, onUpdate }: AnalyteCardProps) => {
    return (
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-sm transition-all group hover:border-slate-300">
            <div className="flex items-center justify-between mb-3">
                <div className="font-bold text-slate-800 flex items-center gap-2">
                    <span className="bg-slate-200 text-slate-700 px-1.5 rounded text-xs font-mono border border-slate-300">
                        {code}
                    </span>
                    {config.name}
                </div>
                <span className="text-xs text-slate-500 font-medium">Decimal: {config.decimals}</span>
            </div>

            <div className="grid grid-cols-3 gap-4">
                <div>
                    <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Min Ref</label>
                    <input
                        type="number"
                        step="0.1"
                        value={config.min}
                        onChange={(e) => onUpdate(code, 'min', e.target.value)}
                        className="w-full px-2 py-1.5 rounded border border-slate-300 text-sm font-mono focus:ring-1 focus:ring-brand-500 text-slate-900 font-medium bg-white focus:outline-none"
                    />
                </div>
                <div>
                    <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Max Ref</label>
                    <input
                        type="number"
                        step="0.1"
                        value={config.max}
                        onChange={(e) => onUpdate(code, 'max', e.target.value)}
                        className="w-full px-2 py-1.5 rounded border border-slate-300 text-sm font-mono focus:ring-1 focus:ring-brand-500 text-slate-900 font-medium bg-white focus:outline-none"
                    />
                </div>
                <div>
                    <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Unit</label>
                    <input
                        type="text"
                        value={config.unit}
                        onChange={(e) => onUpdate(code, 'unit', e.target.value)}
                        className="w-full px-2 py-1.5 rounded border border-slate-300 text-sm font-mono focus:ring-1 focus:ring-brand-500 text-slate-900 font-medium bg-white focus:outline-none"
                    />
                </div>
            </div>
        </div>
    );
};