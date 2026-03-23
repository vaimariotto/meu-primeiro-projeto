import { useState } from 'react';
import './AddTrackerModal.css';

const emojiOptions = ['✅', '💧', '😴', '🏃', '🧘', '📖', '💊', '🎯', '🧠', '💪', '🎨', '🌿', '☀️', '🍎', '📱'];

export default function AddTrackerModal({ onAdd, onClose }) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('✅');
  const [type, setType] = useState('boolean');
  const [target, setTarget] = useState('');
  const [unit, setUnit] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAdd({
      name: name.trim(),
      icon,
      tracker_type: type,
      target_value: type === 'numeric' ? parseFloat(target) || null : null,
      unit: type === 'numeric' ? unit.trim() || null : null,
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Novo Tracker</h3>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Nome</label>
            <input
              className="input"
              placeholder="Ex: Gratidão, Caminhada..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="input-group">
            <label>Ícone</label>
            <div className="emoji-picker">
              {emojiOptions.map((e) => (
                <button
                  key={e}
                  type="button"
                  className={`emoji-option ${icon === e ? 'emoji-option--active' : ''}`}
                  onClick={() => setIcon(e)}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div className="input-group">
            <label>Tipo</label>
            <div className="type-selector">
              <button
                type="button"
                className={`type-btn ${type === 'boolean' ? 'type-btn--active' : ''}`}
                onClick={() => setType('boolean')}
              >
                ✓ Sim/Não
              </button>
              <button
                type="button"
                className={`type-btn ${type === 'numeric' ? 'type-btn--active' : ''}`}
                onClick={() => setType('numeric')}
              >
                🔢 Numérico
              </button>
            </div>
          </div>

          {type === 'numeric' && (
            <div className="numeric-fields">
              <div className="input-group">
                <label>Meta diária</label>
                <input
                  className="input"
                  type="number"
                  placeholder="Ex: 8"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  min="0"
                  step="0.5"
                />
              </div>
              <div className="input-group">
                <label>Unidade</label>
                <input
                  className="input"
                  placeholder="Ex: copos, h, pág"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                />
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-full">
            Criar Tracker
          </button>
        </form>
      </div>
    </div>
  );
}
