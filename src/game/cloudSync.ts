import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  clampInt,
  mergeProgress,
  sanitizeDayKey,
  sanitizeProgressForCloud,
  sanitizeStarsMap,
  sanitizeTheme,
} from './cloudMerge';
import type { SavedProgress } from './storage';

export { mergeProgress, sanitizeProgressForCloud };

function docDataToSavedProgress(data: Record<string, unknown>): SavedProgress {
  const rawStars = sanitizeStarsMap(data.levelStars);
  const levelStars: Record<number, number> = {};
  for (const [k, v] of Object.entries(rawStars)) {
    levelStars[Number(k)] = v;
  }
  const lp = sanitizeDayKey(data.lastPlayedDay);
  const ldc = sanitizeDayKey(data.lastDailyClaimDay);

  return {
    bestScore: clampInt(data.bestScore, 0, 100000000, 0),
    highestLevel: clampInt(data.highestLevel, 1, 100, 1),
    levelStars,
    coins: clampInt(data.coins, 0, 10000000, 0),
    claimedChests: clampInt(data.claimedChests, 0, 1000, 0),
    hintsLeft: clampInt(data.hintsLeft, 0, 99, 5),
    shufflesLeft: clampInt(data.shufflesLeft, 0, 99, 3),
    freezesLeft: clampInt(data.freezesLeft, 0, 99, 3),
    totalMatches: clampInt(data.totalMatches, 0, 10000000, 0),
    dailyStreak: clampInt(data.dailyStreak, 1, 10000, 1),
    lastPlayedDay: lp || null,
    lastDailyClaimDay: ldc || null,
    theme: sanitizeTheme(data.theme),
    muted: Boolean(data.muted),
    sfxVolume:
      typeof data.sfxVolume === 'number' && Number.isFinite(data.sfxVolume)
        ? Math.min(1, Math.max(0, data.sfxVolume))
        : 0.85,
    hapticsEnabled: typeof data.hapticsEnabled === 'boolean' ? data.hapticsEnabled : true,
    savedAt: Date.now(),
  };
}

export interface CloudLoadResult {
  exists: boolean;
  progress: SavedProgress | null;
}

export async function loadCloudProgress(uid: string): Promise<CloudLoadResult> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) {
      return { exists: false, progress: null };
    }
    return {
      exists: true,
      progress: docDataToSavedProgress(snap.data() as Record<string, unknown>),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudProgress(
  uid: string,
  progress: SavedProgress,
  docExists: boolean
): Promise<void> {
  const path = `users/${uid}`;
  const clean = sanitizeProgressForCloud(uid, progress);
  const ref = doc(db, 'users', uid);

  if (!docExists) {
    try {
      await setDoc(ref, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    const { uid: _omitUid, ...updatableFields } = clean;
    try {
      await updateDoc(ref, {
        ...updatableFields,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

export async function deleteCloudProgress(uid: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
