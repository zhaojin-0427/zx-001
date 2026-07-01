import type { ProjectData, HistoryState } from '../types';

const STORAGE_KEY = 'booth-scheduler-data';
const HISTORY_KEY = 'booth-scheduler-history';

export const saveToStorage = (data: ProjectData): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const loadFromStorage = (): ProjectData | null => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
};

export const saveHistory = (state: HistoryState): void => {
  const history = getHistory();
  history.push(state);
  if (history.length > 50) {
    history.shift();
  }
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
};

export const getHistory = (): HistoryState[] => {
  const stored = localStorage.getItem(HISTORY_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
};

export const clearHistory = (): void => {
  localStorage.removeItem(HISTORY_KEY);
};

export const exportToJson = (data: ProjectData): string => {
  return JSON.stringify(data, null, 2);
};

export const importFromJson = (jsonString: string): ProjectData | null => {
  try {
    const data = JSON.parse(jsonString);
    return data as ProjectData;
  } catch {
    return null;
  }
};

export const downloadJson = (data: ProjectData, filename: string = 'booth-schedule.json'): void => {
  const jsonString = exportToJson(data);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
