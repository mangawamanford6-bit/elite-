export function applyTheme() {
  const saved = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  const btns = document.querySelectorAll('.theme-toggle-btn');
  btns.forEach(btn => btn.textContent = saved === 'dark' ? '☀️ Light' : '🌙 Dark');
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  const btns = document.querySelectorAll('.theme-toggle-btn');
  btns.forEach(btn => btn.textContent = next === 'dark' ? '☀️ Light' : '🌙 Dark');
}

applyTheme();
window.toggleTheme = toggleTheme;