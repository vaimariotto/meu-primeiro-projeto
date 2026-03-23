import './EnergySlider.css';

const levels = [1, 2, 3, 4, 5];

export default function EnergySlider({ value, onChange }) {
  return (
    <div className="energy-slider">
      <div className="energy-dots">
        {levels.map((level) => (
          <button
            key={level}
            type="button"
            className={`energy-dot ${value >= level ? 'energy-dot--filled' : ''}`}
            onClick={() => onChange(level)}
            aria-label={`Energia ${level}`}
          />
        ))}
      </div>
      <div className="energy-labels">
        <span>Baixa</span>
        <span>Alta</span>
      </div>
    </div>
  );
}
