"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    LayoutDashboard,
    ScrollText,
    Settings,
    Server,
    Cross,
    FlaskConical,
    Bell,
    Binary,
    CheckCircle2,
    AlertTriangle,
    XCircle,
    Cpu,
    Play,
    HardDrive,
    ServerCog,
    Activity,
    Workflow,
    Settings2,
    FileText,
    ScanSearch,
    TableProperties,
    Check,
    AlertCircle,
    Clock,
    Code,
    Thermometer,
    Timer,
    LucideIcon
} from 'lucide-react';

// --- TYPES & INTERFACES ---

interface AnalyteConfig {
    name: string;
    unit: string;
    min: number;
    max: number;
    decimals: number;
    drift_factor?: number;
}

interface DeviceConfig {
    id: string;
    name: string;
    type: 'HL7' | 'JSON' | 'CSV';
    color: 'brand' | 'purple' | 'orange' | 'emerald' | 'amber' | 'red'; // Union of possible color keys
    calibration_offset?: number;
    warmup_time_minutes?: number;
    analytes: Record<string, AnalyteConfig>;
}

type DevicesConfigMap = Record<string, DeviceConfig>;

interface MachineState {
    uptime: number;
    temperature: number;
    calibrationStatus: string;
    // New Context Layers
    currentPatient?: PatientProfile;
    previousResults?: Record<string, Record<string, string>>; // patientID -> { testCode: value }
}

interface Packet {
    raw: string;
    hex: string;
    type: string;
    deviceKey: string;
    patientId: string; // Fix: Explicit persistence
    isAbnormal: boolean;
    sampleId: string;
    results: Record<string, string>;
    meta: {
        uptime: number;
        instability: number;
        drift_applied: boolean;
    };
}

interface PipelineLog {
    step: string;
    status: string;
    detail: string;
}

interface NormalizedResult {
    name: string;
    code: string;
    value: string;
    unit: string;
    range: string;
    flag: string;
    percentage: number;
}

interface PipelineResult {
    id: string;
    device: string;
    timestamp: string;
    data: NormalizedResult[];
    status: string;
    pipelineLogs: PipelineLog[];
}

interface ReportItem {
    report: PipelineResult;
    packet: Packet;
}

interface LogEntry {
    timestamp: string;
    device: string;
    sampleId: string;
    format: string;
    status: string;
    size: string;
}

// NOTE: In a real project, install @supabase/supabase-js
// import { createClient } from '@supabase/supabase-js';

// --- 1. SERVICE LAYER (SUPABASE INTEGRATION) ---

/**
 * Service to handle device configuration fetching.
 * In production, this replaces static constants with DB calls.
 */
class DeviceConfigurationService {
    latency: number;

    constructor() {
        // Initialize Supabase client here
        // this.supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

        // Simulating DB Latency for realism
        this.latency = 600;
    }

    async fetchDeviceConfig(labId: string): Promise<DevicesConfigMap> {
        // PRODUCTION CODE:
        // const { data, error } = await this.supabase
        //  .from('devices')
        //  .select('*, analytes(*)')
        //  .eq('lab_id', labId);
        // if (error) throw error;
        // return data;

        // FALLBACK (Simulating DB Response Structure):
        return new Promise(resolve => setTimeout(() => {
            resolve({
                CBC: {
                    id: 'sysmex-xn-1000',
                    name: 'Sysmex XN',
                    type: 'HL7',
                    color: 'brand',
                    calibration_offset: 0.1, // Systematic bias
                    warmup_time_minutes: 15,
                    analytes: {
                        WBC: { name: 'White Blood Cell', unit: '10^3/µL', min: 4.0, max: 10.0, decimals: 2, drift_factor: 0.001 },
                        RBC: { name: 'Red Blood Cell', unit: '10^6/µL', min: 4.5, max: 5.9, decimals: 2, drift_factor: 0.002 },
                        HGB: { name: 'Hemoglobin', unit: 'g/dL', min: 13.5, max: 17.5, decimals: 1, drift_factor: 0.005 },
                        HCT: { name: 'Hematocrit', unit: '%', min: 41, max: 50, decimals: 1, drift_factor: 0.01 },
                        PLT: { name: 'Platelets', unit: '10^3/µL', min: 150, max: 400, decimals: 0, drift_factor: 0.5 }
                    }
                },
                BIO: {
                    id: 'cobas-8000',
                    name: 'Roche Cobas',
                    type: 'JSON',
                    color: 'purple',
                    calibration_offset: -0.5,
                    warmup_time_minutes: 20,
                    analytes: {
                        GLU: { name: 'Glucose', unit: 'mg/dL', min: 70, max: 99, decimals: 0, drift_factor: 0.1 },
                        CREA: { name: 'Creatinine', unit: 'mg/dL', min: 0.7, max: 1.3, decimals: 2, drift_factor: 0.01 },
                        ALT: { name: 'Alanine Aminotransferase', unit: 'U/L', min: 7, max: 55, decimals: 0, drift_factor: 0.2 },
                        AST: { name: 'Aspartate Aminotransferase', unit: 'U/L', min: 8, max: 48, decimals: 0, drift_factor: 0.2 },
                        CHOL: { name: 'Total Cholesterol', unit: 'mg/dL', min: 125, max: 200, decimals: 0, drift_factor: 0.5 }
                    }
                },
                ELISA: {
                    id: 'biorad-reader',
                    name: 'Bio-Rad Reader',
                    type: 'CSV',
                    color: 'orange',
                    calibration_offset: 0.05,
                    warmup_time_minutes: 10,
                    analytes: {
                        TSH: { name: 'Thyroid Stimulating Hormone', unit: 'mIU/L', min: 0.4, max: 4.0, decimals: 3, drift_factor: 0.005 },
                        FT4: { name: 'Free T4', unit: 'ng/dL', min: 0.8, max: 1.8, decimals: 2, drift_factor: 0.01 }
                    }
                }
            });
        }, this.latency));
    }
}

const deviceService = new DeviceConfigurationService();

// --- 2. SIMULATION ENGINE (HARDWARE LOGIC) ---

const randomGaussian = (mean: number, stdev: number) => {
    const u = 1 - Math.random();
    const v = Math.random();
    const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return z * stdev + mean;
};

