import { useState, useEffect, useCallback } from 'react';
import { loadFromDB, saveToDB } from '../utils/indexedDB';

export function usePersistentState<T>(key: string, initialValue: T) {
  const [state, setState] = useState<T>(initialValue);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      try {
        const storedValue = await loadFromDB(key);
        if (mounted) {
          if (storedValue !== undefined && storedValue !== null) {
            setState(storedValue);
          } else {
            // Not in DB yet, save the initial value
            await saveToDB(key, initialValue);
          }
          setIsLoaded(true);
        }
      } catch (error) {
        console.error(`Failed to load ${key} from IndexedDB:`, error);
        if (mounted) setIsLoaded(true);
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, [key]); // We assume initialValue is stable for the same key

  const setPersistentState = useCallback(
    async (newValue: T | ((prev: T) => T)) => {
      setState((prevValue) => {
        const valueToStore = typeof newValue === 'function' ? (newValue as (prev: T) => T)(prevValue) : newValue;
        
        // Fire and forget save
        saveToDB(key, valueToStore).catch(e => console.error(`Failed to save ${key} to IndexedDB`, e));
        
        return valueToStore;
      });
    },
    [key]
  );

  return [state, setPersistentState, isLoaded] as const;
}
