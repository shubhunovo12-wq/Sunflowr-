import { useCallback, useEffect, useState } from 'react';
import type { SavedItem } from '../types/sunflowr';

const SAVED_KEY = 'sunflowr_saved_items_v1';
const HANDS_KEY = 'sunflowr_raised_hands_v1';
const REACTIONS_KEY = 'sunflowr_note_reactions_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function useSavedItems() {
  const [savedItems, setSavedItems] = useState<SavedItem[]>(() => readJson<SavedItem[]>(SAVED_KEY, []));
  const [raisedHands, setRaisedHands] = useState<string[]>(() => readJson<string[]>(HANDS_KEY, []));
  const [noteReactions, setNoteReactions] = useState<Record<string, boolean>>(() =>
    readJson<Record<string, boolean>>(REACTIONS_KEY, {})
  );

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === SAVED_KEY) setSavedItems(readJson<SavedItem[]>(SAVED_KEY, []));
      if (e.key === HANDS_KEY) setRaisedHands(readJson<string[]>(HANDS_KEY, []));
      if (e.key === REACTIONS_KEY) setNoteReactions(readJson<Record<string, boolean>>(REACTIONS_KEY, {}));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const isSaved = useCallback(
    (kind: SavedItem['kind'], id: string) => savedItems.some((item) => item.key === `${kind}:${id}`),
    [savedItems]
  );

  const toggleSave = useCallback((item: Omit<SavedItem, 'key' | 'savedAt'>) => {
    const key = `${item.kind}:${item.id}`;
    setSavedItems((prev) => {
      const exists = prev.some((i) => i.key === key);
      const next = exists
        ? prev.filter((i) => i.key !== key)
        : [{ ...item, key, savedAt: Date.now() }, ...prev].slice(0, 40);
      writeJson(SAVED_KEY, next);
      return next;
    });
  }, []);

  const removeSaved = useCallback((key: string) => {
    setSavedItems((prev) => {
      const next = prev.filter((i) => i.key !== key);
      writeJson(SAVED_KEY, next);
      return next;
    });
  }, []);

  const hasRaisedHand = useCallback((circleId: string) => raisedHands.includes(circleId), [raisedHands]);

  const markHandRaised = useCallback((circleId: string) => {
    setRaisedHands((prev) => {
      if (prev.includes(circleId)) return prev;
      const next = [...prev, circleId];
      writeJson(HANDS_KEY, next);
      return next;
    });
  }, []);

  const hasReacted = useCallback(
    (noteId: string, reaction: 'inspiring' | 'helpful') => Boolean(noteReactions[`${noteId}:${reaction}`]),
    [noteReactions]
  );

  const markReacted = useCallback((noteId: string, reaction: 'inspiring' | 'helpful') => {
    setNoteReactions((prev) => {
      const key = `${noteId}:${reaction}`;
      if (prev[key]) return prev;
      const next = { ...prev, [key]: true };
      writeJson(REACTIONS_KEY, next);
      return next;
    });
  }, []);

  return {
    savedItems,
    isSaved,
    toggleSave,
    removeSaved,
    hasRaisedHand,
    markHandRaised,
    hasReacted,
    markReacted,
  };
}