const stringToHex = (str: string) => {
    let hex = '';
    for (let i = 0; i < str.length; i++) {
        hex += '' + str.charCodeAt(i).toString(16).toUpperCase() + ' ';
    }
    return hex.trim();
};

// --- 2a. BIOLOGICAL & PATIENT CONTEXT LAYERS ---

interface PatientProfile {
    id: string;
    age: number;
    sex: 'M' | 'F';
    name: string;
}

// Deterministic RNG for consistent patient baselines
const seedRandom = (seed: string) => {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = Math.imul(31, hash) + seed.charCodeAt(i) | 0;
    return () => {
        hash = Math.imul(1597334677, hash) + 12345;
        return ((hash >>> 0) / 4294967296);
    };
};

const applyCorrelations = (results: Record<string, string>, sex: 'M' | 'F') => {
    // 1. Hematology Rules
    if (results['HGB'] && results['HCT']) {
        const hgb = parseFloat(results['HGB']);
        const hct = parseFloat(results['HCT']);
        // Rule of Three: HCT should be approx 3x HGB (±10%)
        // If they diverge significantly (due to random generation), pull HCT towards HGB * 3
        const targetHct = hgb * (2.9 + Math.random() * 0.2);
        // Weighted blend: 30% original random, 70% physiological target
        results['HCT'] = ((hct * 0.3) + (targetHct * 0.7)).toFixed(1);
    }

    if (results['RBC'] && results['HGB']) {
        const rbc = parseFloat(results['RBC']);
        const hgb = parseFloat(results['HGB']);
        // MCH check: HGB/RBC usually 27-31 pg
        const mch = (hgb * 10) / rbc;
        if (mch < 26 || mch > 34) {
            // If MCH is unrealistic, adjust RBC to bring it closer to normal range for this HGB
            const targetRbc = (hgb * 10) / (29 + (Math.random() * 2 - 1));
            results['RBC'] = ((rbc + targetRbc) / 2).toFixed(2);
        }
    }

    // 2. Chemistry Rules (Liver Enzymes)
    if (results['AST'] && results['ALT']) {
        const ast = parseFloat(results['AST']);
        const alt = parseFloat(results['ALT']);
        // Most mild liver issues elevate coupled
        if (ast > 40 || alt > 40) {
            const maxVal = Math.max(ast, alt);
            // Ensure they aren't wildly different (e.g. AST 100, ALT 10 is rare non-alcoholic)
            // Pull the lower one up
            if (ast > alt * 2) results['ALT'] = (alt + (ast - alt) * 0.5).toFixed(0);
            if (alt > ast * 2) results['AST'] = (ast + (alt - ast) * 0.5).toFixed(0);
        }
    }
};


const applyTransmissionArtifacts = (payload: string, type: 'HL7' | 'JSON' | 'CSV'): string => {
    // Fix: Device-aware probabilities
    let threshold = 0.01; // Default
    if (type === 'HL7') threshold = 0.02; // HL7 slightly more prone to implementation quirks
    if (type === 'CSV') threshold = 0.005; // CSV usually simpler
    // JSON usually valid or broken, rarely subtle

    if (Math.random() > threshold) return payload;

    if (type === 'HL7') {
        const lines = payload.split('\r');
        // Quirk: Swap two OBX segments (order shouldn't matter but tests parser)
        const obxIndices = lines.map((l, i) => l.startsWith('OBX') ? i : -1).filter(i => i !== -1);
        if (obxIndices.length >= 2) {
            const idx1 = obxIndices[0];
            const idx2 = obxIndices[1];
            const temp = lines[idx1];
            lines[idx1] = lines[idx2];
            lines[idx2] = temp;
            return lines.join('\r');
        }
    } else if (type === 'CSV') {
        // Quirk: Missing unit in one row (common config error simulation)
        const lines = payload.split('\n');
        if (lines.length > 2) {
            const targetLine = Math.floor(Math.random() * (lines.length - 1)) + 1;
            if (lines[targetLine]) {
                const parts = lines[targetLine].split(',');
                if (parts.length > 5) {
                    parts[5] = ''; // Blank unit
                    lines[targetLine] = parts.join(',');
                    return lines.join('\n');
                }
            }
        }
    }
    return payload;
};



/**
 * Generates a realistic packet based on machine state.
 * @param {string} deviceKey - ID of the device
 * @param {Object} devicesConfig - Loaded configuration from DB
 * @param {boolean} isAbnormal - Force abnormal pathology
 * @param {Object} machineState - Current hardware state (uptime, temp, calibration)
 */
