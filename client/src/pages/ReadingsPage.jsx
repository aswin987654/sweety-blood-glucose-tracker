
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import api, { errorMessage } from '../api';
import ReadingForm from '../components/ReadingForm.jsx';

const LIMIT = 10;

export default function ReadingsPage() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchReadings() {
      try {
        const { data } = await api.get('/readings', {
          params: { page, limit: LIMIT },
        });

        if (!cancelled) {
          setItems(data.data);
          setTotal(data.total);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(errorMessage(err));
        }
      }
    }

    fetchReadings();

    return () => {
      cancelled = true;
    };
  }, [page, refreshKey]);

  async function remove(id) {
    if (!window.confirm('Delete this reading?')) return;

    try {
      await api.delete(`/readings/${id}`);
      toast.success('Reading deleted successfully.');

      if (items.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        setRefreshKey((current) => current + 1);
      }
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const pages = Math.max(1, Math.ceil(total / LIMIT));

  return (
    <>
      <ReadingForm
        key={editing ? editing.id : 'new'}
        initial={editing}
        onSaved={() => {
          setEditing(null);
          setRefreshKey((current) => current + 1);
        }}
        onCancel={() => setEditing(null)}
      />

      {error && <p className="error" role="alert">{error}</p>}

      <section className="card">
        <h2>Your readings</h2>

        {items.length === 0 ? (
          <p className="empty">
            No readings yet. Add your first one above.
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Slot</th>
                <th>mg/dl</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {items.map((r) => (
                <tr key={r.id}>
                  <td>{r.date}</td>
                  <td>{r.slotLabel}</td>
                  <td>{r.value}</td>
                  <td>
                    <button
                      className="secondary"
                      onClick={() => setEditing(r)}
                    >
                      Edit
                    </button>{' '}

                    <button
                      className="danger"
                      onClick={() => remove(r.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="row">
          <button
            className="secondary"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>

          <span>Page {page} of {pages}</span>

          <button
            className="secondary"
            disabled={page >= pages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      </section>
    </>
  );
}
