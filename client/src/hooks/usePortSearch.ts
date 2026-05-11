import { useState, useEffect, useRef } from 'react';
import type { Port } from '../types';
import { searchPorts } from '../api/client';

export function usePortSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Port[]>([]);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    if (query.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    timerRef.current = setTimeout(async () => {
      try {
        const ports = await searchPorts(query);
        setResults(ports);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [query]);

  return { query, setQuery, results, loading };
}
