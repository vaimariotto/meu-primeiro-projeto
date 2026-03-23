import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { useLocalMode, localDB } from '../lib/localStore';
import { useAuth } from '../contexts/AuthContext';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import './HistoryPage.css';

const moodEmojis = ['', '😢', '😕', '😐', '🙂', '😄'];
const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const monthNames = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

export default function HistoryPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    if (!user) return;
    const fetchEntries = async () => {
      const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
      const endOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
      const gte = startOfMonth.toISOString().split('T')[0];
      const lte = endOfMonth.toISOString().split('T')[0];

      let data;
      if (useLocalMode) {
        data = localDB.getMoodEntries(user.id, { gte, lte });
      } else {
        const res = await supabase
          .from('mood_entries')
          .select('*')
          .eq('user_id', user.id)
          .gte('entry_date', gte)
          .lte('entry_date', lte)
          .order('entry_date', { ascending: true });
        data = res.data || [];
      }

      setEntries(data);
    };
    fetchEntries();
  }, [user, currentMonth]);

  const weekChartData = useMemo(() => {
    const today = new Date();
    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const entry = entries.find((e) => e.entry_date === dateStr);
      last7.push({
        day: dayNames[d.getDay()],
        mood: entry?.mood || null,
        energy: entry?.energy || null,
      });
    }
    return last7;
  }, [entries]);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const entry = entries.find((e) => e.entry_date === dateStr);
      days.push({ day: d, mood: entry?.mood || null, dateStr });
    }
    return days;
  }, [entries, currentMonth]);

  const stats = useMemo(() => {
    if (!entries.length) return null;
    const avg = entries.reduce((s, e) => s + e.mood, 0) / entries.length;
    const allTags = entries.flatMap((e) => e.tags || []);
    const tagCounts = {};
    allTags.forEach((t) => (tagCounts[t] = (tagCounts[t] || 0) + 1));
    const topTag = Object.entries(tagCounts).sort((a, b) => b[1] - a[1])[0];

    let streak = 0;
    const sorted = [...entries].sort((a, b) => b.entry_date.localeCompare(a.entry_date));
    for (const e of sorted) {
      const expected = new Date();
      expected.setDate(expected.getDate() - streak);
      if (e.entry_date === expected.toISOString().split('T')[0]) {
        streak++;
      } else {
        break;
      }
    }

    return {
      avg: avg.toFixed(1),
      topTag: topTag ? topTag[0] : null,
      streak,
      total: entries.length,
    };
  }, [entries]);

  const changeMonth = (delta) => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + delta, 1)
    );
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload?.[0]?.value) {
      return (
        <div className="chart-tooltip">
          {moodEmojis[payload[0].value]} {payload[0].value}/5
        </div>
      );
    }
    return null;
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Histórico</h1>
      </div>

      <div className="card">
        <div className="card-title">Última semana</div>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={140}>
            <LineChart data={weekChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-100)" />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[1, 5]}
                ticks={[1, 2, 3, 4, 5]}
                tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
                axisLine={false}
                tickLine={false}
                width={20}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="mood"
                stroke="var(--primary-500)"
                strokeWidth={2.5}
                dot={{ fill: 'var(--primary-500)', r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: 'var(--primary-600)' }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="calendar-header">
          <button className="calendar-nav" onClick={() => changeMonth(-1)}>
            ←
          </button>
          <span className="calendar-month">
            {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </span>
          <button className="calendar-nav" onClick={() => changeMonth(1)}>
            →
          </button>
        </div>

        <div className="calendar-grid">
          {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
            <div key={i} className="calendar-weekday">
              {d}
            </div>
          ))}
          {calendarDays.map((day, i) =>
            day ? (
              <div
                key={i}
                className={`calendar-day ${day.mood ? 'has-mood' : ''}`}
                style={day.mood ? { '--dot-color': `var(--mood-${day.mood})` } : {}}
              >
                <span>{day.day}</span>
                {day.mood && <span className="calendar-dot" />}
              </div>
            ) : (
              <div key={i} className="calendar-day calendar-day--empty" />
            )
          )}
        </div>
      </div>

      {stats && (
        <div className="card stats-card">
          <div className="card-title">Resumo do mês</div>
          <div className="stats-grid">
            <div className="stat">
              <span className="stat-value">
                {moodEmojis[Math.round(stats.avg)]} {stats.avg}
              </span>
              <span className="stat-label">Média</span>
            </div>
            <div className="stat">
              <span className="stat-value">{stats.streak}🔥</span>
              <span className="stat-label">Sequência</span>
            </div>
            <div className="stat">
              <span className="stat-value">{stats.total}</span>
              <span className="stat-label">Registros</span>
            </div>
            {stats.topTag && (
              <div className="stat">
                <span className="stat-value">{stats.topTag}</span>
                <span className="stat-label">Top Tag</span>
              </div>
            )}
          </div>
        </div>
      )}

      {entries.length > 0 && (
        <div className="card">
          <div className="card-title">Registros recentes</div>
          <div className="entries-list">
            {[...entries].reverse().slice(0, 7).map((entry) => (
              <div key={entry.id || entry.entry_date} className="entry-item">
                <span className="entry-emoji">{moodEmojis[entry.mood]}</span>
                <div className="entry-info">
                  <span className="entry-date">
                    {new Date(entry.entry_date + 'T00:00').toLocaleDateString('pt-BR', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                  {entry.note && (
                    <span className="entry-note">{entry.note}</span>
                  )}
                </div>
                {entry.tags?.length > 0 && (
                  <span className="entry-tags">{entry.tags.length} tags</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {entries.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon">📊</span>
          <p>Nenhum registro neste mês</p>
          <p className="empty-hint">Registre seu humor para ver o histórico aqui</p>
        </div>
      )}
    </div>
  );
}
