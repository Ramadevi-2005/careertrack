import { STATUSES, statusClass } from '../constants.js';

// A dropdown coloured like the status badge, used to change a status in place
export default function StatusSelect({ value, onChange, disabled }) {
  return (
    <select
      className={`status-select ${statusClass(value)}`}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Change status"
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>{s}</option>
      ))}
    </select>
  );
}
