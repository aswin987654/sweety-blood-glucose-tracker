
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReadingForm from './ReadingForm.jsx';
import api, { todayLocal } from '../api';

vi.mock('../api', () => ({
  default: {
    post: vi.fn(),
    put: vi.fn(),
  },
  errorMessage: vi.fn((err) => err.message),
  todayLocal: vi.fn(() => '2026-12-04'),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('ReadingForm', () => {
  const onSaved = vi.fn();
  const onCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    todayLocal.mockReturnValue('2026-12-04');
  });

  it('renders the new reading form', () => {
    render(
      <ReadingForm
        onSaved={onSaved}
        onCancel={onCancel}
      />
    );

    expect(
      screen.getByRole('heading', { name: 'Add a reading' })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/date/i)
    ).toHaveValue('2026-12-04');

    expect(
      screen.getByLabelText(/glucose/i)
    ).toHaveValue(null);

    expect(
      screen.getByRole('button', { name: 'Add reading' })
    ).toBeInTheDocument();
  });

  it('creates a reading successfully', async () => {
    const user = userEvent.setup();
    api.post.mockResolvedValue({ data: { id: 1 } });

    render(
      <ReadingForm
        onSaved={onSaved}
        onCancel={onCancel}
      />
    );

    await user.type(
      screen.getByLabelText(/glucose/i),
      '145'
    );

    await user.click(
      screen.getByRole('button', { name: 'Add reading' })
    );

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/readings', {
        date: '2026-12-04',
        slot: 'morning',
        value: '145',
      });
    });

    expect(onSaved).toHaveBeenCalledTimes(1);
  });

  it('displays backend validation errors', async () => {
    const user = userEvent.setup();

    api.post.mockRejectedValue(
      new Error('Value must be between 40 and 600 mg/dl.')
    );

    render(
      <ReadingForm
        onSaved={onSaved}
        onCancel={onCancel}
      />
    );

    await user.type(
      screen.getByLabelText(/glucose/i),
      '700'
    );

    await user.click(
      screen.getByRole('button', { name: 'Add reading' })
    );

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'Value must be between 40 and 600 mg/dl.'
    );

    expect(onSaved).not.toHaveBeenCalled();
  });

  it('displays an empty-value validation error from the backend', async () => {
    const user = userEvent.setup();

    api.post.mockRejectedValue(
      new Error('Please enter a glucose value.')
    );

    render(
      <ReadingForm
        onSaved={onSaved}
        onCancel={onCancel}
      />
    );

    await user.click(
      screen.getByRole('button', { name: 'Add reading' })
    );

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Please enter a glucose value.');

    expect(onSaved).not.toHaveBeenCalled();
  });

  it('updates an existing reading successfully', async () => {
    const user = userEvent.setup();

    const initial = {
      id: 12,
      date: '2026-12-03',
      slot: 'morning',
      value: 135,
    };

    api.put.mockResolvedValue({ data: { id: 12 } });

    render(
      <ReadingForm
        initial={initial}
        onSaved={onSaved}
        onCancel={onCancel}
      />
    );

    expect(
      screen.getByRole('heading', { name: 'Edit reading' })
    ).toBeInTheDocument();

    const glucoseInput = screen.getByLabelText(/glucose/i);

    await user.clear(glucoseInput);
    await user.type(glucoseInput, '160');

    await user.click(
      screen.getByRole('button', { name: 'Save changes' })
    );

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith('/readings/12', {
        date: '2026-12-03',
        slot: 'morning',
        value: '160',
      });
    });

    expect(onSaved).toHaveBeenCalledTimes(1);
  });

  it('calls onCancel when cancel is clicked', async () => {
    const user = userEvent.setup();

    render(
      <ReadingForm
        initial={{
          id: 12,
          date: '2026-12-03',
          slot: 'morning',
          value: 135,
        }}
        onSaved={onSaved}
        onCancel={onCancel}
      />
    );

    await user.click(
      screen.getByRole('button', { name: 'Cancel' })
    );

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('prevents duplicate submissions while saving', async () => {
    const user = userEvent.setup();

    let resolveRequest;

    api.post.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      })
    );

    render(
      <ReadingForm
        onSaved={onSaved}
        onCancel={onCancel}
      />
    );

    await user.type(
      screen.getByLabelText(/glucose/i),
      '145'
    );

    const submitButton = screen.getByRole('button', {
      name: 'Add reading',
    });

    await user.click(submitButton);

    expect(submitButton).toBeDisabled();

    resolveRequest({ data: { id: 1 } });

    await waitFor(() => {
      expect(submitButton).toBeEnabled();
    });
  });
});
