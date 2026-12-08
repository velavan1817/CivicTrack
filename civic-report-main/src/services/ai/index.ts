import type { Report } from '../../types';

export const classifyIssue = async (_description: string, _imageUrl?: string) => {
  // Mock Gemini Analysis
  return {
    category: 'Pothole',
    confidenceScore: 94,
    summary: 'Large pothole detected which poses significant risk to vehicles.'
  };
};

export const calculateSeverity = async () => {
  return {
    priorityScore: 83, // out of 100
    priorityLevel: 'CRITICAL',
    details: {
      safetyRisk: 90,
      peopleAffected: 80,
      locationRisk: 85,
      duration: 60
    }
  };
};

export const recommendDepartment = async (category: string) => {
  const mapping: Record<string, string> = {
    'Pothole': 'Road Maintenance',
    'Garbage': 'Sanitation Department',
    'Water leakage': 'Water Department',
    'Broken streetlight': 'Electrical Department',
  };
  
  return {
    department: mapping[category] || 'General Maintenance',
    confidence: 91
  };
};

export const detectDuplicate = async (_existingReports: Report[]) => {
  // Mock detection: If there's a nearby report, simulate finding a duplicate.
  return {
    isDuplicate: true,
    possibleDuplicateId: '#CIV-1042',
    distanceMeters: 38,
    similarity: 92
  };
};

export const verifyResolution = async (_beforeImage: string, _afterImage: string) => {
  return {
    resolutionConfidence: 94,
    isResolved: true
  };
};

export const generatePrediction = async (_ward: string) => {
  return {
    riskScore: 82,
    prediction: 'High probability of drainage complaints',
    reason: 'Historical increase during heavy rainfall',
    category: 'Drainage'
  };
};
