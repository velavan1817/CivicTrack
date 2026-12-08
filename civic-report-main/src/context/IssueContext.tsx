import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type IssuePriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type IssueStatus = 'pending' | 'in-progress' | 'resolved' | 'reopened';

export interface CivicIssue {
  id: string;
  title: string;
  description: string;
  category: string;
  categoryId: string;
  ward: string;
  address: string;
  coords?: { lat: number; lng: number } | null;
  priority: IssuePriority;
  priorityScore: number;
  status: IssueStatus;
  slaHours: number;
  reportedBy: string;
  reportedByEmail?: string;
  assignedOfficer: string;
  department: string;
  aiConfidence: number;
  beforePhoto?: string | null;
  afterPhoto?: string | null;
  officerNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NewIssueInput {
  title: string;
  description: string;
  category: string;
  categoryId: string;
  ward: string;
  address: string;
  coords?: { lat: number; lng: number } | null;
  beforePhoto?: string | null;
  reportedBy: string;
  reportedByEmail?: string;
}

interface IssueContextType {
  issues: CivicIssue[];
  addIssue: (input: NewIssueInput) => CivicIssue;
  updateIssueStatus: (
    id: string,
    status: IssueStatus,
    extras?: { afterPhoto?: string | null; officerNotes?: string; assignedOfficer?: string; priority?: IssuePriority }
  ) => void;
  deleteIssue: (id: string) => void;
  assignOfficer: (id: string, officerName: string) => void;
  updatePriority: (id: string, priority: IssuePriority) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'civictrack_live_issues_v1';
const CHANNEL_NAME = 'civictrack_issues_sync';

const initialIssues: CivicIssue[] = [
  {
    id: 'CIV-1042',
    title: 'Large pothole near college gate',
    description: 'Pothole depth approx 1.5 feet on the main vehicular transit corridor. Immediate hot-mix asphalt patching required.',
    category: 'Pothole & Roads',
    categoryId: 'pothole',
    ward: 'Ward 12, West Zone',
    address: 'Main College Road, Ward 12, West Zone',
    coords: { lat: 12.9716, lng: 77.5946 },
    priority: 'CRITICAL',
    priorityScore: 93,
    status: 'in-progress',
    slaHours: 4,
    reportedBy: 'Demo Citizen',
    reportedByEmail: 'citizen@demo.com',
    assignedOfficer: 'Officer Raj Kumar',
    department: 'Road Maintenance',
    aiConfidence: 96,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: 'CIV-1088',
    title: 'Broken streetlight on main road',
    description: 'Complete blackout of 3 consecutive lamp posts near the pedestrian crossing. Transformer check required.',
    category: 'Street Lighting',
    categoryId: 'streetlight',
    ward: 'Ward 18, North Zone',
    address: 'MG Main Avenue, Ward 18, North Zone',
    coords: { lat: 12.985, lng: 77.605 },
    priority: 'HIGH',
    priorityScore: 81,
    status: 'pending',
    slaHours: 12,
    reportedBy: 'Demo Citizen',
    reportedByEmail: 'citizen@demo.com',
    assignedOfficer: 'Officer Priya Singh',
    department: 'Electrical Department',
    aiConfidence: 94,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    id: 'CIV-1033',
    title: 'Overflowing garbage bin near park',
    description: 'Secondary waste container over capacity causing sidewalk blockage. Compactor truck dispatch needed.',
    category: 'Garbage & Waste',
    categoryId: 'garbage',
    ward: 'Ward 7, Central Zone',
    address: 'Central Park Gate 2, Ward 7, Central Zone',
    coords: { lat: 12.965, lng: 77.585 },
    priority: 'MEDIUM',
    priorityScore: 64,
    status: 'resolved',
    slaHours: 24,
    reportedBy: 'Demo Citizen',
    reportedByEmail: 'citizen@demo.com',
    assignedOfficer: 'Officer Anil Verma',
    department: 'Sanitation Department',
    aiConfidence: 95,
    officerNotes: 'Cleared overflow and sanitized perimeter.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: 'CIV-1005',
    title: 'Open manhole — urgent safety risk',
    description: 'Uncovered stormwater manhole on pedestrian lane near school crossing.',
    category: 'Open Manhole',
    categoryId: 'manhole',
    ward: 'Ward 4, South Zone',
    address: 'School Cross Lane, Ward 4, South Zone',
    coords: { lat: 12.955, lng: 77.595 },
    priority: 'CRITICAL',
    priorityScore: 97,
    status: 'pending',
    slaHours: 2,
    reportedBy: 'Demo Citizen',
    reportedByEmail: 'citizen@demo.com',
    assignedOfficer: 'Officer Raj Kumar',
    department: 'Drainage & Safety',
    aiConfidence: 98,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
  },
];

export function analyzeIssueText(categoryId: string, description: string, title: string): {
  priority: IssuePriority;
  priorityScore: number;
  slaHours: number;
  department: string;
  assignedOfficer: string;
  aiConfidence: number;
} {
  const combined = `${title} ${description}`.toLowerCase();

  const departmentMap: Record<string, { dept: string; officer: string; baseScore: number }> = {
    manhole: { dept: 'Drainage & Safety', officer: 'Officer Raj Kumar', baseScore: 92 },
    water: { dept: 'Water Works', officer: 'Officer Priya Singh', baseScore: 82 },
    pothole: { dept: 'Road Maintenance', officer: 'Officer Raj Kumar', baseScore: 76 },
    drainage: { dept: 'Stormwater & Drainage', officer: 'Officer Anil Verma', baseScore: 80 },
    streetlight: { dept: 'Electrical Department', officer: 'Officer Priya Singh', baseScore: 70 },
    tree: { dept: 'Parks & Emergency', officer: 'Officer Anil Verma', baseScore: 78 },
    garbage: { dept: 'Sanitation Department', officer: 'Officer Anil Verma', baseScore: 60 },
    other: { dept: 'General Municipal Cell', officer: 'Officer Raj Kumar', baseScore: 55 },
  };

  const base = departmentMap[categoryId] || departmentMap.other;
  let score = base.baseScore;

  if (/urgent|danger|critical|accident|school|hospital|burst|open|flood|collapse|electric|shock/i.test(combined)) {
    score = Math.min(99, score + 14);
  } else if (/deep|major|large|broken|blocked|leak|overflow|dark/i.test(combined)) {
    score = Math.min(95, score + 7);
  }

  let priority: IssuePriority = 'MEDIUM';
  let slaHours = 24;
  if (score >= 88) {
    priority = 'CRITICAL';
    slaHours = 4;
  } else if (score >= 74) {
    priority = 'HIGH';
    slaHours = 12;
  } else if (score >= 50) {
    priority = 'MEDIUM';
    slaHours = 24;
  } else {
    priority = 'LOW';
    slaHours = 48;
  }

  return {
    priority,
    priorityScore: score,
    slaHours,
    department: base.dept,
    assignedOfficer: base.officer,
    aiConfidence: Math.min(99, 91 + (description.length > 40 ? 6 : 3)),
  };
}

const IssueContext = createContext<IssueContextType | null>(null);

export const IssueProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [issues, setIssues] = useState<CivicIssue[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return initialIssues;
  });

