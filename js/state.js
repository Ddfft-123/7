export const state = {
  projects: [],
  query: '',
  filter: 'all',
  theme: null,
  phase: 'loading',
  viewMode: 'grid'
};

const STATUSES = ['new', 'in_progress', 'done'];

export function getVisibleProjects() {
  const q = state.query.trim().toLowerCase();
  return state.projects.filter((p) => {
    const byStatus = state.filter === 'all' || p.status === state.filter;
    const byQuery = !q || p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    return byStatus && byQuery;
  });
}

export function getStats() {
  return {
    total: state.projects.length,
    working: state.projects.filter((p) => p.status === 'in_progress').length,
    done: state.projects.filter((p) => p.status === 'done').length,
  };
}

export function addProject(title, description) {
  const project = {
    id: crypto.randomUUID(),
    title: title.trim(),
    description: description.trim(),
    status: 'new',
    progress: 0,
  };
  state.projects.push(project);
  return project;
}

export function changeStatus(id, status) {
  const p = state.projects.find((x) => x.id === id);
  if (!p || !STATUSES.includes(status)) return;
  if (status === 'new') p.progress = 0;
  else if (status === 'done') p.progress = 100;
  else if (status === 'in_progress') p.progress = p.progress > 0 && p.progress < 100 ? p.progress : 50;
  p.status = status;
}

export function removeProject(id) {
  const i = state.projects.findIndex((x) => x.id === id);
  if (i !== -1) state.projects.splice(i, 1);
  return i;
}

export function setQuery(q) { state.query = q; }
export function setFilter(f) { if (['all', 'new', 'in_progress', 'done'].includes(f)) state.filter = f; }
export function setTheme(t) { if (t === 'light' || t === 'dark' || t === null) state.theme = t; }
export function setViewMode(m) { if (m === 'grid' || m === 'list') state.viewMode = m; }

export function isValidProject(p) {
  return p && typeof p.id === 'string' && typeof p.title === 'string' && typeof p.description === 'string' && STATUSES.includes(p.status) && Number.isInteger(p.progress) && p.progress >= 0 && p.progress <= 100;
}