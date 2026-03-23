import { useMemo } from 'react';
import './HabitGrid.css';

const dayLabels = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export default function HabitGrid({ trackers, entries, onToggle }) {
  const weekDates = useMemo(() => {
    const dates = [];
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());

    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="habit-grid">
      {/* Header row */}
      <div className="habit-grid-row habit-grid-header">
        <div className="habit-name-cell" />
        {weekDates.map((date, i) => (
          <div
            key={date}
            className={`habit-day-header ${date === todayStr ? 'today' : ''}`}
          >
            {dayLabels[i]}
          </div>
        ))}
      </div>

      {/* Tracker rows */}
      {trackers.map((tracker) => (
        <div key={tracker.id} className="habit-grid-row">
          <div className="habit-name-cell">
            <span className="habit-icon">{tracker.icon}</span>
            <span className="habit-name">{tracker.name}</span>
          </div>
          {weekDates.map((date) => {
            const key = `${tracker.id}_${date}`;
            const entry = entries[key];
            const isCompleted = entry?.completed;
            const isFuture = date > todayStr;

            return (
              <button
                key={date}
                className={`habit-cell ${isCompleted ? 'habit-cell--done' : ''} ${
                  date === todayStr ? 'habit-cell--today' : ''
                } ${isFuture ? 'habit-cell--future' : ''}`}
                onClick={() => !isFuture && onToggle(tracker.id, date)}
                disabled={isFuture}
                aria-label={`${tracker.name} - ${date}`}
              >
                {isCompleted && '✓'}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
