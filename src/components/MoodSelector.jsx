import './MoodSelector.css';

const moods = [
  { value: 1, emoji: '😢', label: 'Muito Mal' },
  { value: 2, emoji: '😕', label: 'Mal' },
  { value: 3, emoji: '😐', label: 'Neutro' },
  { value: 4, emoji: '🙂', label: 'Bem' },
  { value: 5, emoji: '😄', label: 'Muito Bem' },
];

export default function MoodSelector({ value, onChange }) {
  return (
    <div className="mood-selector">
      {moods.map((mood) => (
        <button
          key={mood.value}
          type="button"
          className={`mood-option ${value === mood.value ? 'mood-option--active' : ''}`}
          onClick={() => onChange(mood.value)}
          aria-label={mood.label}
          style={{
            '--mood-color': `var(--mood-${mood.value})`,
          }}
        >
          <span className="mood-emoji">{mood.emoji}</span>
          <span className="mood-label">{mood.label}</span>
        </button>
      ))}
    </div>
  );
}
