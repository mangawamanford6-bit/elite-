// ui.js — toasts, in-page dialogs, offline banner, install flow, mobile sidebar

let toastContainer = null;
export function toast(message, type = 'info', duration = 3500) {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }
  const el = document.createElement('div');
  el.className = 'toast toast-' + type;
  el.textContent = message;
  toastContainer.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 250);
  }, duration);
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function openDialog(html) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = html;
  document.body.appendChild(overlay);
  overlay._close = (val) => { overlay.remove(); };
  overlay.addEventListener('mousedown', e => { if (e.target === overlay) overlay._close(false); });
  return overlay;
}

export function alertDialog(title, message) {
  return new Promise(resolve => {
    const o = openDialog(`
      <div class="modal-box">
        <h3>${esc(title)}</h3>
        <div class="modal-body"><p>${esc(message)}</p></div>
        <div class="modal-actions"><button class="primary dialog-ok">OK</button></div>
      </div>`);
    o._close = () => { o.remove(); resolve(true); };
    o.querySelector('.dialog-ok').onclick = () => o._close();
  });
}

export function confirmDialog(title, message, okText = 'Confirm', cancelText = 'Cancel') {
  return new Promise(resolve => {
    const o = openDialog(`
      <div class="modal-box">
        <h3>${esc(title)}</h3>
        <div class="modal-body"><p>${esc(message)}</p></div>
        <div class="modal-actions">
          <button class="secondary dialog-cancel">${esc(cancelText)}</button>
          <button class="primary dialog-ok">${esc(okText)}</button>
        </div>
      </div>`);
    o._close = (v) => { o.remove(); resolve(!!v); };
    o.querySelector('.dialog-ok').onclick = () => o._close(true);
    o.querySelector('.dialog-cancel').onclick = () => o._close(false);
  });
}

export function formDialog(title, fields, okText = 'Save', cancelText = 'Cancel') {
  return new Promise(resolve => {
    const body = fields.map(f => {
      const cls = 'dialog-input';
      const name = esc(f.name), ph = esc(f.placeholder || '');
      if (f.type === 'textarea') {
        return `<div class="dialog-field"><label class="dialog-label">${esc(f.label)}</label>
          <textarea class="${cls}" data-name="${name}" rows="3" placeholder="${ph}">${esc(f.value ?? '')}</textarea></div>`;
      }
      if (f.type === 'select') {
        const opts = (f.options || []).map(o =>
          `<option value="${esc(o)}" ${String(o) === String(f.value ?? '') ? 'selected' : ''}>${esc(o)}</option>`).join('');
        return `<div class="dialog-field"><label class="dialog-label">${esc(f.label)}</label>
          <select class="${cls}" data-name="${name}">${opts}</select></div>`;
      }
      return `<div class="dialog-field"><label class="dialog-label">${esc(f.label)}</label>
        <input class="${cls}" data-name="${name}" type="${esc(f.type || 'text')}" value="${esc(f.value ?? '')}" placeholder="${ph}"></div>`;
    }).join('');

    const o = openDialog(`
      <div class="modal-box">
        <h3>${esc(title)}</h3>
        <div class="modal-body">${body}</div>
        <div class="modal-actions">
          <button class="secondary dialog-cancel">${esc(cancelText)}</button>
          <button class="primary dialog-ok">${esc(okText)}</button>
        </div>
      </div>`);
    o._close = (v) => { o.remove(); resolve(v); };
    o.querySelector('.dialog-ok').onclick = () => {
      const out = {};
      o.querySelectorAll('.dialog-input').forEach(el => out[el.dataset.name] = el.value);
      o._close(out);
    };
    o.querySelector('.dialog-cancel').onclick = () => o._close(null);
    const first = o.querySelector('.dialog-input');
    if (first) setTimeout(() => first.focus(), 60);
  });
}

export function initOfflineBanner() {
  if (document.getElementById('offlineBanner')) return;
  const b = document.createElement('div');
  b.id = 'offlineBanner';
  b.className = 'offline-banner';
  b.innerHTML = '⚠️ You are offline. Changes will not sync until the connection returns.';
  document.body.appendChild(b);
  const upd = () => b.classList.toggle('show', !navigator.onLine);
  window.addEventListener('online', upd);
  window.addEventListener('offline', upd);
  upd();
}

