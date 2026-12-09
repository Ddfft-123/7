import { state, getVisibleProjects, getStats } from './state.js';

const els = {
  total: document.querySelector('#total'),
  working: document.querySelector('#working'),
  done: document.querySelector('#done'),
  message: document.querySelector('#message'),
  retry: document.querySelector('#retry'),
  reset: document.querySelector('#reset'),
  projects: document.querySelector('#projects'),
  template: document.querySelector('#project-template'),
  theme: document.querySelector('#theme'),
};

export function render() {
  renderStats();
  renderMessage();
  renderTheme();
  renderList();
  renderViewMode();
}

function renderStats() {
  const s = getStats();
  els.total.textContent = String(s.total);
  els.working.textContent = String(s.working);
  els.done.textContent = String(s.done);
}

function renderMessage() {
  els.retry.hidden = true;
  els.reset.hidden = true;
  if (state.phase === 'loading') {
    els.message.textContent = 'Загрузка…';
    return;
  }
  if (state.phase === 'error') {
    els.message.textContent = 'Не удалось загрузить проекты.';
    els.retry.hidden = false;
    return;
  }
  if (state.phase === 'empty') {
    if (state.projects.length === 0) {
      els.message.textContent = 'Проектов пока нет. Добавьте первый.';
    } else {
      els.message.textContent = 'Ничего не найдено по запросу.';
      els.reset.hidden = false;
    }
    return;
  }
  els.message.textContent = '';
}

function renderTheme() {
  const isDark = state.theme === 'dark' || (state.theme === null && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  els.theme.setAttribute('aria-pressed', String(isDark));
}

function renderList() {
  if (state.phase !== 'success' && state.phase !== 'empty') {
    els.projects.replaceChildren();
    return;
  }
  const visible = getVisibleProjects();
  if (visible.length === 0) {
    state.phase = 'empty';
    renderMessage();
  } else {
    state.phase = 'success';
    renderMessage();
  }
  els.projects.replaceChildren(...visible.map(createCard));
}

function createCard(p) {
  const node = els.template.content.firstElementChild.cloneNode(true);
  node.dataset.id = p.id;
  node.querySelector('h2').textContent = p.title;
  node.querySelector('p').textContent = p.description;
  const select = node.querySelector('select[data-action="status"]');
  select.value = p.status;
  const bar = node.querySelector('progress');
  bar.value = p.progress;
  node.querySelector('.percent').textContent = `${p.progress}%`;
  return node;
}

function renderViewMode() {
  els.projects.dataset.view = state.viewMode;
  const btn = document.querySelector('#view-toggle');
  if (btn) {
    btn.setAttribute('aria-pressed', String(state.viewMode === 'list'));
    btn.textContent = state.viewMode === 'grid' ? 'Списком' : 'Сеткой';
  }
}