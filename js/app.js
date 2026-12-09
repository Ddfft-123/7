import {
  state, addProject, changeStatus, removeProject,
  setQuery, setFilter, setTheme, setViewMode
} from './state.js';
import { readStorage, writeStorage } from './storage.js';
import { render } from './render.js';

const els = {
  query: document.querySelector('#query'),
  filter: document.querySelector('#filter'),
  add: document.querySelector('#add'),
  retry: document.querySelector('#retry'),
  reset: document.querySelector('#reset'),
  projects: document.querySelector('#projects'),
  dialog: document.querySelector('#dialog'),
  form: document.querySelector('#form'),
  formError: document.querySelector('#form-error'),
  cancel: document.querySelector('#cancel'),
  theme: document.querySelector('#theme'),
  viewToggle: document.querySelector('#view-toggle')
};

let lastFocused = null;

function commit() {
  render();
  writeStorage(state.projects, state.theme, state.viewMode);
}

async function loadProjects() {
  state.phase = 'loading';
  render();

  const saved = readStorage();
  if (saved) {
    state.projects = saved.projects;
    state.theme = saved.theme;
    if (saved.viewMode) state.viewMode = saved.viewMode;
    state.phase = state.projects.length === 0 ? 'empty' : 'success';
    render();
    return;
  }

  try {
    await new Promise((r) => setTimeout(r, 400));
    const res = await fetch('./data/projects.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    state.projects = data;
    state.phase = data.length === 0 ? 'empty' : 'success';
  } catch (e) {
    console.error(e);
    state.phase = 'error';
  } finally {
    render();
  }
}

function bindEvents() {
  els.query.addEventListener('input', (e) => {
    setQuery(e.target.value);
    render();
  });

  els.filter.addEventListener('change', (e) => {
    setFilter(e.target.value);
    render();
  });

  els.retry.addEventListener('click', () => loadProjects());

  els.reset.addEventListener('click', () => {
    setQuery('');
    setFilter('all');
    els.query.value = '';
    els.filter.value = 'all';
    state.phase = state.projects.length === 0 ? 'empty' : 'success';
    render();
  });

  els.theme.addEventListener('click', () => {
    const isDark = document.documentElement.dataset.theme === 'dark';
    setTheme(isDark ? 'light' : 'dark');
    commit();
  });

  els.viewToggle.addEventListener('click', () => {
    setViewMode(state.viewMode === 'grid' ? 'list' : 'grid');
    commit();
  });

  els.add.addEventListener('click', () => {
    lastFocused = document.activeElement;
    els.form.reset();
    els.formError.textContent = '';
    els.dialog.showModal();
    els.form.elements.title.focus();
  });

  els.dialog.addEventListener('close', () => {
    (lastFocused instanceof HTMLElement ? lastFocused : els.add).focus();
  });

  els.cancel.addEventListener('click', () => els.dialog.close());

  els.form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = els.form.elements.title.value.trim();
    const description = els.form.elements.description.value.trim();

    if (title.length < 3 || title.length > 80) {
      els.formError.textContent = 'Название: от 3 до 80 символов.';
      els.form.elements.title.focus();
      return;
    }
    if (description.length < 5 || description.length > 240) {
      els.formError.textContent = 'Описание: от 5 до 240 символов.';
      els.form.elements.description.focus();
      return;
    }

    addProject(title, description);
    els.form.reset();
    els.formError.textContent = '';

    setQuery('');
    setFilter('all');
    els.query.value = '';
    els.filter.value = 'all';
    state.phase = 'success';

    els.dialog.close();
    commit();
  });

  els.projects.addEventListener('change', (e) => {
    const select = e.target.closest('select[data-action="status"]');
    if (!select || !els.projects.contains(select)) return;
    const card = select.closest('[data-id]');
    changeStatus(card.dataset.id, select.value);
    commit();
  });

  els.projects.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action="delete"]');
    if (!btn || !els.projects.contains(btn)) return;
    const card = btn.closest('[data-id]');
    if (!confirm('Удалить проект?')) return;

    const next = card.nextElementSibling || card.previousElementSibling;
    removeProject(card.dataset.id);
    commit();

    if (next) {
      (next.querySelector('button, select, [tabindex]') || next).focus();
    } else {
      els.add.focus();
    }
  });
}

bindEvents();
loadProjects();