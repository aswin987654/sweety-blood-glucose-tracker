
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReadingsPage from './ReadingsPage.jsx';
import api from '../api';
import { toast } from 'sonner';

vi.mock('../api', () => ({
  default: {
    get: vi.fn(),
    delete: vi.fn(),
  },
  errorMessage: vi.fn((err) => err.message),
}));

vi.mock('../components/ReadingForm.jsx', () => ({
  default: () => <div data-testid="reading-form">Reading Form</div>,
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
  },
}));

describe('ReadingsPage', () => {
  const readings = [
    {
      id: 1,
      date: '2026-12-04',
      slotLabel: 'Morning (fasting)',
      value: 145,
    },
    {
      id: 2,
      date: '2026-12-04',
      slotLabel: 'After breakfast',
      value: 180,
    },
  ];

  let confirmSpy;

  beforeEach(() => {
    vi.clearAllMocks();

    confirmSpy = vi.spyOn(window, 'confirm')
      .mockReturnValue(true);

    api.get.mockResolvedValue({
      data: {
        data: readings,
        total: 2,
      },
    });

    api.delete.mockResolvedValue({
      data: { message: 'Deleted' },
    });
  });

  afterEach(() => {
    confirmSpy.mockRestore();
  });

  it('renders the reading form and readings list', async () => {
    render(<ReadingsPage />);

    expect(screen.getByTestId('reading-form')).toBeInTheDocument();

    expect(
      await screen.findByText('Morning (fasting)')
    ).toBeInTheDocument();

    expect(screen.getByText('After breakfast')).toBeInTheDocument();
    expect(screen.getByText('145')).toBeInTheDocument();
    expect(screen.getByText('180')).toBeInTheDocument();
  });

  it('displays an empty state when there are no readings', async () => {
    api.get.mockResolvedValue({
      data: { data: [], total: 0 },
    });

    render(<ReadingsPage />);

    expect(
      await screen.findByText('No readings yet. Add your first one above.')
    ).toBeInTheDocument();
  });

  it('requests the first page with a limit of 10', async () => {
    render(<ReadingsPage />);

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/readings', {
        params: { page: 1, limit: 10 },
      });
    });
  });

  it('deletes a reading after confirmation', async () => {
    const user = userEvent.setup();

    render(<ReadingsPage />);

    const deleteButtons = await screen.findAllByRole('button', {
      name: 'Delete',
    });

    await user.click(deleteButtons[0]);

    expect(confirmSpy).toHaveBeenCalledWith('Delete this reading?');

    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith('/readings/1');
    });

    expect(toast.success).toHaveBeenCalledWith(
      'Reading deleted successfully.'
    );
  });

  it('does not delete when confirmation is cancelled', async () => {
    const user = userEvent.setup();
    confirmSpy.mockReturnValue(false);

    render(<ReadingsPage />);

    const deleteButtons = await screen.findAllByRole('button', {
      name: 'Delete',
    });

    await user.click(deleteButtons[0]);

    expect(api.delete).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('displays an error when deleting fails', async () => {
    const user = userEvent.setup();

    api.delete.mockRejectedValue(
      new Error('Unable to delete reading.')
    );

    render(<ReadingsPage />);

    const deleteButtons = await screen.findAllByRole('button', {
      name: 'Delete',
    });

    await user.click(deleteButtons[0]);

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Unable to delete reading.');
  });

  it('moves to the next page when Next is clicked', async () => {
    const user = userEvent.setup();

    api.get.mockResolvedValue({
      data: {
        data: readings,
        total: 15,
      },
    });

    render(<ReadingsPage />);

    await screen.findByText('Morning (fasting)');

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(
      await screen.findByText('Page 2 of 2')
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(api.get).toHaveBeenLastCalledWith('/readings', {
        params: { page: 2, limit: 10 },
      });
    });
  });

  it('disables Previous on the first page', async () => {
    render(<ReadingsPage />);

    await screen.findByText('Morning (fasting)');

    expect(
      screen.getByRole('button', { name: 'Previous' })
    ).toBeDisabled();
  });
});
