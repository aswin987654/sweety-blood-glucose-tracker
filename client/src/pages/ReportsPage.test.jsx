
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from 'vitest';

import {
  render,
  screen,
  waitFor,
  fireEvent,
} from '@testing-library/react';

import ReportsPage from './ReportsPage.jsx';
import api from '../api';

vi.mock('../api', () => ({
  default: {
    get: vi.fn(),
  },
  errorMessage: vi.fn((err) => err.message),
  todayLocal: vi.fn(() => '2026-12-04'),
}));

vi.mock('../components/ReportCard.jsx', () => ({
  default: ({ title }) => (
    <section data-testid="report-card">
      {title}
    </section>
  ),
}));

vi.mock('../components/GlucoseTrendChart.jsx', () => ({
  default: ({ data }) => (
    <div data-testid="trend-chart">
      Trend points: {data.length}
    </div>
  ),
}));

describe('ReportsPage', () => {
  const reportData = {
    daily: {
      type: 'daily',
      count: 4,
      highest: 333,
      lowest: 135,
      average: 242,
    },
    mtd: {
      type: 'month-to-date',
      count: 4,
      highest: 333,
      lowest: 135,
      average: 242,
    },
    monthly: {
      type: 'monthly',
      count: 10,
      highest: 280,
      lowest: 90,
      average: 175,
    },
  };

  const trendData = [
    {
      date: '2026-12-04',
      average: 242,
      highest: 333,
      lowest: 135,
      count: 4,
    },
  ];

  function mockSuccessfulReports() {
    api.get.mockImplementation((url) => {
      if (url === '/reports/daily') {
        return Promise.resolve({ data: reportData.daily });
      }

      if (url === '/reports/month-to-date') {
        return Promise.resolve({ data: reportData.mtd });
      }

      if (url === '/reports/monthly') {
        return Promise.resolve({ data: reportData.monthly });
      }

      if (url === '/reports/trend') {
        return Promise.resolve({
          data: { data: trendData },
        });
      }

      return Promise.reject(new Error('Unexpected endpoint'));
    });
  }

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the Reports heading and selected date', () => {
    mockSuccessfulReports();

    render(<ReportsPage />);

    expect(
      screen.getByRole('heading', { name: 'Reports' })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/selected date/i)
    ).toHaveValue('2026-12-04');
  });

  it('displays four loading skeletons while reports load', () => {
    api.get.mockReturnValue(new Promise(() => {}));

    render(<ReportsPage />);

    expect(
      screen.getAllByLabelText('Loading report')
    ).toHaveLength(4);

    expect(
      screen.queryByTestId('report-card')
    ).not.toBeInTheDocument();
  });

  it('renders all three reports after loading', async () => {
    mockSuccessfulReports();

    render(<ReportsPage />);

    expect(
      await screen.findByText('Daily report')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Month-to-date report')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Previous month report')
    ).toBeInTheDocument();

    expect(
      screen.getAllByTestId('report-card')
    ).toHaveLength(3);

    expect(
      screen.queryByLabelText('Loading report')
    ).not.toBeInTheDocument();
  });

  it('passes trend data to the glucose chart', async () => {
    mockSuccessfulReports();

    render(<ReportsPage />);

    expect(
      await screen.findByTestId('trend-chart')
    ).toHaveTextContent('Trend points: 1');
  });

  it('fetches reports again when the selected date changes', async () => {
    mockSuccessfulReports();

    render(<ReportsPage />);

    await screen.findByText('Daily report');

    fireEvent.change(screen.getByLabelText(/selected date/i), {
      target: { value: '2026-12-03' },
    });

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/reports/daily', {
        params: { date: '2026-12-03' },
      });

      expect(api.get).toHaveBeenCalledWith('/reports/month-to-date', {
        params: { date: '2026-12-03' },
      });

      expect(api.get).toHaveBeenCalledWith('/reports/monthly', {
        params: { date: '2026-12-03' },
      });

      expect(api.get).toHaveBeenCalledWith('/reports/trend', {
        params: { date: '2026-12-03' },
      });
    });
  });

  it('displays an error when the reports API fails', async () => {
    api.get.mockRejectedValue(
      new Error('Unable to load reports.')
    );

    render(<ReportsPage />);

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Unable to load reports.');

    expect(
      screen.queryByTestId('report-card')
    ).not.toBeInTheDocument();
  });
});
