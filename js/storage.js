import { isValidProject } from './state.js';

const KEY = 'project-hub:v1';

export function readStorage() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') throw new Error('bad root');
    if (!Array.isArray(data.projects)) throw new Error('bad projects');
    if (!data.projects.every(isValidProject)) throw new Error('bad item');
    const theme = (data.theme === 'dark' || data.theme === 'light') ? data.theme : null;
    const viewMode = (data.viewMode === 'grid' || data.viewMode === 'list') ? data.viewMode : 'grid';
    return { projects: data.projects, theme, viewMode };
  } catch (e) {
    console.warn('Storage повреждён или недоступен:', e);
    return null;
  }
}

export function writeStorage(projects, theme, viewMode) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ projects, theme, viewMode }));
  } catch (e) {
    console.warn('Запись в storage не удалась, работаем в памяти:', e);
  }
}