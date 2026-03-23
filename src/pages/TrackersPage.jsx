import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useLocalMode, localDB } from '../lib/localStore';
import { useAuth } from '../contexts/AuthContext';
import HabitGrid from '../components/HabitGrid';
import NumericTracker from '../components/NumericTracker';
import AddTrackerModal from '../components/AddTrackerModal';
import './TrackersPage.css';

const defaultTrackers = [
  { name: 'Água', icon: '💧', tracker_type: 'numeric', target_value: 8, unit: 'copos' },
  { name: 'Sono', icon: '😴', tracker_type: 'numeric', target_value: 8, unit: 'h' },
  { name: 'Exercício', icon: '🏃', tracker_type: 'boolean', target_value: null, unit: null },
  { name: 'Meditação', icon: '🧘', tracker_type: 'boolean', target_value: null, unit: null },
  { name: 'Leitura', icon: '📖', tracker_type: 'numeric', target_value: 30, unit: 'pág' },
  { name: 'Medicação', icon: '💊', tracker_type: 'boolean', target_value: null, unit: null },
];

export default function TrackersPage() {
  const { user } = useAuth();
  const [trackers, setTrackers] = useState([]);
  const [entries, setEntries] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (!user) return;
    loadTrackers();
  }, [user]);

  const loadTrackers = async () => {
    setLoading(true);
    let trackerList;

    if (useLocalMode) {
      trackerList = localDB.getTrackers(user.id);
      if (trackerList.length === 0) {
        const toInsert = defaultTrackers.map((t, i) => ({
          ...t,
          user_id: user.id,
          sort_order: i,
        }));
        trackerList = localDB.insertTrackers(toInsert);
      }
    } else {
      let { data } = await supabase
        .from('trackers')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('sort_order');

      if (!data || data.length === 0) {
        const toInsert = defaultTrackers.map((t, i) => ({
          ...t,
          user_id: user.id,
          sort_order: i,
        }));
        const { data: inserted } = await supabase
          .from('trackers')
          .insert(toInsert)
          .select();
        data = inserted || [];
      }
      trackerList = data;
    }

    setTrackers(trackerList);

    // Load this week's entries
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekStartStr = weekStart.toISOString().split('T')[0];

    let weekEntries;
    if (useLocalMode) {
      weekEntries = localDB.getTrackerEntries(user.id, weekStartStr);
    } else {
      const { data } = await supabase
        .from('tracker_entries')
        .select('*')
        .eq('user_id', user.id)
        .gte('entry_date', weekStartStr);
      weekEntries = data || [];
    }

    const entriesMap = {};
    weekEntries.forEach((e) => {
      const key = `${e.tracker_id}_${e.entry_date}`;
      entriesMap[key] = e;
    });
    setEntries(entriesMap);
    setLoading(false);
  };

  const toggleHabit = async (trackerId, date) => {
    const key = `${trackerId}_${date}`;
    const existing = entries[key];

    if (useLocalMode) {
      const saved = localDB.upsertTrackerEntry({
        tracker_id: trackerId,
        user_id: user.id,
        entry_date: date,
        completed: existing ? !existing.completed : true,
      });
      setEntries((prev) => ({ ...prev, [key]: saved }));
    } else if (existing) {
      const newCompleted = !existing.completed;
      await supabase
        .from('tracker_entries')
        .update({ completed: newCompleted })
        .eq('id', existing.id);
      setEntries((prev) => ({
        ...prev,
        [key]: { ...existing, completed: newCompleted },
      }));
    } else {
      const { data } = await supabase
        .from('tracker_entries')
        .insert({
          tracker_id: trackerId,
          user_id: user.id,
          entry_date: date,
          completed: true,
        })
        .select()
        .single();
      if (data) {
        setEntries((prev) => ({ ...prev, [key]: data }));
      }
    }
  };

  const updateNumericValue = async (trackerId, date, value) => {
    const key = `${trackerId}_${date}`;
    const numValue = parseFloat(value) || 0;

    if (useLocalMode) {
      const saved = localDB.upsertTrackerEntry({
        tracker_id: trackerId,
        user_id: user.id,
        entry_date: date,
        value: numValue,
      });
      setEntries((prev) => ({ ...prev, [key]: saved }));
    } else {
      const existing = entries[key];
      if (existing) {
        await supabase
          .from('tracker_entries')
          .update({ value: numValue })
          .eq('id', existing.id);
        setEntries((prev) => ({
          ...prev,
          [key]: { ...existing, value: numValue },
        }));
      } else {
        const { data } = await supabase
          .from('tracker_entries')
          .insert({
            tracker_id: trackerId,
            user_id: user.id,
            entry_date: date,
            value: numValue,
          })
          .select()
          .single();
        if (data) {
          setEntries((prev) => ({ ...prev, [key]: data }));
        }
      }
    }
  };

  const addTracker = async (tracker) => {
    if (useLocalMode) {
      const saved = localDB.insertTracker({
        ...tracker,
        user_id: user.id,
        sort_order: trackers.length,
      });
      setTrackers((prev) => [...prev, saved]);
    } else {
      const { data } = await supabase
        .from('trackers')
        .insert({
          ...tracker,
          user_id: user.id,
          sort_order: trackers.length,
        })
        .select()
        .single();
      if (data) {
        setTrackers((prev) => [...prev, data]);
      }
    }
    setShowAddModal(false);
  };

  const booleanTrackers = trackers.filter((t) => t.tracker_type === 'boolean');
  const numericTrackers = trackers.filter((t) => t.tracker_type === 'numeric');

  if (loading) {
    return (
      <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <p style={{ color: 'var(--text-muted)' }}>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Trackers</h1>
      </div>

      {booleanTrackers.length > 0 && (
        <div className="card">
          <div className="card-title">Hábitos Diários</div>
          <HabitGrid
            trackers={booleanTrackers}
            entries={entries}
            onToggle={toggleHabit}
          />
        </div>
      )}

      {numericTrackers.length > 0 && (
        <div className="card">
          <div className="card-title">Trackers Numéricos</div>
          <div className="numeric-trackers">
            {numericTrackers.map((tracker) => (
              <NumericTracker
                key={tracker.id}
                tracker={tracker}
                entry={entries[`${tracker.id}_${today}`]}
                onUpdate={(value) =>
                  updateNumericValue(tracker.id, today, value)
                }
              />
            ))}
          </div>
        </div>
      )}

      <button
        className="btn btn-outline btn-full add-tracker-btn"
        onClick={() => setShowAddModal(true)}
      >
        ➕ Novo Tracker
      </button>

      {showAddModal && (
        <AddTrackerModal
          onAdd={addTracker}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </div>
  );
}
