import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CollectionState, FigureRecord } from '../types/models';

const STORAGE_KEY = '@minifig-tracker/collection-v1';
const SAVE_DEBOUNCE_MS = 400;

const EMPTY_RECORD: FigureRecord = { owned: false, wishlist: false };

interface CollectionContextValue {
  records: CollectionState;
  isLoaded: boolean;
  getRecord: (figureId: string) => FigureRecord;
  toggleOwned: (figureId: string) => void;
  toggleWishlist: (figureId: string) => void;
  updateRecord: (figureId: string, patch: Partial<FigureRecord>) => void;
}

const CollectionContext = createContext<CollectionContextValue | undefined>(undefined);

export function CollectionProvider({ children }: { children: React.ReactNode }) {
  const [records, setRecords] = useState<CollectionState>({});
  const [isLoaded, setIsLoaded] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setRecords(JSON.parse(raw));
      } finally {
        setIsLoaded(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(records)).catch(() => {});
    }, SAVE_DEBOUNCE_MS);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [records, isLoaded]);

  const getRecord = useCallback(
    (figureId: string) => records[figureId] ?? EMPTY_RECORD,
    [records]
  );

  const updateRecord = useCallback((figureId: string, patch: Partial<FigureRecord>) => {
    setRecords((prev) => {
      const current = prev[figureId] ?? EMPTY_RECORD;
      const next = { ...current, ...patch };
      return { ...prev, [figureId]: next };
    });
  }, []);

  const toggleOwned = useCallback((figureId: string) => {
    setRecords((prev) => {
      const current = prev[figureId] ?? EMPTY_RECORD;
      const nextOwned = !current.owned;
      return {
        ...prev,
        [figureId]: {
          ...current,
          owned: nextOwned,
          wishlist: nextOwned ? false : current.wishlist,
        },
      };
    });
  }, []);

  const toggleWishlist = useCallback((figureId: string) => {
    setRecords((prev) => {
      const current = prev[figureId] ?? EMPTY_RECORD;
      return { ...prev, [figureId]: { ...current, wishlist: !current.wishlist } };
    });
  }, []);

  const value = useMemo(
    () => ({ records, isLoaded, getRecord, toggleOwned, toggleWishlist, updateRecord }),
    [records, isLoaded, getRecord, toggleOwned, toggleWishlist, updateRecord]
  );

  return <CollectionContext.Provider value={value}>{children}</CollectionContext.Provider>;
}

export function useCollection() {
  const ctx = useContext(CollectionContext);
  if (!ctx) throw new Error('useCollection must be used within a CollectionProvider');
  return ctx;
}
