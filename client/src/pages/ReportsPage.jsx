
import { useEffect, useState } from 'react';
import api, { errorMessage, todayLocal } from '../api';
import ReportCard from '../components/ReportCard.jsx';
import GlucoseTrendChart from '../components/GlucoseTrendChart.jsx';

function ReportSkeleton() {
  return (
    <section className="card report-skeleton" aria-label="Loading report">
      <div className="skeleton skeleton-title" />
      <div className="skeleton-stats">
        <div className="skeleton skeleton-stat" />
        <div className="skeleton skeleton-stat" />
        <div className="skeleton skeleton-stat" />
        <div className="skeleton skeleton-stat" />
      </div>
    </section>
  );
}

export default function ReportsPage() {
  const [date, setDate] = useState(todayLocal());
  const [reports, setReports] = useState(null);
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function fetchReports() {
      setLoading(true);
      setError('');

      const params = { date };

      try {
        const [daily, mtd, monthly, trendResponse] = await Promise.all([
          api.get('/reports/daily', { params }),
          api.get('/reports/month-to-date', { params }),
          api.get('/reports/monthly', { params }),
          api.get('/reports/trend', { params }),
        ]);

        if (!cancelled) {
          setReports({
            daily: daily.data,
            mtd: mtd.data,
            monthly: monthly.data,
          });

          setTrend(trendResponse.data.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(errorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchReports();

    return () => {
      cancelled = true;
    };
  }, [date]);

  return (
    <>
      <section className="card">
        <h2>Reports</h2>

        <label>
          Selected date
          <input
            type="date"
            value={date}
            max={todayLocal()}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
      </section>

      {error && <p className="error" role="alert">{error}</p>}

      {loading && (
        <>
          <ReportSkeleton />
          <ReportSkeleton />
          <ReportSkeleton />
          <ReportSkeleton />
        </>
      )}

      {!loading && !error && reports && (
        <>
          <GlucoseTrendChart data={trend} />

          <ReportCard
            title="Daily report"
            report={reports.daily}
          />

          <ReportCard
            title="Month-to-date report"
            report={reports.mtd}
          />

          <ReportCard
            title="Previous month report"
            report={reports.monthly}
          />
        </>
      )}
    </>
  );
}