let deferredPrompt = null;
const INSTALLED_APP_KEY = 'eliteSchoolsAppInstalled';

function isAppInstalled() {
  const standalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
  return localStorage.getItem(INSTALLED_APP_KEY) === 'true' || standalone || navigator.standalone === true;
}

function syncInstallButtons() {
  const installed = isAppInstalled();
  document.querySelectorAll('[data-install-button]').forEach(button => {
    button.hidden = installed;
  });
}

function markAppInstalled() {
  localStorage.setItem(INSTALLED_APP_KEY, 'true');
  syncInstallButtons();
  const modal = document.getElementById('installModal');
  if (modal) modal.classList.remove('open');
}

syncInstallButtons();
window.addEventListener('appinstalled', markAppInstalled);
window.addEventListener('storage', event => {
  if (event.key === INSTALLED_APP_KEY || event.key === null) syncInstallButtons();
});

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  if (isAppInstalled()) return;
  deferredPrompt = e;
});

function ensureInstallModal() {
  if (document.getElementById('installModal')) return;
  const d = document.createElement('div');
  d.id = 'installModal';
  d.className = 'modal-overlay';
  d.innerHTML = `
    <div class="modal-box">
      <h3>Install Elite Schools Portal</h3>
      <div class="modal-body">
        <p><strong>On Android (Chrome):</strong></p>
        <ol><li>Tap the browser menu (three dots).</li><li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li><li>Confirm <strong>Install</strong>.</li></ol>
        <p><strong>On iPhone / iPad (Safari):</strong></p>
        <ol><li>Tap the <strong>Share</strong> button.</li><li>Tap <strong>Add to Home Screen</strong>.</li><li>Tap <strong>Add</strong>.</li></ol>
        <p style="color:var(--muted);font-size:12px;">Open this link directly in Chrome or Safari — not inside WhatsApp or Facebook in-app browser.</p>
      </div>
      <div class="modal-actions">
        <button class="primary" id="installNativeBtn" data-install-button style="display:none;">Install Now</button>
        <button class="secondary" id="installManualDoneBtn">I've added it to my Home Screen</button>
        <button class="secondary" id="installCloseBtn">Close</button>
      </div>
    </div>`;
  document.body.appendChild(d);
  syncInstallButtons();
  d.addEventListener('mousedown', e => { if (e.target === d) d.classList.remove('open'); });
  d.querySelector('#installCloseBtn').onclick = () => d.classList.remove('open');
  d.querySelector('#installManualDoneBtn').onclick = markAppInstalled;
  d.querySelector('#installNativeBtn').onclick = async () => {
    if (!deferredPrompt) return;
    const prompt = deferredPrompt;
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    deferredPrompt = null;
    d.classList.remove('open');
    if (outcome === 'accepted') markAppInstalled();
  };
}

export async function installApp() {
  if (isAppInstalled()) {
    syncInstallButtons();
    return;
  }
  if (deferredPrompt) {
    const prompt = deferredPrompt;
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    deferredPrompt = null;
    if (outcome === 'accepted') markAppInstalled();
    return;
  }
  ensureInstallModal();
  document.getElementById('installModal').classList.add('open');
}
window.installApp = installApp;

// Mobile hamburger + left slide-out sidebar
function initMobileSidebar() {
  const sidebar = document.querySelector('.sidebar');
  const topbar = document.querySelector('.topbar');
  if (!sidebar || !topbar) return;
  if (document.querySelector('.menu-btn')) return;

  const backdrop = document.createElement('div');
  backdrop.className = 'sidebar-backdrop';
  document.body.appendChild(backdrop);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'menu-btn';
  btn.setAttribute('aria-label', 'Open navigation menu');
  btn.setAttribute('aria-expanded', 'false');
  if (!sidebar.id) sidebar.id = 'app-sidebar';
  btn.setAttribute('aria-controls', sidebar.id);
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  topbar.insertBefore(btn, topbar.firstChild);

  const close = () => {
    sidebar.classList.remove('open');
    backdrop.classList.remove('show');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Open navigation menu');
  };
  const toggle = () => {
    const open = sidebar.classList.toggle('open');
    backdrop.classList.toggle('show', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  };

  btn.addEventListener('click', toggle);
  backdrop.addEventListener('click', close);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') close();
  });

  sidebar.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      if (window.innerWidth <= 800) close();
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMobileSidebar);
} else {
  initMobileSidebar();
}