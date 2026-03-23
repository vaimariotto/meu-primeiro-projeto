/**
 * Local storage adapter — replaces Supabase when credentials aren't configured.
 * All data persists in localStorage so it survives page reloads.
 */

const isConfigured =
  import.meta.env.VITE_SUPABASE_URL &&
  import.meta.env.VITE_SUPABASE_ANON_KEY &&
  !import.meta.env.VITE_SUPABASE_URL.includes('your-project');

export const useLocalMode = !isConfigured;

// ---- Helpers ----
function getStore(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function setStore(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function uuid() {
  return crypto.randomUUID?.() || Math.random().toString(36).slice(2);
}

// ---- Auth ----
const USER_KEY = 'moodlog_user';

export const localAuth = {
  getUser() {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  },

  signUp(email, password) {
    const user = { id: uuid(), email, created_at: new Date().toISOString() };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  },

  signIn(email, password) {
    // In local mode, any email/password combo works
    let user = this.getUser();
    if (!user || user.email !== email) {
      user = { id: uuid(), email, created_at: new Date().toISOString() };
    }
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  },

  signOut() {
    localStorage.removeItem(USER_KEY);
  },
};

// ---- Database (mood_entries) ----
const ENTRIES_KEY = 'moodlog_entries';

export const localDB = {
  // mood_entries
  getMoodEntries(userId, filters = {}) {
    let entries = getStore(ENTRIES_KEY).filter((e) => e.user_id === userId);
    if (filters.gte) entries = entries.filter((e) => e.entry_date >= filters.gte);
    if (filters.lte) entries = entries.filter((e) => e.entry_date <= filters.lte);
    if (filters.eq_date) entries = entries.filter((e) => e.entry_date === filters.eq_date);
    return entries.sort((a, b) => a.entry_date.localeCompare(b.entry_date));
  },

  upsertMoodEntry(entry) {
    const entries = getStore(ENTRIES_KEY);
    const idx = entries.findIndex(
      (e) => e.user_id === entry.user_id && e.entry_date === entry.entry_date
    );
    if (idx >= 0) {
      entries[idx] = { ...entries[idx], ...entry };
    } else {
      entries.push({ id: uuid(), created_at: new Date().toISOString(), ...entry });
    }
    setStore(ENTRIES_KEY, entries);
    return entries[idx >= 0 ? idx : entries.length - 1];
  },

  // trackers
  getTrackers(userId) {
    return getStore('moodlog_trackers').filter((t) => t.user_id === userId && t.is_active !== false);
  },

  insertTrackers(trackers) {
    const all = getStore('moodlog_trackers');
    const withIds = trackers.map((t) => ({ id: uuid(), created_at: new Date().toISOString(), is_active: true, ...t }));
    setStore('moodlog_trackers', [...all, ...withIds]);
    return withIds;
  },

  insertTracker(tracker) {
    return this.insertTrackers([tracker])[0];
  },

  // tracker_entries
  getTrackerEntries(userId, sinceDate) {
    return getStore('moodlog_tracker_entries').filter(
      (e) => e.user_id === userId && e.entry_date >= sinceDate
    );
  },

  upsertTrackerEntry(entry) {
    const entries = getStore('moodlog_tracker_entries');
    const idx = entries.findIndex(
      (e) => e.tracker_id === entry.tracker_id && e.entry_date === entry.entry_date
    );
    if (idx >= 0) {
      entries[idx] = { ...entries[idx], ...entry };
    } else {
      entries.push({ id: uuid(), created_at: new Date().toISOString(), ...entry });
    }
    setStore('moodlog_tracker_entries', entries);
    return entries[idx >= 0 ? idx : entries.length - 1];
  },
};
