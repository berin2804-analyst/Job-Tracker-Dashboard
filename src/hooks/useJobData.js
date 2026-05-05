import { useState, useEffect, useCallback, useRef } from 'react';
import { REFRESH_INTERVAL, isUsingMockData } from '../config/dataSource';
import { fetchSheetData } from '../services/sheetsService';
import { fullTimeMockData, partTimeMockData } from '../data/mockData';

export function useJobData(mode) {
  const [data,         setData]         = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error,        setError]        = useState(null);
  const [lastUpdated,  setLastUpdated]  = useState(null);
  const [usingMock,    setUsingMock]    = useState(false);
  const [localItems,   setLocalItems]   = useState([]);
  const hasLoaded = useRef(false);

  const fetchData = useCallback(async ({ silent = false } = {}) => {
    if (!hasLoaded.current) {
      setLoading(true);
    } else if (!silent) {
      setIsRefreshing(true);
    }

    if (isUsingMockData()) {
      const mock = mode === 'fulltime' ? fullTimeMockData : partTimeMockData;
      if (!hasLoaded.current) await new Promise(r => setTimeout(r, 600));
      setData(mock);
      setUsingMock(true);
      setError(null);
      setLastUpdated(new Date());
      hasLoaded.current = true;
      setLoading(false);
      setIsRefreshing(false);
      return;
    }

    try {
      const rows = await fetchSheetData(mode);
      setData(rows);
      setError(null);
      setUsingMock(false);
    } catch (err) {
      setError(err);
      const mock = mode === 'fulltime' ? fullTimeMockData : partTimeMockData;
      setData(mock);
      setUsingMock(true);
    } finally {
      setLastUpdated(new Date());
      hasLoaded.current = true;
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [mode]);

  useEffect(() => {
    hasLoaded.current = false;
    setData([]);
    setLocalItems([]);
    setError(null);
    fetchData();
    const interval = setInterval(() => fetchData({ silent: true }), REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchData]);

  const addLocalItem = useCallback((item) => {
    setLocalItems(prev => [{ ...item, id: 'local-' + Date.now() }, ...prev]);
  }, []);

  return {
    data: [...localItems, ...data],
    loading, isRefreshing, error, lastUpdated, usingMock,
    refetch: () => fetchData({ silent: false }),
    addLocalItem,
  };
}
