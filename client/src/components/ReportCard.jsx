
const fmt = (s) =>
  new Date(`${s}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

export default function ReportCard({ title, report }) {
  const range = report.from === report.to
    ? fmt(report.from)
    : `${fmt(report.from)} to ${fmt(report.to)}`;

  return (
    <section className="card">
      <h2>{title}</h2>

      <p className="muted">{range}</p>

      {report.count === 0 ? (
        <p className="empty">
          No readings for this period yet. Add some on the Readings page.
        </p>
      ) : (
        <>
          <div className="stats">
            <div>
              <span>Highest</span>
              <strong>{report.highest}</strong>
            </div>

            <div>
              <span>Lowest</span>
              <strong>{report.lowest}</strong>
            </div>

            <div>
              <span>Average</span>
              <strong>{report.average.toFixed(1)}</strong>
            </div>

            <div>
              <span>Readings</span>
              <strong>{report.count}</strong>
            </div>
          </div>

          {report.readings && (
            <ul className="list">
              {report.readings.map((r) => (
                <li key={r.id}>
                  {r.slotLabel}: <strong>{r.value}</strong> mg/dl
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
