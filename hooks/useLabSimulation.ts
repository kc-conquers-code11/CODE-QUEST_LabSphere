import { useState, useCallback } from 'react';

// Types for your data
export type LogEntry = {
    timestamp: string;
    device: string;
    sampleId: string;
    format: string;
    status: 'Success' | 'Warning' | 'Error';
    size: string;
};

export type ResultItem = {
    name: string;
    code: string;
    value: string;
    unit: string;
    range: string;
    flag: 'NORMAL' | 'LOW' | 'HIGH';
    percentage: number;
};

export type Report = {
    id: string;
    device: string;
    timestamp: string;
    status: 'NORMAL' | 'ATTENTION';
    rawHex: string;
    rawPayload: string;
    data: ResultItem[];
};

export const useLabSimulation = () => {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [reports, setReports] = useState<Report[]>([]);
    const [stats, setStats] = useState({ total: 0, success: 0, abnormal: 0, errors: 0 });
    const [isAnimating, setIsAnimating] = useState(false);

    // Helper: Gaussian Random for realistic data
    const randomGaussian = (mean: number, range: number) => {
        const u = 1 - Math.random();
        const v = Math.random();
        const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
        return z * (range / 6) + mean;
    };

    const runTest = useCallback((deviceType: 'CBC' | 'BIO' | 'ELISA', isAbnormal: boolean) => {
        setIsAnimating(true);

        // 1. Simulate Network Delay
        setTimeout(() => {
            setIsAnimating(false);

            const sampleId = "SID-" + Math.floor(Math.random() * 100000);
            const timestamp = new Date().toLocaleTimeString();
            let deviceName = "";
            const results: ResultItem[] = [];
            let hasIssue = false;



            // 2. Generate Data based on Device Type
            if (deviceType === 'CBC') {
                deviceName = "Sysmex XN";
                const analytes = [
                    { code: 'WBC', name: 'White Blood Cell', min: 4.0, max: 10.0, unit: '10^3/µL' },
                    { code: 'HGB', name: 'Hemoglobin', min: 13.5, max: 17.5, unit: 'g/dL' },
                    { code: 'PLT', name: 'Platelets', min: 150, max: 400, unit: '10^3/µL' },
                ];

                analytes.forEach(a => {
                    let val = randomGaussian((a.min + a.max) / 2, a.max - a.min);
                    if (isAbnormal && Math.random() > 0.5) val = val * (Math.random() > 0.5 ? 1.5 : 0.5);

                    let flag: 'NORMAL' | 'LOW' | 'HIGH' = 'NORMAL';
                    if (val < a.min) flag = 'LOW';
                    if (val > a.max) flag = 'HIGH';
                    if (flag !== 'NORMAL') hasIssue = true;

                    results.push({
                        ...a,
                        value: val.toFixed(1),
                        range: `${a.min}-${a.max}`,
                        flag,
                        percentage: Math.min((val / (a.max * 1.5)) * 100, 100)
                    });
                });
            }

            // ... (Add BIO/ELISA logic similar to above if needed)

            // 3. Update State
            const newReport: Report = {
                id: sampleId,
                device: deviceName,
                timestamp,
                status: hasIssue ? 'ATTENTION' : 'NORMAL',
                rawHex: "4D 53 48 7C 5E 7E 5C 26 7C 53 79 73 6D", // Mock Hex
                rawPayload: `MSH|^~\\&|${deviceName}|LAB|...`,
                data: results
            };

            setReports(prev => [newReport, ...prev]);
            setStats(prev => ({
                total: prev.total + 1,
                success: prev.success + (hasIssue ? 0 : 1),
                abnormal: prev.abnormal + (hasIssue ? 1 : 0),
                errors: prev.errors
            }));

            setLogs(prev => [{
                timestamp,
                device: deviceName,
                sampleId,
                format: deviceType === 'CBC' ? 'HL7' : 'JSON',
                status: hasIssue ? 'Warning' : 'Success',
                size: '245 bytes'
            }, ...prev]);

        }, 1500); // 1.5s delay for animation
    }, []);

    const clearLogs = useCallback(() => {
        setLogs([]);
    }, []);

    return { runTest, logs, reports, stats, isAnimating, setLogs, clearLogs };
};