
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const pad = (n) => String(n).padStart(2, '0');

const fmt = (dt) =>
  `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;

const parts = (s) => s.split('-').map(Number);

// Validate actual calendar dates.
function isValidDateString(s) {
  if (typeof s !== 'string' || !DATE_RE.test(s)) return false;

  const [y, m, d] = parts(s);
  const dt = new Date(Date.UTC(y, m - 1, d));

  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

// Get today's date in the configured timezone.
function todayString() {
  const timeZone = process.env.APP_TIMEZONE || 'Asia/Kolkata';

  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function addDays(s, n) {
  const [y, m, d] = parts(s);
  return fmt(new Date(Date.UTC(y, m - 1, d + n)));
}

// First day of the selected month through the selected date.
function monthToDateRange(s) {
  const [y, m] = parts(s);

  return {
    from: `${y}-${pad(m)}-01`,
    to: s,
  };
}

// Entire previous calendar month.
function previousMonthRange(s) {
  const [y, m] = parts(s);

  return {
    from: fmt(new Date(Date.UTC(y, m - 2, 1))),
    to: fmt(new Date(Date.UTC(y, m - 1, 0))),
  };
}

module.exports = {
  isValidDateString,
  todayString,
  addDays,
  monthToDateRange,
  previousMonthRange,
};
