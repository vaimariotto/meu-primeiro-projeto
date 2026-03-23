import { useState } from 'react';
import './NumericTracker.css';

export default function NumericTracker({ tracker, entry, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [tempValue, setTempValue] = useState('');

  const currentValue = entry?.value || 0;
  const target = tracker.target_value || 1;
  const progress = Math.min((currentValue / target) * 100, 100);
  const circumference = 2 * Math.PI * 28;
  const offset = circumference - (progress / 100) * circumference;

  const handleIncrement = () => {
    onUpdate(currentValue + 1);
  };

  const handleDecrement = () => {
    if (currentValue > 0) onUpdate(currentValue - 1);
  };

  const handleDirectInput = () => {
    const val = parseFloat(tempValue);
    if (!isNaN(val) && val >= 0) {
      onUpdate(val);
    }
    setEditing(false);
    setTempValue('');
  };

  return (
    <div className="numeric-tracker">
      <div className="numeric-progress-ring">
        <svg viewBox="0 0 64 64" className="progress-svg">
          <circle
            cx="32"
            cy="32"
            r="28"
            fill="none"
            stroke="var(--gray-100)"
            strokeWidth="4"
          />
          <circle
            cx="32"
            cy="32"
            r="28"
            fill="none"
            stroke="var(--primary-500)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform="rotate(-90 32 32)"
            className="progress-ring-fill"
          />
        </svg>
        <span className="progress-icon">{tracker.icon}</span>
      </div>

      <div className="numeric-info">
        <span className="numeric-name">{tracker.name}</span>
        {editing ? (
          <div className="numeric-edit">
            <input
              type="number"
              className="numeric-input"
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
              onBlur={handleDirectInput}
              onKeyDown={(e) => e.key === 'Enter' && handleDirectInput()}
              autoFocus
              min="0"
              step="0.5"
            />
          </div>
        ) : (
          <span
            className="numeric-value"
            onClick={() => {
              setTempValue(String(currentValue));
              setEditing(true);
            }}
          >
            {currentValue}{tracker.target_value ? `/${tracker.target_value}` : ''}{' '}
            {tracker.unit || ''}
          </span>
        )}
      </div>

      <div className="numeric-controls">
        <button className="numeric-btn" onClick={handleDecrement}>−</button>
        <button className="numeric-btn numeric-btn--add" onClick={handleIncrement}>+</button>
      </div>
    </div>
  );
}
