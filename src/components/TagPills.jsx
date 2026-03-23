import './TagPills.css';

const defaultTags = [
  { id: 'trabalho', label: 'Trabalho', emoji: '💼' },
  { id: 'familia', label: 'Família', emoji: '👨‍👩‍👧' },
  { id: 'saude', label: 'Saúde', emoji: '🏥' },
  { id: 'social', label: 'Social', emoji: '👥' },
  { id: 'sono', label: 'Sono', emoji: '😴' },
  { id: 'exercicio', label: 'Exercício', emoji: '🏃' },
];

export default function TagPills({ selected = [], onChange }) {
  const toggle = (tagId) => {
    if (selected.includes(tagId)) {
      onChange(selected.filter((t) => t !== tagId));
    } else {
      onChange([...selected, tagId]);
    }
  };

  return (
    <div className="tag-pills">
      {defaultTags.map((tag) => (
        <button
          key={tag.id}
          type="button"
          className={`tag-pill ${selected.includes(tag.id) ? 'tag-pill--active' : ''}`}
          onClick={() => toggle(tag.id)}
        >
          <span className="tag-emoji">{tag.emoji}</span>
          <span>{tag.label}</span>
        </button>
      ))}
    </div>
  );
}