const generatePacket = (deviceKey: string, devicesConfig: DevicesConfigMap, isAbnormal: boolean, machineState: MachineState): Packet => {
    const device = devicesConfig[deviceKey];
    const timestamp = new Date().toISOString();
    const sampleId = "SID-" + Math.floor(Math.random() * 100000);
    const results: Record<string, string> = {};

    // Machine Behavior: Warm-up Instability
    // If uptime < warmup_time, variance increases significantly
    const warmupRatio = Math.min(machineState.uptime / (device.warmup_time_minutes || 15), 1);
    const instabilityFactor = 1 + (1 - warmupRatio) * 2; // 3x variance at startup, 1x at full warmup

    // Patient Context (Layer B)
    const patient: PatientProfile = machineState.currentPatient || {
        id: `P${Math.floor(Math.random() * 10000)}`,
        age: 35 + Math.floor(Math.random() * 40),
        sex: Math.random() > 0.5 ? 'M' : 'F',
        name: 'Doe^John'
    };

    // Fix: Instantiate RNG once per PACKET, not per analyte, to prevent state drift
    const getPatientBias = seedRandom(patient.id);
    // Reuse this single seeded value for the entire patient Profile generation if needed,
    // or call it sequentially. The seedRandom definition returns a function that advances state.
    // To be deterministic per patient but different per run?
    // Actually, `seedRandom(patient.id)` returns a PRNG.
    // If we want the SAME baseline for the SAME patient every time, we need to reset it or start fresh.
    // The current implementation `const getPatientBias = seedRandom(patient.id)` creates a FRESH PRNG sequence every time `generatePacket` is called with that ID.
    // This IS correct for deterministic baselines.

    // Calculate a SINGLE baseline offset for this patient to distinguish them from others
    // We burn one random number to get their general health factor
    const patientHealthFactor = getPatientBias();

    Object.keys(device.analytes).forEach(code => {
        const analyte = device.analytes[code];

        let mean = (analyte.min + analyte.max) / 2;
        let range = analyte.max - analyte.min;

        // Sex-specific adjustments (Biological Realism)
        if (code === 'HGB' || code === 'RBC' || code === 'HCT') {
            if (patient.sex === 'F') mean -= range * 0.05;
            else mean += range * 0.05;
        }
        if (code === 'CREA' && patient.sex === 'M') mean += range * 0.1;

        // Apply Patient Baseline Bias (Physiological Inertia)
        // Use the SAME factor for all analytes to represent "systemic" shift, or burn a new one per analyte?
        // To avoid "drifting" implementation details, let's use a unique hash combining patientId + code
        const codeBias = seedRandom(patient.id + code)(); // Independent but deterministic per analyte
        const patientOffset = (codeBias - 0.5) * range * 0.4;
        mean += patientOffset;

        // Machine Instability
        let stdev = (range / 6) * instabilityFactor;

        // Pathology Logic
        if (isAbnormal && Math.random() > 0.3) {
            const direction = Math.random() > 0.5 ? 1 : -1;
            mean = direction === 1 ? analyte.max + stdev : analyte.min - stdev;
        }

        // Machine Behavior: Calibration Drift (Fix: Logarithmic)
        // Linear drift explodes after 24h. Logarithmic slows down.
        // drift = factor * log10(uptime + 1)
        const drift = (Math.log10(machineState.uptime + 1) * (analyte.drift_factor || 0.01) * 10);

        // Machine Behavior: Calibration Offset
        const labBias = device.calibration_offset || 0;

        // Temporal Consistency (Layer D)
        if (machineState.previousResults && machineState.previousResults[patient.id] && machineState.previousResults[patient.id][code]) {
            const prevVal = parseFloat(machineState.previousResults[patient.id][code]);
            // Physiological Inertia: Weighted average
            mean = (mean * 0.7) + (prevVal * 0.3);
        }

        // Generate base value
        let val = randomGaussian(mean, stdev);

        // Apply Hardware Artifacts
        val = val + drift + labBias;

        // Ensure physics are respected (no negative concentrations)
        val = Math.max(0, val);

        results[code] = val.toFixed(analyte.decimals);
    });

    // Layer A: Apply Inter-Analyte Correlations
    applyCorrelations(results, patient.sex);


    // Protocol Formatting
    let rawPayload = "";
    if (device.type === 'HL7') {
        const timestampStr = timestamp.replace(/[-:T.]/g, '').slice(0, 14);
        rawPayload = `MSH|^~\\&|${device.name}|LAB|LIMS|LAB|${timestampStr}||ORU^R01|MSG${Math.floor(Math.random() * 1000)}|P|2.5\r`;
        rawPayload += `PID|1||${patient.id}||${patient.name}||19800101|${patient.sex}\r`;
        rawPayload += `OBR|1|${sampleId}||CBC_PANEL\r`;
        let counter = 1;
        for (const [code, val] of Object.entries(results)) {
            // Fix: HL7 Flags
            const numVal = parseFloat(val);
            const { min, max } = device.analytes[code];
            let flag = 'N';
            if (numVal < min) flag = 'L';
            if (numVal > max) flag = 'H';

            rawPayload += `OBX|${counter}|NM|${code}^${device.analytes[code].name}^LN||${val}|${device.analytes[code].unit}|${device.analytes[code].min}-${device.analytes[code].max}|${flag}|||F\r`;
            counter++;
        }
    } else if (device.type === 'JSON') {
        const payloadObj = {
            meta: {
                device_id: device.id,
                timestamp: timestamp,
                uptime_minutes: machineState.uptime,
                temp_c: machineState.temperature
            },
            patient: { id: patient.id, age: patient.age, sex: patient.sex },
            sample: { id: sampleId, type: "SERUM" },
            results: Object.entries(results).map(([k, v]) => ({
                test_code: k,
                value: parseFloat(v),
                unit: device.analytes[k].unit
            }))
        };
        rawPayload = JSON.stringify(payloadObj, null, 2);
    } else if (device.type === 'CSV') {
        rawPayload = `MachineID,Timestamp,SampleID,PatientID,TestCode,Value,Unit,Flag\n`;
        for (const [code, val] of Object.entries(results)) {
            rawPayload += `${device.id},${timestamp},${sampleId},${patient.id},${code},${val},${device.analytes[code].unit},.\n`;
        }
    }

    // Layer C: Machine Quirks & Transmission Artifacts
    rawPayload = applyTransmissionArtifacts(rawPayload, device.type as any);

    return {
        raw: rawPayload,
        hex: stringToHex(rawPayload),
        type: device.type,
        deviceKey,
        patientId: patient.id, // Explicit return
        isAbnormal,

        sampleId,
        results,
        meta: {
            uptime: machineState.uptime,
            instability: instabilityFactor,
            drift_applied: true
        }
    };
};

const executePipeline = (packet: Packet, devicesConfig: DevicesConfigMap): PipelineResult => {
    // Pipeline logic handles the "Software" side of things
    // It is unaware of the hardware drift, it just sees the numbers
    const definition = devicesConfig[packet.deviceKey];
    const logs = [];

    // Step 1
    logs.push({ step: 'DECODE', status: 'OK', detail: 'UTF-8 Decoding successful' });

    // Step 2
    let detectedFormat = 'UNKNOWN';
    if (packet.raw.startsWith('MSH')) detectedFormat = 'HL7';
    else if (packet.raw.trim().startsWith('{')) detectedFormat = 'JSON';
    else if (packet.raw.includes(',')) detectedFormat = 'CSV';
    logs.push({ step: 'DETECT', status: 'OK', detail: `Pattern Matched: ${detectedFormat}` });

    // Step 3 & 4
    const normalizedResults: NormalizedResult[] = [];
    let hasCritical = false;

    Object.keys(packet.results).forEach(code => {
        const value = parseFloat(packet.results[code]);
        const ref = definition.analytes[code];
        let flag = 'NORMAL';

        if (value < ref.min) flag = 'LOW';
        if (value > ref.max) flag = 'HIGH';
        if (flag !== 'NORMAL') hasCritical = true;

        const visualMax = ref.max * 1.5;
        const percentage = Math.min((value / visualMax) * 100, 100);

        normalizedResults.push({
            name: ref.name,
            code: code,
            value: value.toFixed(ref.decimals),
            unit: ref.unit,
            range: `${ref.min} - ${ref.max}`,
            flag: flag,
            percentage: percentage
        });
    });

    logs.push({ step: 'NORMALIZE', status: 'OK', detail: `${normalizedResults.length} analytes mapped` });
    logs.push({ step: 'VALIDATE', status: hasCritical ? 'WARN' : 'OK', detail: hasCritical ? 'Abnormal values detected' : 'Within reference range' });

    return {
        id: packet.sampleId,
        device: definition.name,
        timestamp: new Date().toLocaleTimeString(),
        data: normalizedResults,
        status: hasCritical ? 'ATTENTION' : 'NORMAL',
        pipelineLogs: logs
    };
};

