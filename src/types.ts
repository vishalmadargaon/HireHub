export type CandidateStatus = 'Applied' | 'Shortlisted' | 'Interview' | 'Selected' | 'Rejected' | 'Archived';

export interface InterviewDetails {
  date?: string;
  time?: string;
  interviewer?: string;
  round?: 'Screening' | 'Technical Round 1' | 'Technical Round 2' | 'System Design' | 'HR & Culture';
  notes?: string;
  meetingLink?: string;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  experience: string; // e.g., "Fresher", "2 yrs", "5+ yrs"
  skills: string[];
  education: string;
  projects: string;
  resumeUrl: string;
  resumeFileName?: string;
  status: CandidateStatus;
  appliedDate: string;
  avatarUrl?: string;
  location?: string;
  tags?: string[];
  interviewDetails?: InterviewDetails;
  interviewFeedback?: string;
  rating?: number; // 1 to 5
}

export type SortField = 'name' | 'appliedDate' | 'experience' | 'status' | 'role';
export type SortOrder = 'asc' | 'desc';

export interface FilterState {
  search: string;
  status: CandidateStatus | 'All';
  role: string; // 'All' or specific role
  experience: string; // 'All', 'Fresher', '1-3 yrs', '3-5 yrs', '5+ yrs'
}

export type AppTheme = 'light' | 'dark';
export type ViewTab = 'dashboard' | 'analytics' | 'add_candidate';

export type WebGLShapeStyle = 'Diagonal' | 'Vertical' | 'Corrugated' | 'Sweeping Fold';
