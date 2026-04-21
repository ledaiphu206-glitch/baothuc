// ============================================
//  BaoThuc — Shared App State & Utilities
// ============================================

const STORAGE_KEY = 'baothuc_alarms';
const ACTIVE_KEY  = 'baothuc_active_alarm';

// ---------- Alarm CRUD ----------
function getAlarms() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveAlarms(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}
function getAlarm(id) {
  return getAlarms().find(a => a.id === id) || null;
}
function addAlarm(alarm) {
  const list = getAlarms();
  alarm.id = 'alarm_' + Date.now();
  list.push(alarm);
  saveAlarms(list);
  return alarm;
}
function updateAlarm(alarm) {
  const list = getAlarms().map(a => a.id === alarm.id ? alarm : a);
  saveAlarms(list);
}
function deleteAlarm(id) {
  saveAlarms(getAlarms().filter(a => a.id !== id));
}
function toggleAlarm(id) {
  const list = getAlarms().map(a => a.id === id ? {...a, enabled: !a.enabled} : a);
  saveAlarms(list);
  return list.find(a => a.id === id);
}

// ---------- Active alarm (which alarm is ringing) ----------
function setActiveAlarm(id) { localStorage.setItem(ACTIVE_KEY, id); }
function getActiveAlarm() {
  const id = localStorage.getItem(ACTIVE_KEY);
  return id ? getAlarm(id) : null;
}
function clearActiveAlarm() { localStorage.removeItem(ACTIVE_KEY); }

// ---------- Format helpers ----------
function formatTime(h, m) {
  return String(h).padStart(2,'0') + ':' + String(m).padStart(2,'0');
}
function formatDays(days) {
  const labels = ['CN','T2','T3','T4','T5','T6','T7'];
  if (!days || days.length === 0) return 'Không lặp';
  if (days.length === 7) return 'Mỗi ngày';
  if (JSON.stringify([...days].sort()) === JSON.stringify([1,2,3,4,5])) return 'Thứ 2–6';
  if (JSON.stringify([...days].sort()) === JSON.stringify([0,6])) return 'Cuối tuần';
  return [...days].sort().map(d => labels[d]).join('  ');
}
function timeUntilAlarm(h, m) {
  const now = new Date();
  let diff = h * 60 + m - now.getHours() * 60 - now.getMinutes();
  if (diff <= 0) diff += 1440;
  const hh = Math.floor(diff / 60), mm = diff % 60;
  if (hh === 0) return `Còn ${mm} phút`;
  return `Còn ${hh}h ${mm > 0 ? mm + 'm' : ''}`;
}
function typeLabel(t) {
  return t === 'math' ? 'Toán học' : t === 'history' ? 'Lịch sử VN' : 'Ngẫu nhiên';
}
function typeIcon(t) {
  return t === 'math' ? '🧮' : t === 'history' ? '📜' : '🎲';
}
function diffLabel(d) {
  return d === 'easy' ? 'Dễ 🟢' : d === 'medium' ? 'Vừa 🟡' : 'Khó 🔴';
}

// ---------- Seed demo alarms if empty ----------
function seedIfEmpty() {
  if (getAlarms().length === 0) {
    const demos = [
      { id:'alarm_demo1', name:'Đi học', hour:7, minute:30,
        days:[1,2,3,4,5], type:'math', difficulty:'easy', enabled:true },
      { id:'alarm_demo2', name:'Tập gym', hour:6, minute:0,
        days:[6,0], type:'history', difficulty:'medium', enabled:false },
    ];
    saveAlarms(demos);
  }
}