// --- 3. SUB-COMPONENTS ---

// --- 3. SUB-COMPONENTS ---

interface SidebarProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

const Navigation: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => (
    <div className="bg-white border-b border-slate-200 flex flex-col flex-shrink-0">
        {/* Top Row: Title, Description, and Actions */}
        <div className="flex items-center justify-between px-8 py-5 pb-1">
            <div>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                    {activeTab === 'dashboard' ? 'Device Simulator' : activeTab === 'logs' ? 'System Logs' : 'Device Registry'}
                </h2>
                <p className="text-xs text-slate-600 font-semibold mt-1">
                    {activeTab === 'dashboard' ? 'Digital Twin • Supabase Connected' : activeTab === 'logs' ? 'Audit Trail of Generated Packets' : 'Reference Ranges & Calibration'}
                </p>
            </div>

            <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                        <Server className="w-4 h-4" />
                    </div>
                    <div>
                        <div className="text-xs text-slate-400 font-medium">Supabase Connection</div>
                        <div className="text-sm font-bold text-emerald-600 flex items-center gap-1.5 mt-0.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            Active
                        </div>
                    </div>
                </div>

                <div className="h-8 w-px bg-slate-200"></div>

                <div className="hidden md:flex items-center px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-200 shadow-sm">
                    <FlaskConical className="w-3 h-3 mr-2" /> TEST MODE: ON
                </div>

                <button className="p-2 text-slate-500 hover:text-[#0d9488] transition-colors relative bg-white rounded-full shadow-sm border border-slate-200">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                </button>

                <div className="flex items-center gap-3 pl-4 border-l border-slate-300">
                    <div className="text-right hidden sm:block">
                        <div className="text-sm font-bold text-slate-800">Dr. Admin</div>
                        <div className="text-xs text-slate-600 font-medium">Lab Manager</div>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#ccfbf1] to-[#f0fdfa] border-2 border-white shadow-sm flex items-center justify-center text-[#0d9488] font-bold">
                        DA
                    </div>
                </div>
            </div>
        </div>

        {/* Bottom Row: Tabs */}
        <div className="px-8 mt-4 flex items-center gap-1">
            {[
                { id: 'dashboard', icon: LayoutDashboard, label: 'Simulator Hub' },
                { id: 'logs', icon: ScrollText, label: 'Pipeline Logs' },
                { id: 'settings', icon: Settings, label: 'Device Registry' }
            ].map(item => (
                <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-t-lg transition-all border-b-2 text-sm font-bold ${activeTab === item.id
                        ? 'bg-transparent text-[#0d9488] border-[#0d9488]'
                        : 'text-slate-500 border-transparent hover:text-slate-700 hover:border-slate-300'
                        }`}
                >
                    <item.icon className="w-4 h-4" />
                    <span className="tracking-wide">{item.label}</span>
                </button>
            ))}
        </div>
    </div>
);

interface StatsCardProps {
    icon: LucideIcon;
    color: 'brand' | 'emerald' | 'amber' | 'red';
    label: string;
    value: number;
}

const StatsCard: React.FC<StatsCardProps> = ({ icon: Icon, color, label, value }) => {
    const colorMap: Record<string, string> = {
        brand: 'text-[#14b8a6] bg-[#f0fdfa] border-[#ccfbf1]', // teal
        emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
        amber: 'text-amber-600 bg-amber-50 border-amber-100',
        red: 'text-red-600 bg-red-50 border-red-100',
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border border-slate-200 flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${colorMap[color].split(' ')[1]}`}>
                    <Icon className={`w-5 h-5 ${colorMap[color].split(' ')[0]}`} />
                </div>
                {label === 'Packets Decoded' && <span className="text-xs font-bold text-[#0d9488] bg-[#f0fdfa] px-2 py-1 rounded-full border border-[#ccfbf1]">+12%</span>}
                {label === 'Valid Formats' && <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">100%</span>}
            </div>
            <div className="text-slate-600 text-sm font-semibold">{label}</div>
            <div className="text-3xl font-bold text-slate-900 mt-1">{value}</div>
        </div>
    );
};

interface DeviceCardProps {
    name: string;
    protocol: string;
    color: DeviceConfig['color'];
    onRun: () => void;
    onInject?: () => void;
    machineState: MachineState;
}

const DeviceCard: React.FC<DeviceCardProps> = ({ name, protocol, color, onRun, onInject, machineState }) => {
    const isWarmedUp = machineState.uptime > 15;

    // Simplified color theme - mostly used for accents
    const accentColors: Record<string, string> = {
        brand: 'text-[#0d9488] bg-[#f0fdfa] border-[#ccfbf1]',
        purple: 'text-purple-700 bg-purple-50 border-purple-100',
        orange: 'text-orange-700 bg-orange-50 border-orange-100',
        emerald: 'text-emerald-700 bg-emerald-50 border-emerald-100',
        amber: 'text-amber-700 bg-amber-50 border-amber-100',
        red: 'text-red-700 bg-red-50 border-red-100'
    };
    const accent = accentColors[color];
    const buttonBase = color === 'brand' ? 'bg-[#0d9488] hover:bg-[#0f766e]' : color === 'purple' ? 'bg-purple-600 hover:bg-purple-700' : 'bg-orange-500 hover:bg-orange-600';

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col gap-4">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-slate-800 text-lg leading-tight">{name}</h3>
                    <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                            {protocol}
                        </span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border flex items-center gap-1 ${accent}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${color === 'brand' ? 'bg-[#0d9488]' : 'bg-current'} animate-pulse`}></span>
                            ONLINE
                        </span>
                    </div>
                </div>
            </div>

            {/* Hardware Status Compact */}
            <div className="flex items-center gap-3 text-xs text-slate-500 font-medium bg-slate-50 p-2 rounded-lg border border-slate-100">
                <div className="flex items-center gap-1.5">
                    <Timer className="w-3.5 h-3.5 text-slate-400" />
                    <span>{machineState.uptime}m uptime</span>
                </div>
                <div className="h-3 w-px bg-slate-200"></div>
                <div className="flex items-center gap-1.5">
                    <Thermometer className={`w-3.5 h-3.5 ${isWarmedUp ? 'text-slate-400' : 'text-amber-500'}`} />
                    <span className={!isWarmedUp ? 'text-amber-600 font-bold' : ''}>{machineState.temperature}°C</span>
                </div>
            </div>

            <div className="flex flex-col gap-2 mt-auto">
                <button
                    onClick={onRun}
                    className={`w-full py-2.5 text-white whitespace-nowrap font-bold text-sm rounded-lg shadow-sm active:scale-[0.98] flex items-center justify-center gap-2 transition-all ${buttonBase}`}
                >
                    <Play className="w-4 h-4 fill-current" /> Run Test
                </button>
                {onInject && (
                    <button
                        onClick={onInject}
                        className="w-full py-2 text-slate-600 hover:text-red-600 whitespace-nowrap bg-transparent hover:bg-red-50 font-semibold text-xs rounded-lg transition-colors border border-transparent hover:border-red-100"
                    >
                        {color === 'purple' ? 'Trigger Critical Result' : 'Inject Noise'}
                    </button>
                )}
            </div>
        </div>
    );
};

interface ResultCardProps {
    report: PipelineResult;
    packet: Packet;
}

const ResultCard: React.FC<ResultCardProps> = ({ report, packet }) => {
    const [showRaw, setShowRaw] = useState(false);
    const [showHex, setShowHex] = useState(false);

    const badgeClass = report.status === 'NORMAL'
        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
        : 'bg-red-100 text-red-800 border-red-200';

    return (
        <div className="bg-white p-0 rounded-xl animate-[slideIn_0.3s_ease-out_forwards] border border-slate-200 shadow-sm mb-4 overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-white">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#f0fdfa] border border-[#ccfbf1] flex items-center justify-center font-bold text-xs text-[#0d9488]">ID</div>
                    <div>
                        <div className="font-bold text-sm text-slate-900">{report.id}</div>
                        <div className="text-xs text-slate-600 font-medium flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {report.timestamp} • {report.device}
                        </div>
                    </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs border font-bold ${badgeClass} shadow-sm`}>
                    {report.status}
                </div>
            </div>

            {/* Pipeline Visualizer Steps */}
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200 text-xs overflow-x-auto">
                <div className="flex items-center gap-2 min-w-max">
                    <PipelineStep icon={Binary} label="RAW" color="slate" />
                    <div className="h-0.5 w-6 bg-slate-200"></div>
                    <PipelineStep icon={FileText} label="DECODE" color="blue" />
                    <div className="h-0.5 w-6 bg-slate-200"></div>
                    <PipelineStep icon={ScanSearch} label="DETECT" color="purple" />
                    <div className="h-0.5 w-6 bg-slate-200"></div>
                    <PipelineStep icon={TableProperties} label="NORM" color="indigo" />
                    <div className="h-0.5 w-6 bg-slate-200"></div>
                    <PipelineStep
                        icon={report.status === 'NORMAL' ? Check : AlertCircle}
                        label="VALID"
                        color={report.status === 'NORMAL' ? 'emerald' : 'red'}
                    />
                </div>
                <div className="ml-4 pl-4 border-l border-slate-200 text-right">
                    <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Stability</div>
                    <div className="font-mono text-xs text-slate-700 font-bold">{(1 / packet.meta.instability).toFixed(2)}x</div>
                </div>
            </div>

            {/* Results Table */}
            <div className="bg-white pt-2">
                {report.data.map((item, idx) => {
                    const isNormal = item.flag === 'NORMAL';
                    const isHigh = item.flag === 'HIGH';
                    const colorClass = isNormal ? 'text-slate-800' : isHigh ? 'text-red-700 font-bold' : 'text-amber-700 font-bold';
                    const barColor = isNormal ? 'bg-[#14b8a6]' : isHigh ? 'bg-red-500' : 'bg-amber-500';

                    return (
                        <div key={idx} className="grid grid-cols-12 gap-4 py-2 border-b border-slate-100 items-center last:border-0 hover:bg-slate-50/50 transition-colors px-4">
                            <div className="col-span-3 text-sm font-semibold text-slate-700">
                                {item.name} <span className="text-xs opacity-60 ml-1 font-normal text-slate-500">({item.code})</span>
                            </div>
                            <div className={`col-span-2 text-sm text-right font-mono ${colorClass}`}>{item.value}</div>
                            <div className="col-span-1 text-xs text-slate-500 font-medium">{item.unit}</div>
                            <div className="col-span-4 flex items-center">
                                <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                                    <div className={`h-full rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${item.percentage}%` }}></div>
                                </div>
                            </div>
                            <div className="col-span-2 text-xs text-right text-slate-500 font-mono flex flex-col justify-center">
                                <span>Ref: [{item.range}]</span>
                                {!isNormal && <span className="text-[9px] text-red-600 font-bold">OUT OF RANGE</span>}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Raw Toggle */}
            <div className="bg-slate-50 p-3 border-t border-slate-200 grid grid-cols-2 gap-4">
                <RawToggle
                    label="Raw Bytes (Hex)"
                    icon={Binary}
                    content={packet.hex}
                    isOpen={showHex}
                    onToggle={() => setShowHex(!showHex)}
                />
                <RawToggle
                    label="Decoded Payload"
                    icon={Code}
                    content={packet.raw}
                    isOpen={showRaw}
                    onToggle={() => setShowRaw(!showRaw)}
                />
            </div>
        </div>
    );
};

interface PipelineStepProps {
    icon: LucideIcon;
    label: string;
    color: 'slate' | 'blue' | 'purple' | 'indigo' | 'emerald' | 'red';
}

const PipelineStep: React.FC<PipelineStepProps> = ({ icon: Icon, label, color }) => {
    const colors: Record<string, string> = {
        slate: 'bg-slate-200 text-slate-600',
        blue: 'bg-blue-100 text-blue-700',
        purple: 'bg-purple-100 text-purple-700',
        indigo: 'bg-indigo-100 text-indigo-700',
        emerald: 'bg-emerald-100 text-emerald-700',
        red: 'bg-red-100 text-red-700'
    };
    return (
        <div className="flex flex-col items-center gap-1 group cursor-help" title={label}>
            <div className={`w-6 h-6 rounded flex items-center justify-center ${colors[color]}`}>
                <Icon className="w-3 h-3" />
            </div>
            <span className="font-bold text-[10px] text-slate-600">{label}</span>
        </div>
    );
};

interface RawToggleProps {
    label: string;
    icon: LucideIcon;
    content: string;
    isOpen: boolean;
    onToggle: () => void;
}

const RawToggle: React.FC<RawToggleProps> = ({ label, icon: Icon, content, isOpen, onToggle }) => (
    <div
        onClick={onToggle}
        className={`text-xs font-mono text-slate-600 break-all cursor-pointer hover:bg-slate-100 transition-colors rounded p-2 border ${isOpen ? 'bg-white shadow-sm border-slate-300' : 'border-transparent hover:border-slate-300'}`}
    >
        <div className="flex items-center gap-2 mb-1 uppercase tracking-wider font-bold text-[10px] text-slate-500">
            <Icon className="w-3 h-3" /> {label}
        </div>
        <div className={`${isOpen ? 'h-auto whitespace-pre-wrap' : 'h-6 overflow-hidden text-ellipsis whitespace-nowrap opacity-80'} font-medium`}>
            {content}
        </div>
    </div>
);

// --- 4. MAIN APP COMPONENT ---

export default function App() {
    const [activeTab, setActiveTab] = useState('dashboard');


    // Data State (Fetched from Supabase)
    const [devicesConfig, setDevicesConfig] = useState<DevicesConfigMap | null>(null); // Null indicates loading
    const [loadingError, setLoadingError] = useState<string | null>(null);

    // Hardware State (Simulation)
    const [machineState, setMachineState] = useState<MachineState>({
        uptime: 0,
        temperature: 21.5,
        calibrationStatus: 'OK'
    });

    const [stats, setStats] = useState({ total: 0, success: 0, abnormal: 0, errors: 0 });
    const [reports, setReports] = useState<ReportItem[]>([]);
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [isAnimating, setIsAnimating] = useState(false);

    // 1. Fetch Configuration from Supabase on Mount
    useEffect(() => {
        const loadConfig = async () => {
            try {
                const config = await deviceService.fetchDeviceConfig('LAB-001');
                setDevicesConfig(config);
            } catch (err) {
                console.error("Failed to fetch device config:", err);
                setLoadingError("Could not load device registry from Supabase.");
            }
        };
        loadConfig();
    }, []);

    // 2. Hardware Simulation Loop (Uptime & Temperature)
    useEffect(() => {
        const interval = setInterval(() => {
            setMachineState(prev => {
                const newUptime = prev.uptime + 1; // 1 tick = 1 "minute" of uptime for demo speed
                // Temperature warms up to operating temp (37C) over 30 mins
                const targetTemp = 37.0;
                const currentTemp = prev.temperature;
                const nextTemp = currentTemp < targetTemp
                    ? currentTemp + (Math.random() * 0.5)
                    : 37.0 + (Math.random() * 0.2 - 0.1); // jitter at operating temp

                return {
                    ...prev,
                    uptime: newUptime,
                    temperature: parseFloat(nextTemp.toFixed(1))
                };
            });
        }, 2000); // 2 seconds real time = 1 minute machine time
        return () => clearInterval(interval);
    }, []);



    // Settings Logic (Local override for testing, ideally syncs back to DB)
    const handleConfigChange = (deviceKey: string, analyteCode: string, field: string, value: string | number) => {
        if (!devicesConfig) return;
        setDevicesConfig(prev => {
            if (!prev) return null;
            return {
                ...prev,
                [deviceKey]: {
                    ...prev[deviceKey],
                    analytes: {
                        ...prev[deviceKey].analytes,
                        [analyteCode]: {
                            ...prev[deviceKey].analytes[analyteCode],
                            [field as keyof AnalyteConfig]: field === 'unit' ? value : parseFloat(String(value))
                        }
                    }
                }
            };
        });
    };

    // Run Test Logic
    const runTest = async (deviceKey: string, isAbnormal = false) => {
        if (!devicesConfig) return; // Guard against not loaded
        if (activeTab !== 'dashboard') setActiveTab('dashboard');
        setIsAnimating(true);

        // 1. Generate Packet (Local Logic)
        // Pass machine state for drift/instability calculation
        const packet = generatePacket(deviceKey, devicesConfig, isAbnormal, machineState);

        // 2. Simulate Network Delay
        await new Promise(r => setTimeout(r, 800));
        setIsAnimating(false);

        // 3. Process Pipeline
        const pipelineResult = executePipeline(packet, devicesConfig);

        // 4. Update State
        setReports(prev => [{ report: pipelineResult, packet }, ...prev]);
        setStats(prev => ({
            total: prev.total + 1,
            success: isAbnormal ? prev.success : prev.success + 1,
            abnormal: isAbnormal ? prev.abnormal + 1 : prev.abnormal,
            errors: prev.errors
        }));

        // Layer D: Update Temporal Consistency State
        // Store these results so the next run for this patient "remembers" them
        setMachineState(prev => {
            // Extract patient ID from the raw packet or meta (we need to parse it back or pass it out)
            // Since generatePacket returns a packet with `raw` string, we prefer to grab it from the logic we just ran.
            // But generatePacket is pure. Let's rely on the fact that if we want persistence, we should probably return the used patient profile too.
            // For now, let's parse the sample ID or just use a single "current simulated patient" since the UI is single-user.

            // Actually, `generatePacket` generated a random patient if none was preserved. 
            // To make "Same Patient" work, we should probably stick to one patient profile in the state 
            // or allow the user to "Switch Patient".
            // For this automated flow, let's just assume we want to track by the patient ID in the packet.
            // Fix: Use explicit patientId from the packet structure
            const patientID = packet.patientId || 'UNKNOWN_PATIENT';

            return {
                ...prev,
                previousResults: {
                    ...prev.previousResults,
                    [patientID]: {
                        ...(prev.previousResults?.[patientID] || {}),
                        ...packet.results
                    }
                }
            };
        });

        setLogs(prev => [
            {
                timestamp: new Date().toLocaleTimeString(),
                device: devicesConfig[deviceKey].name,
                sampleId: packet.sampleId,
                format: devicesConfig[deviceKey].type,
                status: isAbnormal ? 'Warning' : 'Success',
                size: packet.raw.length + ' bytes'
            },
            ...prev
        ]);
    };

    const clearLogs = () => setLogs([]);

    // Loading State
    if (!devicesConfig && !loadingError) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#F8FAFC] text-slate-500 font-sans flex-col gap-4">
                <div className="w-8 h-8 border-4 border-brand-200 border-t-[#0d9488] rounded-full animate-spin"></div>
                <p className="text-sm font-semibold">Connecting to LabSphere Device Registry...</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen bg-[#F8FAFC] font-sans overflow-hidden">
            <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />

            <main className="flex-1 flex flex-col relative overflow-hidden bg-[#F5F9FA]">
                {/* Content Views */}
                <div className="flex-1 overflow-auto p-8 relative">

                    {/* DASHBOARD VIEW */}
                    {activeTab === 'dashboard' && (
                        <div className="space-y-8 animate-[slideIn_0.3s_ease-out]">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <StatsCard icon={Binary} color="brand" label="Packets Decoded" value={stats.total} />
                                <StatsCard icon={CheckCircle2} color="emerald" label="Valid Formats" value={stats.success} />
                                <StatsCard icon={AlertTriangle} color="amber" label="Abnormal Flags" value={stats.abnormal} />
                                <StatsCard icon={XCircle} color="red" label="Decoding Errors" value={stats.errors} />
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-[600px]">
                                <div className="lg:col-span-1 space-y-6">
                                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                        <Cpu className="w-5 h-5 text-[#0d9488]" /> Active Simulators
                                    </h3>
                                    {devicesConfig && devicesConfig['CBC'] && (
                                        <DeviceCard
                                            name={devicesConfig['CBC'].name} protocol="HL7 v2.5" color="brand"
                                            machineState={machineState}
                                            onRun={() => runTest('CBC', false)}
                                            onInject={() => runTest('CBC', true)}
                                        />
                                    )}
                                    {devicesConfig && devicesConfig['BIO'] && (
                                        <DeviceCard
                                            name={devicesConfig['BIO'].name} protocol="JSON/REST" color="purple"
                                            machineState={machineState}
                                            onRun={() => runTest('BIO', false)}
                                            onInject={() => runTest('BIO', true)}
                                        />
                                    )}
                                    {devicesConfig && devicesConfig['ELISA'] && (
                                        <DeviceCard
                                            name={devicesConfig['ELISA'].name} protocol="CSV/Serial" color="orange"
                                            machineState={machineState}
                                            onRun={() => runTest('ELISA', false)}
                                        />
                                    )}
                                </div>

                                <div className="lg:col-span-2 flex flex-col gap-6">
                                    {/* Animation Panel */}
                                    <div className="h-28 bg-white rounded-2xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border border-slate-200 flex items-center px-12 relative overflow-hidden">
                                        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(#0f3c42 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                                        <div className="relative z-10 flex flex-col items-center gap-3">
                                            <div className="w-12 h-12 rounded-xl bg-white border-2 border-slate-200 shadow-md flex items-center justify-center">
                                                <HardDrive className="text-slate-700 w-6 h-6" />
                                            </div>
                                            <span className="text-xs text-slate-600 uppercase font-bold tracking-wider">Machine Out</span>
                                        </div>
                                        <div className="flex-1 h-1 bg-slate-200 mx-6 relative rounded-full overflow-hidden">
                                            {isAnimating && (
                                                <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-[#14b8a6] rounded-full shadow-[0_0_15px_rgba(20,184,166,0.6)] border-2 border-white animate-[slideIn_0.8s_ease-in-out_forwards] left-0 transition-all"></div>
                                            )}
                                        </div>
                                        <div className="relative z-10 flex flex-col items-center gap-3">
                                            <div className="w-12 h-12 rounded-xl bg-[#f0fdfa] border-2 border-[#ccfbf1] shadow-md flex items-center justify-center">
                                                <ServerCog className="text-[#0d9488] w-6 h-6" />
                                            </div>
                                            <span className="text-xs text-[#0f3c42] uppercase font-bold tracking-wider">Parsing Engine</span>
                                        </div>
                                    </div>

                                    {/* Results Feed */}
                                    <div className="flex-1 bg-white rounded-2xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border border-slate-200 flex flex-col overflow-hidden min-h-[400px]">
                                        <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-white">
                                            <div>
                                                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                                    <Activity className="w-5 h-5 text-[#14b8a6]" /> Pipeline Process Logs
                                                </h3>
                                                <p className="text-xs text-slate-500 mt-0.5 font-medium">Real-time normalization & validation flow</p>
                                            </div>
                                            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                                                <span className="w-2 h-2 bg-green-500 rounded-full inline-block mr-1"></span> System Ready
                                            </span>
                                        </div>
                                        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30">
                                            {reports.length === 0 ? (
                                                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 border border-slate-200">
                                                        <Workflow className="w-8 h-8 opacity-50 text-slate-500" />
                                                    </div>
                                                    <p className="text-sm font-bold text-slate-500">No data pipeline activity</p>
                                                    <p className="text-xs opacity-80 mt-1 font-medium">Initiate a test to see the flow: Bytes &rarr; Insights</p>
                                                </div>
                                            ) : (
                                                reports.map((item, idx) => (
                                                    <ResultCard key={item.packet.sampleId + idx} report={item.report} packet={item.packet} />
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* SETTINGS VIEW */}
                    {activeTab === 'settings' && (
                        <div className="max-w-5xl mx-auto w-full animate-[slideIn_0.3s_ease-out]">
                            <div className="bg-white rounded-2xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border border-slate-200 overflow-hidden">
                                <div className="p-8 border-b border-slate-200">
                                    <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                                        <Settings2 className="w-6 h-6 text-[#0d9488]" /> Device Configuration
                                    </h3>
                                    <p className="text-slate-600 font-medium mt-2">Modify analyte reference ranges and machine parameters.</p>
                                </div>
                                <SettingsForm config={devicesConfig} onUpdate={handleConfigChange} />
                            </div>
                        </div>
                    )}

                    {/* LOGS VIEW */}
                    {activeTab === 'logs' && (
                        <div className="h-full flex flex-col animate-[slideIn_0.3s_ease-out]">
                            <div className="bg-white rounded-2xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] border border-slate-200 overflow-hidden flex flex-col h-full">
                                <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900">Transmission Logs</h3>
                                        <p className="text-sm text-slate-600 font-medium">Historical record of all simulated packets</p>
                                    </div>
                                    <button onClick={clearLogs} className="text-sm text-red-600 hover:text-red-700 font-bold px-4 py-2 rounded hover:bg-red-50 transition-colors border border-transparent hover:border-red-200">
                                        Clear History
                                    </button>
                                </div>
                                <div className="overflow-auto flex-1">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 sticky top-0">
                                            <tr>
                                                <th className="px-6 py-3">Timestamp</th>
                                                <th className="px-6 py-3">Device</th>
                                                <th className="px-6 py-3">Sample ID</th>
                                                <th className="px-6 py-3">Format</th>
                                                <th className="px-6 py-3">Status</th>
                                                <th className="px-6 py-3 text-right">Raw Size</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {logs.length === 0 ? (
                                                <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-500 font-medium">No logs generated yet. Run a simulation.</td></tr>
                                            ) : (
                                                logs.map((log, idx) => (
                                                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                                        <td className="px-6 py-3 font-mono text-xs text-slate-700 font-medium">{log.timestamp}</td>
                                                        <td className="px-6 py-3 font-bold text-slate-800">{log.device}</td>
                                                        <td className="px-6 py-3 font-mono text-xs text-slate-600">{log.sampleId}</td>
                                                        <td className="px-6 py-3"><span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs font-bold border border-slate-200">{log.format}</span></td>
                                                        <td className={`px-6 py-3 font-bold text-xs ${log.status === 'Success' ? 'text-emerald-700' : 'text-amber-700'}`}>{log.status}</td>
                                                        <td className="px-6 py-3 text-right font-mono text-xs text-slate-600">{log.size}</td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </main>

            <style jsx global>{`
        @keyframes slideIn {
            from { transform: translateY(10px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
        </div>
    );
}

// --- 5. SETTINGS FORM COMPONENT (Extracted for readability) ---

// --- 5. SETTINGS FORM COMPONENT (Extracted for readability) ---

interface SettingsFormProps {
    config: DevicesConfigMap | null;
    onUpdate: (deviceKey: string, analyteCode: string, field: string, value: string | number) => void;
}

const SettingsForm: React.FC<SettingsFormProps> = ({ config, onUpdate }) => {
    const [selectedDevice, setSelectedDevice] = useState('CBC');

    const theme: Record<string, { bg: string; text: string }> = {
        CBC: { bg: 'bg-[#f0fdfa]', text: 'text-[#0d9488]' },
        BIO: { bg: 'bg-purple-50', text: 'text-purple-700' },
        ELISA: { bg: 'bg-orange-50', text: 'text-orange-700' }
    };

    if (!config) return null;

    const device = config[selectedDevice];

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 min-h-[500px]">
            <div className="bg-slate-50 border-r border-slate-200 p-4 space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-2 mb-2 block">Select Device</label>
                {Object.keys(config).map(key => (
                    <button
                        key={key}
                        onClick={() => setSelectedDevice(key)}
                        className={`w-full text-left px-4 py-3 rounded-lg flex items-center justify-between hover:bg-white hover:shadow-sm border transition-all group ${selectedDevice === key ? 'bg-white shadow-sm border-slate-200' : 'border-transparent hover:border-slate-200'}`}
                    >
                        <span className="font-bold text-slate-700">{config[key].name}</span>
                        <span className={`text-xs px-2 py-0.5 rounded font-bold ${selectedDevice === key ? (theme[key] ? theme[key].bg + ' ' + theme[key].text : 'bg-slate-200 text-slate-600') : 'bg-slate-200 text-slate-600 group-hover:bg-slate-100'}`}>
                            {config[key].type}
                        </span>
                    </button>
                ))}
            </div>

            <div className="col-span-2 p-8 space-y-6">
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Device Name</label>
                    <input type="text" readOnly value={device.name} className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-slate-50 font-bold text-slate-500 shadow-sm cursor-not-allowed" />
                </div>

                <div>
                    <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-bold text-slate-700">Analytes Configuration</label>
                        <span className="text-xs text-slate-500 font-semibold bg-slate-100 px-2 py-1 rounded border border-slate-200">Changes auto-save</span>
                    </div>
                    <div className="space-y-3">
                        {Object.entries(device.analytes).map(([code, data]) => (
                            <div key={code} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-sm transition-all group hover:border-slate-300">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="font-bold text-slate-800 flex items-center gap-2">
                                        <span className="bg-slate-200 text-slate-700 px-1.5 rounded text-xs font-mono border border-slate-300">{code}</span>
                                        {data.name}
                                    </div>
                                    <span className="text-xs text-slate-500 font-medium">Decimal: {data.decimals}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Min Ref</label>
                                        <input
                                            type="number" step="0.1" value={data.min}
                                            onChange={(e) => onUpdate(selectedDevice, code, 'min', e.target.value)}
                                            className="w-full px-2 py-1.5 rounded border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-[#2dd4bf] text-slate-900 font-medium bg-white focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Max Ref</label>
                                        <input
                                            type="number" step="0.1" value={data.max}
                                            onChange={(e) => onUpdate(selectedDevice, code, 'max', e.target.value)}
                                            className="w-full px-2 py-1.5 rounded border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-[#2dd4bf] text-slate-900 font-medium bg-white focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 block">Unit</label>
                                        <input
                                            type="text" value={data.unit}
                                            onChange={(e) => onUpdate(selectedDevice, code, 'unit', e.target.value)}
                                            className="w-full px-2 py-1.5 rounded border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-[#2dd4bf] text-slate-900 font-medium bg-white focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
