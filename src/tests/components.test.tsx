import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Toast, ToastMessage } from '../components/ui/Toast';
import { SummaryCards } from '../components/dashboard/SummaryCards';
import { EyeButton } from '../components/ui/EyeButton';
import { INITIAL_CANDIDATES } from '../data/mockCandidates';

describe('HireHub UI Components Automated Test Suite', () => {
  it('renders Toast messages with Undo actions correctly', () => {
    const handleUndo = vi.fn();
    const handleDismiss = vi.fn();

    const toasts: ToastMessage[] = [
      {
        id: 'toast-1',
        type: 'info',
        title: 'Candidate Archived',
        description: 'Moved to archive repository',
        onUndo: handleUndo,
        undoLabel: 'Undo'
      }
    ];

    render(<Toast toasts={toasts} onDismiss={handleDismiss} />);

    expect(screen.getByText('Candidate Archived')).not.toBeNull();
    expect(screen.getByText('Moved to archive repository')).not.toBeNull();

    const undoButton = screen.getByRole('button', { name: /undo/i });
    expect(undoButton).not.toBeNull();

    fireEvent.click(undoButton);
    expect(handleUndo).toHaveBeenCalledTimes(1);
    expect(handleDismiss).toHaveBeenCalledWith('toast-1');
  });

  it('renders SummaryCards with accurate metric titles and labels', () => {
    const handleSelectFilter = vi.fn();
    render(
      <SummaryCards
        candidates={INITIAL_CANDIDATES}
        activeStatusFilter="All"
        onSelectStatusFilter={handleSelectFilter}
        theme="dark"
      />
    );

    expect(screen.getByText('Total Candidates')).not.toBeNull();
    expect(screen.getByText('Shortlisted')).not.toBeNull();
    expect(screen.getByText('Interviews Booked')).not.toBeNull();
    expect(screen.getByText('Selected & Hired')).not.toBeNull();
  });

  it('renders EyeButton interactive control with proper aria labels and click response', () => {
    const handleClick = vi.fn();
    render(<EyeButton label="View Profile" onClick={handleClick} size="md" variant="accent" />);

    const button = screen.getByRole('button', { name: /view profile/i });
    expect(button).not.toBeNull();

    fireEvent.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
