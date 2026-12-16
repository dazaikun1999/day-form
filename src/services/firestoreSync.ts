import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  getDocs,
  writeBatch
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { 
  AppState, 
  CollectionKey, 
  Habit, 
  Task, 
  Goal, 
  Activity, 
  SleepSession, 
  WaterLog, 
  Meal, 
  JournalEntry 
} from '../types';

export const COLLECTION_MAP: Record<CollectionKey, string> = {
  habits: 'habits',
  tasks: 'tasks',
  goals: 'goals',
  activity: 'activity',
  sleep: 'sleep',
  wlogs: 'waterLogs',
  meals: 'meals',
  journal: 'journal'
};

// Strips undefined or disallowed properties to ensure strict rules compliance
function sanitizeItem(item: any, collection: CollectionKey, userId: string) {
  const base = {
    id: String(item.id),
    userId,
    created: Number(item.created) || Date.now()
  };

  switch (collection) {
    case 'habits':
      return {
        ...base,
        name: String(item.name || '').slice(0, 140),
        cat: item.cat || 'Health',
        ...(item.time ? { time: String(item.time).slice(0, 20) } : {})
      };
    case 'tasks':
      return {
        ...base,
        title: String(item.title || '').slice(0, 200),
        pri: item.pri || 'Medium',
        done: Boolean(item.done),
        ...(item.due ? { due: String(item.due).slice(0, 20) } : {}),
        ...(item.doneAt ? { doneAt: String(item.doneAt).slice(0, 20) } : {}),
        ...(item.notes ? { notes: String(item.notes).slice(0, 1000) } : {})
      };
    case 'goals':
      return {
        ...base,
        title: String(item.title || '').slice(0, 200),
        cat: item.cat || 'Health',
        target: Math.max(1, Number(item.target) || 1),
        prog: Math.max(0, Number(item.prog) || 0),
        ...(item.due ? { due: String(item.due).slice(0, 20) } : {})
      };
    case 'activity':
      return {
        ...base,
        type: item.type || 'Walking',
        date: String(item.date || '').slice(0, 20),
        ...(item.min !== undefined && item.min !== '' ? { min: Math.max(0, Number(item.min)) } : {}),
        ...(item.steps !== undefined && item.steps !== '' ? { steps: Math.max(0, Number(item.steps)) } : {}),
        ...(item.km !== undefined && item.km !== '' ? { km: Math.max(0, Number(item.km)) } : {})
      };
    case 'sleep':
      return {
        ...base,
        bed: String(item.bed || '22:00').slice(0, 20),
        wake: String(item.wake || '06:00').slice(0, 20),
        date: String(item.date || '').slice(0, 20),
        q: String(item.q || '3').slice(0, 1),
        ...(item.notes ? { notes: String(item.notes).slice(0, 500) } : {})
      };
    case 'wlogs':
      return {
        ...base,
        ml: Math.max(0, Number(item.ml) || 0),
        date: String(item.date || '').slice(0, 20)
      };
    case 'meals':
      return {
        ...base,
        name: String(item.name || '').slice(0, 150),
        cat: item.cat || 'Lunch',
        date: String(item.date || '').slice(0, 20),
        ...(item.kcal !== undefined && item.kcal !== '' ? { kcal: Math.max(0, Number(item.kcal)) } : {})
      };
    case 'journal':
      return {
        ...base,
        mood: item.mood || 'Good',
        text: String(item.text || '').slice(0, 5000),
        date: String(item.date || '').slice(0, 20),
        ...(item.tags ? { tags: String(item.tags).slice(0, 200) } : {})
      };
    default:
      return base;
  }
}

