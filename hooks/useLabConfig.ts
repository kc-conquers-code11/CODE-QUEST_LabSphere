// src/hooks/useLabConfig.ts
import { useState } from 'react';

export type Analyte = {
  name: string;
  unit: string;
  min: number;
  max: number;
  decimals: number;
};

export type Device = {
  id: string;
  name: string;
  type: 'HL7' | 'JSON' | 'CSV';
  analytes: Record<string, Analyte>;
};

// Initial Data from your HTML
const INITIAL_DATA: Record<string, Device> = {
  CBC: {
    id: 'sysmex-xn-1000',
    name: 'Sysmex XN',
    type: 'HL7',
    analytes: {
      WBC: { name: 'White Blood Cell', unit: '10^3/µL', min: 4.0, max: 10.0, decimals: 2 },
      RBC: { name: 'Red Blood Cell', unit: '10^6/µL', min: 4.5, max: 5.9, decimals: 2 },
      HGB: { name: 'Hemoglobin', unit: 'g/dL', min: 13.5, max: 17.5, decimals: 1 },
      HCT: { name: 'Hematocrit', unit: '%', min: 41, max: 50, decimals: 1 },
      PLT: { name: 'Platelets', unit: '10^3/µL', min: 150, max: 400, decimals: 0 }
    }
  },
  BIO: {
    id: 'cobas-8000',
    name: 'Roche Cobas',
    type: 'JSON',
    analytes: {
      GLU: { name: 'Glucose', unit: 'mg/dL', min: 70, max: 99, decimals: 0 },
      CREA: { name: 'Creatinine', unit: 'mg/dL', min: 0.7, max: 1.3, decimals: 2 },
      ALT: { name: 'Alanine Aminotransferase', unit: 'U/L', min: 7, max: 55, decimals: 0 },
      AST: { name: 'Aspartate Aminotransferase', unit: 'U/L', min: 8, max: 48, decimals: 0 },
      CHOL: { name: 'Total Cholesterol', unit: 'mg/dL', min: 125, max: 200, decimals: 0 }
    }
  },
  ELISA: {
    id: 'biorad-reader',
    name: 'Bio-Rad Reader',
    type: 'CSV',
    analytes: {
      TSH: { name: 'Thyroid Stimulating Hormone', unit: 'mIU/L', min: 0.4, max: 4.0, decimals: 3 },
      FT4: { name: 'Free T4', unit: 'ng/dL', min: 0.8, max: 1.8, decimals: 2 }
    }
  }
};

export const useLabConfig = () => {
  const [devices, setDevices] = useState(INITIAL_DATA);
  const [selectedKey, setSelectedKey] = useState<string>('CBC');

  const updateDeviceName = (name: string) => {
    setDevices(prev => ({
      ...prev,
      [selectedKey]: { ...prev[selectedKey], name }
    }));
  };

  const updateAnalyte = (code: string, field: keyof Analyte, value: string | number) => {
    setDevices(prev => {
      const device = prev[selectedKey];
      const analyte = device.analytes[code];
      
      // Handle number conversion for min/max
      const cleanValue = (field === 'min' || field === 'max') ? parseFloat(value as string) : value;

      return {
        ...prev,
        [selectedKey]: {
          ...device,
          analytes: {
            ...device.analytes,
            [code]: { ...analyte, [field]: cleanValue }
          }
        }
      };
    });
  };

  return {
    devices,
    selectedKey,
    setSelectedKey,
    currentDevice: devices[selectedKey],
    updateDeviceName,
    updateAnalyte
  };
};