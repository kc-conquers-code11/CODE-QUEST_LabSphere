import { Device } from '@/hooks/useLabConfig';

interface DeviceSidebarProps {
    devices: Record<string, Device>;
    selectedKey: string;
    onSelect: (key: string) => void;
}

export const DeviceSidebar = ({ devices, selectedKey, onSelect }: DeviceSidebarProps) => {

    // Helper to map device types to the specific hover colors in your CSS
    const getBadgeColors = (type: string) => {
        switch (type) {
            case 'HL7': return 'group-hover:bg-brand-100 group-hover:text-brand-700';
            case 'JSON': return 'group-hover:bg-purple-100 group-hover:text-purple-700';
            case 'CSV': return 'group-hover:bg-orange-100 group-hover:text-orange-700';
            default: return 'group-hover:bg-gray-100';
        }
    };

    return (
        <div className="bg-slate-50 border-r border-slate-200 p-4 space-y-2 h-full">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-2 mb-2 block">
                Select Device
            </label>

            {Object.entries(devices).map(([key, device]) => {
                const isActive = selectedKey === key;

                return (
                    <button
                        key={key}
                        onClick={() => onSelect(key)}
                        className={`
              w-full text-left px-4 py-3 rounded-lg flex items-center justify-between transition-all group
              border hover:shadow-sm
              ${isActive
                                ? 'bg-white shadow-sm border-slate-200'
                                : 'border-transparent hover:bg-white hover:border-slate-200'
                            }
            `}
                    >
                        <span className="font-bold text-slate-700">{device.name}</span>
                        <span className={`
              text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded font-bold transition-colors
              ${getBadgeColors(device.type)}
            `}>
                            {device.type}
                        </span>
                    </button>
                );
            })}
        </div>
    );
};