export async function syncSaveItemToFirestore(
  collectionKey: CollectionKey,
  item: any,
  userId: string
) {
  const firestoreColName = COLLECTION_MAP[collectionKey];
  const path = `users/${userId}/${firestoreColName}/${item.id}`;
  const sanitized = sanitizeItem(item, collectionKey, userId);

  try {
    await setDoc(doc(db, 'users', userId, firestoreColName, item.id), sanitized);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function syncDeleteItemFromFirestore(
  collectionKey: CollectionKey,
  itemId: string,
  userId: string
) {
  const firestoreColName = COLLECTION_MAP[collectionKey];
  const path = `users/${userId}/${firestoreColName}/${itemId}`;

  try {
    await deleteDoc(doc(db, 'users', userId, firestoreColName, itemId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function syncUserProfileToFirestore(
  profileState: Partial<AppState>,
  userId: string
) {
  const path = `users/${userId}`;
  const payload: Record<string, any> = {
    userId,
    updatedAt: new Date().toISOString()
  };

  if (profileState.name !== undefined) payload.name = String(profileState.name).slice(0, 100);
  if (profileState.waterT !== undefined) payload.waterT = Math.max(0, Number(profileState.waterT));
  if (profileState.sleepT !== undefined) payload.sleepT = Math.max(0, Number(profileState.sleepT));
  if (profileState.stepsT !== undefined) payload.stepsT = Math.max(0, Number(profileState.stepsT));
  if (profileState.theme !== undefined) payload.theme = profileState.theme;
  if (profileState.done !== undefined) payload.done = profileState.done;
  if (profileState.read !== undefined) payload.read = profileState.read;
  if (profileState.sbx !== undefined) payload.sbx = Boolean(profileState.sbx);

  try {
    await setDoc(doc(db, 'users', userId), payload, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// Initial upload of existing local records to Firestore when a user signs in with local items
export async function initialSyncLocalDataToFirestore(
  localState: AppState,
  userId: string
) {
  try {
    const userDocRef = doc(db, 'users', userId);
    await setDoc(userDocRef, {
      userId,
      name: localState.name || '',
      waterT: localState.waterT || 2000,
      sleepT: localState.sleepT || 8,
      stepsT: localState.stepsT || 8000,
      theme: localState.theme || 'system',
      done: localState.done || {},
      read: localState.read || {},
      sbx: !!localState.sbx,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    const collections: CollectionKey[] = [
      'habits', 'tasks', 'goals', 'activity', 'sleep', 'wlogs', 'meals', 'journal'
    ];

    for (const key of collections) {
      const items = localState[key] as any[];
      if (items && items.length > 0) {
        const firestoreColName = COLLECTION_MAP[key];
        const existingDocs = await getDocs(collection(db, 'users', userId, firestoreColName));
        if (existingDocs.empty) {
          const batch = writeBatch(db);
          for (const it of items) {
            const sanitized = sanitizeItem(it, key, userId);
            batch.set(doc(db, 'users', userId, firestoreColName, it.id), sanitized);
          }
          await batch.commit();
        }
      }
    }
  } catch (err) {
    console.error('Initial sync error:', err);
  }
}

// Set up real-time onSnapshot listeners for user and all subcollections
export function subscribeToUserData(
  userId: string,
  onProfileUpdate: (profile: Partial<AppState>) => void,
  onCollectionUpdate: (key: CollectionKey, items: any[]) => void
) {
  const unsubscribers: (() => void)[] = [];

  // User Profile Document
  const userPath = `users/${userId}`;
  const unsubUser = onSnapshot(
    doc(db, 'users', userId),
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        onProfileUpdate({
          name: data.name ?? '',
          waterT: data.waterT ?? 2000,
          sleepT: data.sleepT ?? 8,
          stepsT: data.stepsT ?? 8000,
          theme: data.theme ?? 'system',
          done: data.done ?? {},
          read: data.read ?? {},
          sbx: data.sbx ?? false
        });
      }
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, userPath);
    }
  );
  unsubscribers.push(unsubUser);

  // Subcollections
  const collectionKeys: CollectionKey[] = [
    'habits',
    'tasks',
    'goals',
    'activity',
    'sleep',
    'wlogs',
    'meals',
    'journal'
  ];

  for (const key of collectionKeys) {
    const firestoreColName = COLLECTION_MAP[key];
    const path = `users/${userId}/${firestoreColName}`;
    const unsub = onSnapshot(
      collection(db, 'users', userId, firestoreColName),
      (snapshot) => {
        const items = snapshot.docs.map((docSnap) => ({
          ...docSnap.data(),
          id: docSnap.id
        }));
        onCollectionUpdate(key, items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, path);
      }
    );
    unsubscribers.push(unsub);
  }

  return () => {
    unsubscribers.forEach((unsub) => unsub());
  };
}
