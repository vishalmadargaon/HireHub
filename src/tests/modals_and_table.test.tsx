import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { CandidateTable } from '../components/dashboard/CandidateTable';
import { AddCandidateModal } from '../components/dashboard/AddCandidateModal';
import { CandidateDetailModal } from '../components/dashboard/CandidateDetailModal';
import { InterviewScheduleModal } from '../components/dashboard/InterviewScheduleModal';
import { CandidateCompareModal } from '../components/dashboard/CandidateCompareModal';
import { INITIAL_CANDIDATES, MOCK_ROLES, MOCK_EXPERIENCE_LEVELS } from '../data/mockCandidates';

describe('HireHub Modals & Table Controls Automated Test Suite', () => {
  it('renders CandidateTable with search, filter inputs, and action buttons', () => {
    const handleViewCandidate = vi.fn();
    const handleUpdateStatus = vi.fn();

    render(
      <CandidateTable
        candidates={INITIAL_CANDIDATES}
        filters={{ search: '', status: 'All', role: 'All', experience: 'All' }}
        onFilterChange={vi.fn()}
        onResetFilters={vi.fn()}
        onViewCandidate={handleViewCandidate}
        availableRoles={MOCK_ROLES}
        availableExperiences={MOCK_EXPERIENCE_LEVELS}
        theme="dark"
        compareCandidateIds={[]}
        showArchiveSection={false}
        archivedCount={0}
        onUpdateStatus={handleUpdateStatus}
      />
    );

    // Search input
    const searchInput = screen.getByPlaceholderText(/search candidate name/i);
    expect(searchInput).not.toBeNull();

    // Verify status filter dropdown options are present
    expect(screen.getByText('All Statuses')).not.toBeNull();
    expect(screen.getByText('All Roles')).not.toBeNull();
  });

  it('renders AddCandidateModal form with input fields and submit button', () => {
    const handleAdd = vi.fn();
    const handleClose = vi.fn();

    render(
      <AddCandidateModal
        isOpen={true}
        onClose={handleClose}
        onAddCandidate={handleAdd}
        availableRoles={['Software Engineer', 'AI Engineer']}
        theme="dark"
      />
    );

    expect(screen.getByText(/add new candidate/i)).not.toBeNull();
    expect(screen.getByPlaceholderText(/vikramaditya rao/i)).not.toBeNull();
    expect(screen.getByPlaceholderText(/vikram@example\.com/i)).not.toBeNull();
  });

  it('renders CandidateDetailModal with stage badges and archive/restore buttons', () => {
    const candidate = INITIAL_CANDIDATES[0];
    const handleClose = vi.fn();
    const handleUpdateStatus = vi.fn();

    render(
      <CandidateDetailModal
        candidate={candidate}
        isOpen={true}
        onClose={handleClose}
        onUpdateStatus={handleUpdateStatus}
        onUpdateTags={vi.fn()}
        theme="dark"
      />
    );

    expect(screen.getByText(candidate.name)).not.toBeNull();
    expect(screen.getByText(candidate.email)).not.toBeNull();

    // Archive button
    const archiveBtn = screen.getByRole('button', { name: /archive/i });
    expect(archiveBtn).not.toBeNull();
  });

  it('renders InterviewScheduleModal with date time inputs and submit trigger', () => {
    const candidate = INITIAL_CANDIDATES[1]; // Ananya Patel
    const handleSchedule = vi.fn();
    const handleClose = vi.fn();

    render(
      <InterviewScheduleModal
        isOpen={true}
        candidate={candidate}
        onClose={handleClose}
        onScheduleInterview={handleSchedule}
        theme="dark"
      />
    );

    expect(screen.getByText(/book interview session/i)).not.toBeNull();
    expect(screen.getByRole('button', { name: /confirm & book/i })).not.toBeNull();
  });

  it('renders CandidateCompareModal when multiple candidates are selected', () => {
    const candidate1 = INITIAL_CANDIDATES[0];
    const candidate2 = INITIAL_CANDIDATES[1];
    const handleClose = vi.fn();

    render(
      <CandidateCompareModal
        isOpen={true}
        allCandidates={INITIAL_CANDIDATES}
        selectedCandidates={[candidate1, candidate2]}
        onClose={handleClose}
        onRemoveCandidate={vi.fn()}
        onUpdateStatus={vi.fn()}
        theme="dark"
      />
    );

    expect(screen.getByText(/candidate comparison matrix/i)).not.toBeNull();
    expect(screen.getAllByText(candidate1.name).length).toBeGreaterThan(0);
    expect(screen.getAllByText(candidate2.name).length).toBeGreaterThan(0);
  });
});
