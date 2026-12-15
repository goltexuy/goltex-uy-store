// ./src/hooks/useLocalStorage.ts
'use client';

import { useState, useEffect, useRef } from 'react';

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const isHydratedRef = useRef(false);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item !== null) {
        setStoredValue(JSON.parse(item) as T);
      }
    } catch {
      // Ignore storage errors during hydration
    } finally {
      isHydratedRef.current = true;
    }
  }, [key]);

  useEffect(() => {
    if (!isHydratedRef.current) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
