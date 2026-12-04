
import { useState } from 'react';
import { toast } from 'sonner';
import api, { errorMessage, todayLocal } from '../api';
import { SLOTS } from '../slots';

export default function ReadingForm({ initial, onSaved, onCancel }) {
  const [date, setDate] = useState(initial?.date || todayLocal());
  const [slot, setSlot] = useState(initial?.slot || 'morning');
  const [value, setValue] = useState(initial ? String(initial.value) : '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const body = { date, slot, value };

      if (initial) {
        await api.put(`/readings/${initial.id}`, body);
        toast.success('Reading updated successfully.');
      } else {
        await api.post('/readings', body);
        toast.success('Reading added successfully.');
      }

      setValue('');
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card" onSubmit={onSubmit} noValidate>
      <h2>{initial ? 'Edit reading' : 'Add a reading'}</h2>

      {error && <p className="error" role="alert">{error}</p>}

      <label>
        Date
        <input
          type="date"
          value={date}
          max={todayLocal()}
          onChange={(e) => setDate(e.target.value)}
        />
      </label>

      <label>
        Time slot
        <select
          value={slot}
          onChange={(e) => setSlot(e.target.value)}
        >
          {SLOTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        Glucose (mg/dl)
        <input
          type="number"
          inputMode="numeric"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>

      <div className="row">
        <button disabled={saving}>
          {initial ? 'Save changes' : 'Add reading'}
        </button>

        {initial && (
          <button
            type="button"
            className="secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
