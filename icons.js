const iconPaths = {
  '🏠': '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10Z"/><path d="M2 10 12 2l10 8"/>',
  '👤': '<circle cx="12" cy="8" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2H5Z"/>',
  '📄': '<path d="M6 3h8l5 5v13H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M8 13h8M8 17h8"/>',
  '📖': '<path d="M12 7v14"/><path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H12v18H5.5A2.5 2.5 0 0 0 3 23V5.5ZM21 5.5A2.5 2.5 0 0 0 18.5 3H12v18h6.5a2.5 2.5 0 0 1 2.5 2V5.5Z"/>',
  '🧾': '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  '🕒': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  '⚙️': '<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.8 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.8-1l-1.7.7-1.4-2.4L7.1 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.8-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.8 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2Z"/>',
  '📢': '<path d="M3 11v2a2 2 0 0 0 2 2h2l9 5V5l-9 5H5a2 2 0 0 0-2 1Z"/><path d="m8 15 2 6h3l-2-4M19 9a5 5 0 0 1 0 6"/>',
  '📲': '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2M3 8v8M21 8v8"/>',
  '🎓': '<path d="m2 10 10-6 10 6-10 6-10-6Z"/><path d="M6 12v5c3.5 3 8.5 3 12 0v-5M22 10v6"/>',
  '👩‍🏫': '<circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1H3ZM17 11h4M19 9v4M16 5h5v4"/>',
  '📚': '<path d="M4 4h5v16H4zM10 3h5v17h-5zM16 5h4v15h-4z"/><path d="M5 7h3M11 6h3M17 8h2"/>',
  '💰': '<path d="M3 7h17a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14"/><path d="M22 12h-5a2 2 0 0 0 0 4h5M17 14h.01"/>',
  '📝': '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4 11.5-11.5Z"/>',
  '🗄️': '<path d="M4 4h16v5H4zM4 10h16v5H4zM4 16h16v5H4z"/><path d="M8 6.5h.01M8 12.5h.01M8 18.5h.01"/>'
};

const normalize = value => value.replace(/[\uFE0E\uFE0F\u200D]/g, '');
const pathsByIcon = new Map(Object.entries(iconPaths).map(([icon, paths]) => [normalize(icon), paths]));

document.querySelectorAll('.nav-icon').forEach(element => {
  const paths = pathsByIcon.get(normalize(element.textContent.trim()));
  if (!paths) return;
  element.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
});
