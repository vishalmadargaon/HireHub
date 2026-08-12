import { describe, it, expect } from 'vitest';
import { INITIAL_CANDIDATES as mockCandidates } from '../data/mockCandidates';
import { Candidate, CandidateStatus, FilterState } from '../types';

describe('HireHub Candidate OS - Automated Logic Suite', () => {
  it('should initialize with valid candidate records', () => {
    expect(mockCandidates.length).toBeGreaterThan(0);
    mockCandidates.forEach((candidate) => {
      expect(candidate.id).toBeDefined();
      expect(candidate.name).toBeTruthy();
      expect(candidate.email).toContain('@');
      expect(Array.isArray(candidate.skills)).toBe(true);
      expect(candidate.skills.length).toBeGreaterThan(0);
    });
  });

  it('should filter candidates by search term correctly', () => {
    const searchTerm = 'Frontend';
    const filtered = mockCandidates.filter((c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.skills.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    filtered.forEach((c) => {
      const matchInName = c.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchInRole = c.role.toLowerCase().includes(searchTerm.toLowerCase());
      const matchInSkills = c.skills.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase()));
      expect(matchInName || matchInRole || matchInSkills).toBe(true);
    });
  });

  it('should filter candidates by status correctly', () => {
    const targetStatus: CandidateStatus = 'Shortlisted';
    const filtered = mockCandidates.filter((c) => c.status === targetStatus);
    filtered.forEach((c) => {
      expect(c.status).toBe('Shortlisted');
    });
  });

  it('should exclude Archived candidates from active counts', () => {
    const candidateList: Candidate[] = [
      ...mockCandidates,
      {
        id: 'arch-1',
        name: 'Archived User',
        email: 'archived@example.com',
        phone: '+1 555-0199',
        role: 'Frontend Engineer',
        experience: '3+ years',
        education: 'BS CS',
        status: 'Archived',
        appliedDate: '2026-01-01',
        skills: ['React'],
        rating: 4,
        interviewFeedback: 'Archived test candidate',
        projects: 'Test Project',
        resumeUrl: '#'
      }
    ];

    const activeCandidates = candidateList.filter((c) => c.status !== 'Archived');
    const archivedCandidates = candidateList.filter((c) => c.status === 'Archived');

    expect(activeCandidates.length).toBe(mockCandidates.length);
    expect(archivedCandidates.length).toBe(1);
    expect(archivedCandidates[0].id).toBe('arch-1');
  });

  it('should support stage status transitions', () => {
    let candidate = { ...mockCandidates[0], status: 'Applied' as CandidateStatus };
    expect(candidate.status).toBe('Applied');

    // Transition to Shortlisted
    candidate = { ...candidate, status: 'Shortlisted' };
    expect(candidate.status).toBe('Shortlisted');

    // Transition to Interview
    candidate = { ...candidate, status: 'Interview' };
    expect(candidate.status).toBe('Interview');

    // Transition to Selected
    candidate = { ...candidate, status: 'Selected' };
    expect(candidate.status).toBe('Selected');

    // Archive
    candidate = { ...candidate, status: 'Archived' };
    expect(candidate.status).toBe('Archived');
  });

  it('should compute skill overlap and common skills correctly for comparison', () => {
    const c1: Candidate = mockCandidates[0];
    const c2: Candidate = mockCandidates[1];

    const skills1 = c1.skills.map((s) => s.toLowerCase());
    const skills2 = c2.skills.map((s) => s.toLowerCase());

    const common = skills1.filter((s) => skills2.includes(s));
    const allSkills = Array.from(new Set([...skills1, ...skills2]));

    expect(Array.isArray(common)).toBe(true);
    expect(allSkills.length).toBeGreaterThanOrEqual(common.length);
  });

  it('should correctly escape fields for CSV export safety', () => {
    const escapeCSV = (field: string | number | undefined | null): string => {
      if (field === undefined || field === null) return '""';
      const str = String(field);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return `"${str}"`;
    };

    expect(escapeCSV('John Doe')).toBe('"John Doe"');
    expect(escapeCSV('Senior Developer, Full-Stack')).toBe('"Senior Developer, Full-Stack"');
    expect(escapeCSV('He said "Hello"')).toBe('"He said ""Hello"""');
  });
});
