"use client";

import { Settings2, Bell } from 'lucide-react';
import { useLabConfig } from '@/hooks/useLabConfig';
import { DeviceSidebar } from '@/components/Lab/Config/DeviceSidebar'
import { AnalyteCard } from '@/components/Lab/Config/AnalyteCard';

export default function ConfigurationPage() {
    const {
        devices,
        selectedKey,
        setSelectedKey,
        currentDevice,
        updateDeviceName,
        updateAnalyte
    } = useLabConfig();

    return (
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-medical-bg">
            {/* Header */}
            {/* <header className="h-20 bg-white/80 backdrop-blur border-b border-slate-200 flex items-center justify-between px-8 z-10 flex-shrink-0">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight" id="header-title">Configuration</h2>
                    <p className="text-xs text-slate-600 font-semibold mt-0.5" id="header-subtitle">Device Parameters & Reference Ranges</p>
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

            {/* Main Content */}
            <div className="flex-1 overflow-auto p-8 max-w-5xl mx-auto w-full">
                <div className="bg-white rounded-2xl shadow-soft border border-slate-200 overflow-hidden flex flex-col h-full md:h-auto min-h-[600px]">

                    {/* Card Header */}
                    <div className="p-8 border-b border-slate-200">
                        <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                            <Settings2 className="w-6 h-6 text-brand-600" />
                            Device Configuration
                        </h3>
                        <p className="text-slate-600 font-medium mt-2">Modify analyte reference ranges and machine parameters. Changes affect the simulation engine immediately.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 flex-1">

                        {/* Sidebar Component */}
                        <DeviceSidebar
                            devices={devices}
                            selectedKey={selectedKey}
                            onSelect={setSelectedKey}
                        />

                        {/* Form Area */}
                        <div className="col-span-2 p-8 bg-white">
                            {/* Animation Wrapper */}
                            <div className="space-y-6 animate-slide-in">

                                {/* Device Name Input */}
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">Device Name</label>
                                    <input
                                        type="text"
                                        value={currentDevice.name}
                                        onChange={(e) => updateDeviceName(e.target.value)}
                                        className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white font-bold text-slate-900 shadow-sm"
                                    />
                                </div>

                                {/* Analyte List */}
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <label className="block text-sm font-bold text-slate-700">Analytes Configuration</label>
                                        <span className="text-xs text-slate-500 font-semibold bg-slate-100 px-2 py-1 rounded border border-slate-200">Changes auto-save</span>
                                    </div>

                                    <div className="space-y-3">
                                        {Object.entries(currentDevice.analytes).map(([code, config]) => (
                                            <AnalyteCard
                                                key={code}
                                                code={code}
                                                config={config}
                                                onUpdate={updateAnalyte}
                                            />
                                        ))}
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}