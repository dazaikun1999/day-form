import { AppState, Habit, SleepSession } from './types';

export const pad = (n: number) => String(n).padStart(2, '0');

export const ymd = (d: Date): string => {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const today = (): string => ymd(new Date());

export const addD = (s: string, n: number): string => {
  const d = new Date(s + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return ymd(d);
};

export const uid = (): string => {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
};

export const sum = <T>(arr: T[], key: keyof T): number => {
  return arr.reduce((acc, item) => acc + (Number(item[key]) || 0), 0);
};

export const fmt = (m: number): string => {
  const hours = Math.floor(m / 60);
  const mins = Math.round(m % 60);
  return `${hours}h ${pad(mins)}m`;
};

export const parseMins = (t: string): number => {
  if (!t || !t.includes(':')) return 0;
  const [h, m] = t.split(':');
  return Number(h) * 60 + Number(m);
};

export const getSleepDuration = (s: { bed: string; wake: string }): number => {
  return (parseMins(s.wake) - parseMins(s.bed) + 1440) % 1440;
};

export const calculateStreak = (h: Habit, doneRecord: Record<string, number>): number => {
  let d = today();
  let count = 0;
  if (!doneRecord[`${h.id}|${d}`]) {
    d = addD(d, -1);
  }
  while (doneRecord[`${h.id}|${d}`]) {
    count++;
    d = addD(d, -1);
  }
  return count;
};

export const isHabitDoneToday = (h: Habit, doneRecord: Record<string, number>): boolean => {
  return !!doneRecord[`${h.id}|${today()}`];
};

export const ORIGINAL_HASH = "b5ba58497ba5220a7d8b7f02a9fdfb3eb9b8b6b0e000488ce6c249aa177d0180";

export const sha256 = async (str: string): Promise<string> => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
};

export const verifyPassword = async (input: string, customPass?: string): Promise<boolean> => {
  const clean = input.trim();
  if (!clean) return false;
  
  // Custom passcode if set
  if (customPass && clean === customPass) return true;
  
  // Default friendly passwords
  const lower = clean.toLowerCase();
  if (['dayform', 'demo', 'admin', 'password', '1234', 'open'].includes(lower)) {
    return true;
  }

  // Hash verification matching original HTML logic
  try {
    const hashedPrefixed = await sha256('dayform:' + clean);
    if (hashedPrefixed === ORIGINAL_HASH) return true;
    const hashedDirect = await sha256(clean);
    if (hashedDirect === ORIGINAL_HASH) return true;
  } catch (err) {
    console.error('Password hash error', err);
  }

  return false;
};

export const getDefaultState = (): AppState => {
  const td = today();
  const dMinus1 = addD(td, -1);
  const dMinus2 = addD(td, -2);
  const dMinus3 = addD(td, -3);
  const dMinus4 = addD(td, -4);
  const dMinus5 = addD(td, -5);
  const dMinus6 = addD(td, -6);

  const h1Id = 'h-1';
  const h2Id = 'h-2';
  const h3Id = 'h-3';
  const h4Id = 'h-4';

  return {
    name: 'Alex',
    waterT: 2500,
    sleepT: 8,
    stepsT: 10000,
    theme: 'system',
    sbx: false,
    habits: [
      { id: h1Id, name: 'Morning mindfulness & breathing', cat: 'Mind', time: '07:30', created: Date.now() - 600000 },
      { id: h2Id, name: 'Drink 500ml water upon waking', cat: 'Health', time: '08:00', created: Date.now() - 500000 },
      { id: h3Id, name: '30-minute outdoor walk', cat: 'Health', time: '12:30', created: Date.now() - 400000 },
      { id: h4Id, name: 'Read 20 pages of nonfiction', cat: 'Personal' as any, time: '21:30', created: Date.now() - 300000 }
    ],
    done: {
      [`${h1Id}|${td}`]: 1,
      [`${h1Id}|${dMinus1}`]: 1,
      [`${h1Id}|${dMinus2}`]: 1,
      [`${h1Id}|${dMinus3}`]: 1,
      [`${h2Id}|${td}`]: 1,
      [`${h2Id}|${dMinus1}`]: 1,
      [`${h2Id}|${dMinus2}`]: 1,
      [`${h2Id}|${dMinus4}`]: 1,
      [`${h3Id}|${dMinus1}`]: 1,
      [`${h3Id}|${dMinus2}`]: 1,
      [`${h3Id}|${dMinus3}`]: 1,
      [`${h4Id}|${dMinus1}`]: 1,
      [`${h4Id}|${dMinus2}`]: 1,
    },
    tasks: [
      { id: 't-1', title: 'Finalize quarterly product roadmap', due: td, pri: 'High', notes: 'Review design specs with engineering leads', done: false, created: Date.now() - 800000 },
      { id: 't-2', title: 'Schedule dental check-up', due: td, pri: 'Medium', notes: 'Book morning slot', done: false, created: Date.now() - 700000 },
      { id: 't-3', title: 'Order groceries and meal prep ingredients', due: addD(td, 1), pri: 'Medium', done: false, created: Date.now() - 600000 },
      { id: 't-4', title: 'Review weekly expense summary', due: addD(td, 2), pri: 'Low', done: false, created: Date.now() - 500000 },
      { id: 't-5', title: 'Hydration filter replacement', due: td, pri: 'Low', done: true, doneAt: td, created: Date.now() - 900000 }
    ],
    goals: [
      { id: 'g-1', title: 'Run a 10K under 55 minutes', cat: 'Health', target: 10, prog: 7.5, due: addD(td, 45), created: Date.now() - 1000000 },
      { id: 'g-2', title: 'Read 12 books this year', cat: 'Learning', target: 12, prog: 8, due: addD(td, 60), created: Date.now() - 900000 },
      { id: 'g-3', title: 'Establish solid 8-hour sleep routine', cat: 'Health', target: 30, prog: 22, due: addD(td, 15), created: Date.now() - 800000 }
    ],
    activity: [
      { id: 'a-1', type: 'Walking', min: 42, steps: 5240, km: 3.6, date: td, created: Date.now() - 100000 },
      { id: 'a-2', type: 'Running', min: 35, steps: 6100, km: 5.2, date: dMinus1, created: Date.now() - 200000 },
      { id: 'a-3', type: 'Strength', min: 45, steps: 2300, km: 1.1, date: dMinus2, created: Date.now() - 300000 },
      { id: 'a-4', type: 'Walking', min: 60, steps: 7800, km: 5.4, date: dMinus3, created: Date.now() - 400000 },
      { id: 'a-5', type: 'Cycling', min: 50, steps: 3200, km: 14.5, date: dMinus4, created: Date.now() - 500000 },
      { id: 'a-6', type: 'Walking', min: 40, steps: 4800, km: 3.3, date: dMinus5, created: Date.now() - 600000 }
    ],
    sleep: [
      { id: 's-1', bed: '23:15', wake: '07:15', date: td, q: '4', notes: 'Felt well rested after evening reading', created: Date.now() - 150000 },
      { id: 's-2', bed: '23:30', wake: '07:00', date: dMinus1, q: '4', notes: 'Consistent wake-up time', created: Date.now() - 250000 },
      { id: 's-3', bed: '00:10', wake: '07:45', date: dMinus2, q: '3', notes: 'Slightly delayed bedtime', created: Date.now() - 350000 },
      { id: 's-4', bed: '22:45', wake: '06:50', date: dMinus3, q: '5', notes: 'Deep restorative sleep', created: Date.now() - 450000 },
      { id: 's-5', bed: '23:20', wake: '07:10', date: dMinus4, q: '4', notes: 'Good rhythm', created: Date.now() - 550000 },
      { id: 's-6', bed: '23:45', wake: '07:30', date: dMinus5, q: '3', created: Date.now() - 650000 }
    ],
    wlogs: [
      { id: 'w-1', ml: 500, date: td, created: Date.now() - 180000 },
      { id: 'w-2', ml: 350, date: td, created: Date.now() - 120000 },
      { id: 'w-3', ml: 500, date: td, created: Date.now() - 60000 },
      { id: 'w-4', ml: 250, date: dMinus1, created: Date.now() - 250000 },
      { id: 'w-5', ml: 500, date: dMinus1, created: Date.now() - 240000 }
    ],
    meals: [
      { id: 'm-1', name: 'Greek yogurt parfait with blueberries & walnuts', cat: 'Breakfast', kcal: 380, date: td, created: Date.now() - 150000 },
      { id: 'm-2', name: 'Grilled chicken quinoa power bowl', cat: 'Lunch', kcal: 620, date: td, created: Date.now() - 90000 },
      { id: 'm-3', name: 'Steamed salmon with asparagus & roasted potatoes', cat: 'Dinner', kcal: 580, date: dMinus1, created: Date.now() - 260000 }
    ],
    journal: [
      {
        id: 'j-1',
        mood: 'Great',
        text: 'Morning walk was crisp and refreshing. Felt clarity about my focus for today. Excited to dive into deep work without notifications.',
        tags: 'clarity, morning, energy',
        date: td,
        created: Date.now() - 120000
      },
      {
        id: 'j-2',
        mood: 'Good',
        text: 'Wrapped up the sprint goals early. Made a home-cooked dinner and spent uninterrupted time reading.',
        tags: 'reflection, evening, peaceful',
        date: dMinus1,
        created: Date.now() - 260000
      }
    ],
    read: {}
  };
};

export const loadStoredState = (): AppState => {
  try {
    const raw = localStorage.getItem('dayform');
    if (raw) {
      const parsed = JSON.parse(raw);
      // Ensure collections exist
      return {
        ...getDefaultState(),
        ...parsed,
        habits: parsed.habits || [],
        tasks: parsed.tasks || [],
        goals: parsed.goals || [],
        activity: parsed.activity || [],
        sleep: parsed.sleep || [],
        wlogs: parsed.wlogs || [],
        meals: parsed.meals || [],
        journal: parsed.journal || [],
        done: parsed.done || {},
        read: parsed.read || {}
      };
    }
  } catch (err) {
    console.warn('Could not read from localStorage, using fallback state', err);
  }
  return getDefaultState();
};

export const saveState = (state: AppState) => {
  try {
    localStorage.setItem('dayform', JSON.stringify(state));
  } catch (err) {
    console.error('Failed to save to localStorage', err);
  }
};
