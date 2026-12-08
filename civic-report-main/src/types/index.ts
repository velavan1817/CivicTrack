import type { UserRole } from '../context/AuthContext';

export interface UserData {
  uid: string;
  name: string;
  email: string | null;
  phone?: string;
  role: UserRole;
  language: string;
  createdAt: string;
}

export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type IssueStatus = 'Reported' | 'Assigned' | 'In Progress' | 'Resolved' | 'Reopened';

export interface Report {
  id: string; // Document ID
  title: string;
  description: string;
  category: string;
  aiCategory?: string;
  aiConfidence?: number;
  severityScore?: number;
  priority?: PriorityLevel;
  status: IssueStatus;
  latitude: number;
  longitude: number;
  address: string;
  ward: string;
  department?: string;
  reportedBy: string; // User ID
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  masterIncidentId?: string;
  isDuplicate: boolean;
  duplicateProbability?: number;
  supportCount: number;
  slaDeadline?: string;
  assignedOfficer?: string; // User ID
}

export interface MasterIncident {
  id: string;
  title: string;
  category: string;
  description: string;
  latitude: number;
  longitude: number;
  ward: string;
  severityScore: number;
  priority: PriorityLevel;
  status: IssueStatus;
  department: string;
  supportCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ResolutionEvidence {
  id: string;
  incidentId: string;
  beforeImage: string;
  afterImage: string;
  aiVerificationScore: number;
  officerId: string;
  createdAt: string;
  citizenConfirmed?: boolean;
  citizenFeedback?: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}
