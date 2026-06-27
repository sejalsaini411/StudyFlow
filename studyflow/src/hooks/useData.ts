import { useState, useEffect } from "react";
import { getData, saveData } from "../store";
import type { AppData } from "../types";

export function useAsyncData() {
  const [data, setData] = useState<AppData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = () => {
    setLoading(true);
    setError(null);
    try {
      const d = getData();
      setData(d);
      setLoading(false);
    } catch (err: any) {
      setError(err?.message || "Failed to load data");
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const save = (updated: AppData) => {
    setData(updated);
    saveData(updated);
  };

  return { data, loading, error, refresh, save };
}

export function useLocalData() {
  const [data, setData] = useState<AppData>(getData);

  const refresh = () => {
    setData(getData());
  };

  const save = (updated: AppData) => {
    setData(updated);
    saveData(updated);
  };

  return { data, refresh, save };
}
