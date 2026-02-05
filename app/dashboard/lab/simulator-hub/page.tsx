"use client";

import { useLabSimulation } from '@/hooks/useLabSimulation';
import { StatsCards } from '@/components/Lab/simulator_hub/StatsCards';
import { DeviceCard } from '@/components/Lab/simulator_hub/DeviceCard';
import { ResultFeed } from '@/components/Lab/simulator_hub/ResultFeed';
import { FlaskConical, Bell, HardDrive, ServerCog } from 'lucide-react';

export default function SimulatorPage() {
    const { runTest, reports, stats, isAnimating } = useLabSimulation();

    return (
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-medical-bg">
            {/* Header */}
            {/* <header className="h-20 bg-white/80 backdrop-blur border-b border-slate-200 flex items-center justify-between px-8 z-10 flex-shrink-0">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Device Simulator</h2>
                    <p className="text-xs text-slate-600 font-semibold mt-0.5">Mock Data Pipeline • Accuracy Tolerance Test Env</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="hidden md:flex items-center px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-200 shadow-sm">
                        <FlaskConical className="w-3 h-3 mr-2" /> TEST MODE: ON
                    </div>
                </div>
            </header> */}

            {/* Main Scrollable Area */}
            <div className="flex-1 overflow-auto p-8 space-y-8">

                <StatsCards stats={stats} />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-[600px]">
                    {/* Left Column: Controls */}
                    <div className="lg:col-span-1 space-y-6">
                        <h3 className="text-lg font-bold text-slate-800">Active Simulators</h3>
                        <DeviceCard name="Sysmex-Sim XN" protocol="HL7 v2.5" color="brand" onRun={() => runTest('CBC', false)} />
                        <DeviceCard name="Roche-Sim Cobas" protocol="JSON/REST" color="purple" onRun={() => runTest('BIO', true)} />
                        <DeviceCard name="Bio-Rad Reader" protocol="CSV/Serial" color="orange" onRun={() => runTest('ELISA', false)} />
                    </div>

                    {/* Right Column: Visualization */}
                    <div className="lg:col-span-2 flex flex-col gap-6">

                        {/* Transport Animation Panel */}
                        <div className="h-28 bg-white rounded-2xl shadow-soft border border-slate-200 flex items-center px-12 relative overflow-hidden">
                            <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(#0f3c42 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

                            {/* Machine Node */}
                            <div className="relative z-10 flex flex-col items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-white border-2 border-slate-200 shadow-md flex items-center justify-center">
                                    <HardDrive className="text-slate-700 w-6 h-6" />
                                </div>
                                <span className="text-xs text-slate-600 uppercase font-bold tracking-wider">Machine Out</span>
                            </div>

                            {/* Connection Line */}
                            <div className="flex-1 h-1 bg-slate-200 mx-6 relative rounded-full overflow-hidden">
                                {isAnimating && (
                                    <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-brand-500 rounded-full shadow-[0_0_15px_rgba(20,184,166,0.6)] border-2 border-white animate-[slideIn_1.5s_ease-in-out_infinite]" style={{ left: '0%', animationName: 'slide-right' }}></div>
                                )}
                            </div>

                            {/* Server Node */}
                            <div className="relative z-10 flex flex-col items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-brand-50 border-2 border-brand-200 shadow-md flex items-center justify-center">
                                    <ServerCog className="text-brand-600 w-6 h-6" />
                                </div>
                                <span className="text-xs text-brand-700 uppercase font-bold tracking-wider">Parsing Engine</span>
                            </div>
                        </div>

                        {/* Feed */}
                        <ResultFeed reports={reports} />
                    </div>
                </div>
            </div>
        </div>
    );
}