  const persistAndBroadcast = useCallback((next: CivicIssue[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel(CHANNEL_NAME);
        bc.postMessage(next);
        bc.close();
      }
    } catch {
      // ignore storage quota errors
    }
  }, []);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setIssues(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleStorage);

    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(CHANNEL_NAME);
      bc.onmessage = (ev) => {
        if (Array.isArray(ev.data)) {
          setIssues(ev.data);
        }
      };
    }

    return () => {
      window.removeEventListener('storage', handleStorage);
      bc?.close();
    };
  }, []);

  const addIssue = useCallback((input: NewIssueInput): CivicIssue => {
    const analysis = analyzeIssueText(input.categoryId, input.description, input.title);
    const now = new Date().toISOString();
    const newIssue: CivicIssue = {
      id: `CIV-${Math.floor(1100 + Math.random() * 8899)}`,
      title: input.title.trim() || `${input.category} issue`,
      description: input.description.trim(),
      category: input.category,
      categoryId: input.categoryId,
      ward: input.ward.trim() || 'Ward 12, Civic Zone',
      address: input.address.trim(),
      coords: input.coords ?? null,
      priority: analysis.priority,
      priorityScore: analysis.priorityScore,
      status: 'pending',
      slaHours: analysis.slaHours,
      reportedBy: input.reportedBy,
      reportedByEmail: input.reportedByEmail,
      assignedOfficer: analysis.assignedOfficer,
      department: analysis.department,
      aiConfidence: analysis.aiConfidence,
      beforePhoto: input.beforePhoto ?? null,
      createdAt: now,
      updatedAt: now,
    };

    setIssues(prev => {
      const next = [newIssue, ...prev];
      persistAndBroadcast(next);
      return next;
    });
    return newIssue;
  }, [persistAndBroadcast]);

  const updateIssueStatus = useCallback((
    id: string,
    status: IssueStatus,
    extras?: { afterPhoto?: string | null; officerNotes?: string; assignedOfficer?: string; priority?: IssuePriority }
  ) => {
    setIssues(prev => {
      const next = prev.map(issue =>
        issue.id === id
          ? {
              ...issue,
              status,
              afterPhoto: extras?.afterPhoto !== undefined ? extras.afterPhoto : issue.afterPhoto,
              officerNotes: extras?.officerNotes !== undefined ? extras.officerNotes : issue.officerNotes,
              assignedOfficer: extras?.assignedOfficer !== undefined ? extras.assignedOfficer : issue.assignedOfficer,
              priority: extras?.priority !== undefined ? extras.priority : issue.priority,
              updatedAt: new Date().toISOString(),
            }
          : issue
      );
      persistAndBroadcast(next);
      return next;
    });
  }, [persistAndBroadcast]);

  const assignOfficer = useCallback((id: string, officerName: string) => {
    setIssues(prev => {
      const next = prev.map(issue =>
        issue.id === id
          ? { ...issue, assignedOfficer: officerName, updatedAt: new Date().toISOString() }
          : issue
      );
      persistAndBroadcast(next);
      return next;
    });
  }, [persistAndBroadcast]);

  const updatePriority = useCallback((id: string, priority: IssuePriority) => {
    const slaMap: Record<IssuePriority, number> = { CRITICAL: 4, HIGH: 12, MEDIUM: 24, LOW: 48 };
    const scoreMap: Record<IssuePriority, number> = { CRITICAL: 95, HIGH: 80, MEDIUM: 62, LOW: 40 };
    setIssues(prev => {
      const next = prev.map(issue =>
        issue.id === id
          ? {
              ...issue,
              priority,
              slaHours: slaMap[priority],
              priorityScore: scoreMap[priority],
              updatedAt: new Date().toISOString(),
            }
          : issue
      );
      persistAndBroadcast(next);
      return next;
    });
  }, [persistAndBroadcast]);

  const deleteIssue = useCallback((id: string) => {
    setIssues(prev => {
      const next = prev.filter(issue => issue.id !== id);
      persistAndBroadcast(next);
      return next;
    });
  }, [persistAndBroadcast]);

  const resetDemoData = useCallback(() => {
    setIssues(initialIssues);
    persistAndBroadcast(initialIssues);
  }, [persistAndBroadcast]);

  return (
    <IssueContext.Provider value={{ issues, addIssue, updateIssueStatus, deleteIssue, assignOfficer, updatePriority, resetDemoData }}>
      {children}
    </IssueContext.Provider>
  );
};

export const useIssues = () => {
  const ctx = useContext(IssueContext);
  if (!ctx) throw new Error('useIssues must be used within IssueProvider');
  return ctx;
};
