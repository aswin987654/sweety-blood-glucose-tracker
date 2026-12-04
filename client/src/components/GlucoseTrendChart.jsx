
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

function formatDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  const reading = payload[0].payload;

  return (
    <div className="chart-tooltip">
      <strong>{formatDate(label)}</strong>
      <p>Average: {reading.average} mg/dl</p>
      <p>Highest: {reading.highest} mg/dl</p>
      <p>Lowest: {reading.lowest} mg/dl</p>
      <p>Readings: {reading.count}</p>
    </div>
  );
}

export default function GlucoseTrendChart({ data = [] }) {
  return (
    <section className="card">
      <div className="chart-header">
        <div>
          <h2>Glucose trend</h2>
          <p className="muted">
            Daily average glucose levels this month
          </p>
        </div>
      </div>

      {data.length === 0 ? (
        <p className="empty">
          No glucose readings available for this period.
        </p>
      ) : (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={data}
              margin={{ top: 15, right: 20, left: 0, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E5EEEA"
              />

              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                stroke="#71837E"
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                stroke="#71837E"
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                width={55}
                domain={['auto', 'auto']}
                label={{
                  value: 'mg/dl',
                  angle: -90,
                  position: 'insideLeft',
                  style: { fill: '#71837E', fontSize: 12 },
                }}
              />

              <Tooltip content={<CustomTooltip />} />

              <Line
                type="monotone"
                dataKey="average"
                name="Average glucose"
                stroke="#0F766E"
                strokeWidth={3}
                dot={{
                  r: 5,
                  fill: '#0F766E',
                  stroke: '#FFFFFF',
                  strokeWidth: 2,
                }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
