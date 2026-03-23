import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useLocalMode, localDB } from '../lib/localStore';
import { useAuth } from '../contexts/AuthContext';
import MoodSelector from '../components/MoodSelector';
import EnergySlider from '../components/EnergySlider';
import TagPills from '../components/TagPills';
import './MoodFormPage.css';

export default function MoodFormPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mood, setMood] = useState(null);
  const [energy, setEnergy] = useState(null);
  const [note, setNote] = useState('');
  const [tags, setTags] = useState([]);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [existingEntry, setExistingEntry] = useState(null);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (!user) return;
    const fetchToday = async () => {
      let data;
      if (useLocalMode) {
        const entries = localDB.getMoodEntries(user.id, { eq_date: today });
        data = entries[0] || null;
      } else {
        const res = await supabase
          .from('mood_entries')
          .select('*')
          .eq('user_id', user.id)
          .eq('entry_date', today)
          .single();
        data = res.data;
      }

      if (data) {
        setExistingEntry(data);
        setMood(data.mood);
        setEnergy(data.energy);
        setNote(data.note || '');
        setTags(data.tags || []);
      }
    };
    fetchToday();
  }, [user, today]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  const handleSubmit = async () => {
    if (!mood) return;
    setSaving(true);

    try {
      const entry = {
        user_id: user.id,
        mood,
        energy,
        note: note.trim() || null,
        tags: tags.length > 0 ? tags : null,
        entry_date: today,
      };

      if (useLocalMode) {
        const saved = localDB.upsertMoodEntry(entry);
        setExistingEntry(saved);
        setToast(existingEntry ? 'Registro atualizado! ✨' : 'Humor registrado! 🎉');
      } else if (existingEntry) {
        const { error } = await supabase
          .from('mood_entries')
          .update(entry)
          .eq('id', existingEntry.id);
        if (error) throw error;
        setToast('Registro atualizado! ✨');
      } else {
        const { error } = await supabase
          .from('mood_entries')
          .insert(entry);
        if (error) throw error;
        setExistingEntry(entry);
        setToast('Humor registrado! 🎉');
      }

      setTimeout(() => {
        setToast('');
        navigate('/history');
      }, 1500);
    } catch (err) {
      console.error(err);
      setToast('Erro ao salvar 😕');
      setTimeout(() => setToast(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  const firstName = user?.email?.split('@')[0] || 'você';

  return (
    <div className="page">
      <div className="page-header">
        <p className="greeting">{getGreeting()} 👋</p>
        <h1>Como você está, {firstName}?</h1>
      </div>

      <div className="stagger">
        <div className="card">
          <div className="card-title">Humor</div>
          <MoodSelector value={mood} onChange={setMood} />
        </div>

        <div className="card">
          <div className="card-title">Energia</div>
          <EnergySlider value={energy} onChange={setEnergy} />
        </div>

        <div className="card">
          <div className="card-title">O que influenciou?</div>
          <TagPills selected={tags} onChange={setTags} />
        </div>

        <div className="card">
          <div className="card-title">Notas</div>
          <textarea
            className="input"
            placeholder="O que está acontecendo?..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
          />
        </div>

        <button
          className="btn btn-primary btn-full mood-submit"
          disabled={!mood || saving}
          onClick={handleSubmit}
        >
          {saving
            ? 'Salvando...'
            : existingEntry
            ? 'Atualizar Registro'
            : 'Registrar'}
        </button>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
