import './styles.css';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';

/**
 * Peripheral Hub — local shell script.
 *
 * This page runs inside the local `main` webview. It owns the sidebar (including user-added
 * custom tabs), the local Settings screen and the placeholder stage, and talks to Rust through
 * these commands:
 *   - `list_tabs`        returns built-in + custom tabs, the persisted active tab and the settings
 *   - `show_tab`         reveals the chosen remote webview (hiding all others) and focuses it;
 *                        for `settings` it hides every remote webview so this panel shows
 *   - `layout_webviews`  positions every remote webview over the stage rectangle
 *   - `add_tab`          creates + persists a custom link tab
 *   - `edit_tab`         edits any tab's name/URL and persists it
 *   - `remove_tab`       closes + forgets a custom link tab
 *   - `reload_tab`       reloads a tab's page
 *   - `set_overlay`      hides remote webviews while a shell dialog is open
 *   - `save_settings`    persists the Settings switches (+ Windows sign-in entry)
 *   - `bridge_status`    whether OpenMouse Bridge is listening (Settings tab pill)
 *   - `check_update`     GitHub-release update check (Settings → Updates)
 *   - `install_update`   downloads the signed update and restarts into the installer
 *
 * The remote pages themselves are NOT iframed or proxied; each one loads directly in its own
 * native WebView2 webview so WebHID (`navigator.hid`) and logins work normally.
 */

// In Tauri, `__TAURI_INTERNALS__` is injected into every local webview (even with
// `withGlobalTauri: false`). Without it we are in a plain browser preview.
const inTauri = typeof window.__TAURI_INTERNALS__ !== 'undefined';

const BUILTIN_TABS = [
  {
    key: 'mouse',
    kind: 'mouse',
    title: 'Mouse',
    brand: 'Rapoo',
    url: 'https://hub.rapoo.com/',
    removable: false,
    modified: false,
  },
  {
    key: 'keyboard',
    kind: 'keyboard',
    title: 'Keyboard',
    brand: 'LEOBOG',
    url: 'https://leobog.driveall.cn/#/',
    removable: false,
    modified: false,
  },
  {
    key: 'logitech',
    kind: 'logitech',
    title: 'Logitech & Razer',
    brand: 'OpenMouse',
    url: 'https://control.openmouse.app/',
    removable: false,
    modified: false,
  },
  {
    key: 'headset',
    kind: 'headset',
    title: 'Headset',
    brand: 'OpenHeadset',
    url: 'https://blzkz.github.io/open-headset-control-panel/',
    removable: false,
    modified: false,
  },
];

// The Settings tab is appended by the Rust shell after the built-ins and custom links; it is
// always last, has no URL, and cannot be edited or removed.
const SETTINGS_KEY = 'settings';
const SETTINGS_TAB = {
  key: SETTINGS_KEY,
  kind: SETTINGS_KEY,
  title: 'Settings',
  brand: 'Local',
  url: '',
  removable: false,
  modified: false,
};
const withSettings = (list) =>
  list.filter((tab) => tab.key !== SETTINGS_KEY).concat(SETTINGS_TAB);

// Original name/link of the built-in tabs, for the "Restore default" button.
const BUILTIN_DEFAULTS = {
  mouse: { title: 'Mouse', url: 'https://hub.rapoo.com/' },
  keyboard: { title: 'Keyboard', url: 'https://leobog.driveall.cn/#/' },
  logitech: { title: 'Logitech & Razer', url: 'https://control.openmouse.app/' },
  headset: { title: 'Headset', url: 'https://blzkz.github.io/open-headset-control-panel/' },
};

// Accent colours for custom tabs, cycled by position.
const CUSTOM_ACCENTS = [
  '#c084fc',
  '#fbbf24',
  '#f472b6',
  '#38bdf8',
  '#a3e635',
  '#fb923c',
  '#f87171',
  '#2dd4bf',
];
const BUILTIN_ACCENTS = {
  mouse: '#5b9dff',
  keyboard: '#3ddbb0',
  logitech: '#00b8fc',
  headset: '#c084fc',
  settings: '#8b93a5',
};

const ICONS = {
  mouse: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3" width="12" height="18" rx="6" /><path d="M12 7v4" /></svg>`,
  keyboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5.5" width="19" height="13" rx="3" /><path d="M6.5 10h.01M10.2 10h.01M13.8 10h.01M17.5 10h.01" stroke-width="2.4" /><path d="M8 14.3h8" /></svg>`,
  logitech: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3" width="12" height="18" rx="6" /><path d="M12 3v7M6 10h12" /><path d="M8.6 6.7h.01M15.4 6.7h.01" stroke-width="2.4" /></svg>`,
  headset: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="13" width="4" height="7" rx="2" /><rect x="17" y="13" width="4" height="7" rx="2" /><path d="M20 19v.5a2 2 0 0 1-2 1.5h-4" /></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h10M18 7h2M4 12h2M10 12h10M4 17h7M15 17h5" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="12" r="2" /><circle cx="13" cy="17" r="2" /></svg>`,
  custom: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3Z" /></svg>`,
};

const PREVIEW_HINT = 'Browser preview only — run the desktop app to load this page here.';
const ADD_PREVIEW_HINT = 'Adding links needs the desktop app (npm run tauri dev).';
// If the `hub-page-load` event was emitted before this script attached its listener (or never
// arrives for any reason), dismiss the loading overlay after this long anyway.
const LOAD_FALLBACK_MS = 4000;
const TOAST_MS = 3600;

/* -------------------------------------------------------------------------- */
/* DOM references                                                             */
/* -------------------------------------------------------------------------- */

const stage = document.getElementById('stage');
const tabsEl = document.getElementById('tabs');
const addBtn = document.getElementById('add-tab');
const reloadBtn = document.getElementById('reload-tab');
const titleEl = document.getElementById('stage-title');
const hintEl = document.getElementById('stage-hint');
const hidBadge = document.getElementById('hid-badge');
const hidText = document.getElementById('hid-text');

const addDialog = document.getElementById('tab-dialog');
const addForm = document.getElementById('tab-form');
const dialogTitle = document.getElementById('tab-dialog-title');
const dialogLead = document.getElementById('tab-dialog-lead');
const urlInput = document.getElementById('tab-url');
const titleInput = document.getElementById('tab-title');
const addError = document.getElementById('tab-error');
const addCancel = document.getElementById('tab-cancel');
const addSubmit = document.getElementById('tab-submit');
const resetBtn = document.getElementById('tab-reset');

const confirmDialog = document.getElementById('confirm-dialog');
const confirmText = document.getElementById('confirm-text');
const confirmCancel = document.getElementById('confirm-cancel');
const confirmRemove = document.getElementById('confirm-remove');

const toastEl = document.getElementById('toast');

const traySwitch = document.getElementById('set-close-to-tray');
const autostartSwitch = document.getElementById('set-autostart');
const bridgeStateEl = document.getElementById('bridge-state');
const bridgeStateText = document.getElementById('bridge-state-text');
const settingsVersion = document.getElementById('settings-version');

/* -------------------------------------------------------------------------- */
/* Shell state                                                                */
/* -------------------------------------------------------------------------- */

let tabs = [];
let activeKey = 'mouse';
const loadedTabs = new Set();
const fallbackTimers = new Map();
let overlayOpen = false;
let frame = 0;
let lastLayout = '';
let toastTimer = 0;
let pendingRemoval = null;
let addInFlight = false;
// Key of the tab being edited in the add/edit dialog, or null when adding a new one.
let editingKey = null;

const tabRowByKey = new Map();
const tabButtonByKey = new Map();

const tabByKey = (key) => tabs.find((tab) => tab.key === key) || null;

/* -------------------------------------------------------------------------- */
/* Toast                                                                      */
/* -------------------------------------------------------------------------- */

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, TOAST_MS);
}

/* -------------------------------------------------------------------------- */
/* Loading overlay state                                                      */
/* -------------------------------------------------------------------------- */

function loadingText(tab) {
  if (!tab.modified) {
    if (tab.kind === 'mouse') return 'Opening Rapoo AHUB…';
    if (tab.kind === 'keyboard') return 'Opening LEOBOG…';
    if (tab.kind === 'logitech') return 'Opening OpenMouse configurator…';
    if (tab.kind === 'headset') return 'Opening OpenHeadset…';
  }
  return `Opening ${tab.title}…`;
}

function readyHint(tab) {
  if (!tab.modified) {
    if (tab.kind === 'mouse') {
      return 'The Rapoo configurator will appear in this area once it has loaded.';
    }
    if (tab.kind === 'keyboard') {
      return 'The LEOBOG configurator will appear in this area once it has loaded.';
    }
    if (tab.kind === 'logitech') {
      return 'The OpenMouse configurator for Logitech and Razer mice will appear in this area once it has loaded.';
    }
    if (tab.kind === 'headset') {
      return 'The OpenHeadset WebHID configurator for Logitech headsets will appear in this area once it has loaded.';
    }
  }
  return `${tab.title} will appear in this area once it has loaded.`;
}

function markLoaded(key) {
  if (!tabByKey(key)) return;
  loadedTabs.add(key);
  const timer = fallbackTimers.get(key);
  if (timer) {
    clearTimeout(timer);
    fallbackTimers.delete(key);
  }
  if (activeKey === key && !overlayOpen) {
    stage.dataset.ready = 'true';
  }
}

function armFallback(key) {
  if (!inTauri || fallbackTimers.has(key)) return;
  const timer = setTimeout(() => {
    fallbackTimers.delete(key);
    // Never leave the spinner stuck: reveal whatever the native webview is showing.
    markLoaded(key);
  }, LOAD_FALLBACK_MS);
  fallbackTimers.set(key, timer);
}

function clearFallback(key) {
  const timer = fallbackTimers.get(key);
  if (timer) {
    clearTimeout(timer);
    fallbackTimers.delete(key);
  }
}

async function listenForHubLoads() {
  if (!inTauri) return;
  try {
    await listen('hub-page-load', (event) => {
      if (typeof event.payload === 'string') markLoaded(event.payload);
    });
  } catch (error) {
    // The fallback timer still guarantees the overlay is dismissed.
    console.error('could not listen for hub-page-load:', error);
  }
}

/* -------------------------------------------------------------------------- */
/* Tauri bridge                                                               */
/* -------------------------------------------------------------------------- */

async function revealTab(key) {
  if (!inTauri || overlayOpen) return;
  try {
    // Rust returns whether this page already fired PageLoadEvent::Finished; if so the event
    // may have been emitted before our listener attached, so dismiss right away.
    const loaded = await invoke('show_tab', { tab: key });
    if (loaded === true) markLoaded(key);
  } catch (error) {
    console.error(`show_tab("${key}") failed:`, error);
    showToast(`Could not open ${tabByKey(key)?.title || 'that tab'}.`);
  }
}

async function setOverlay(open) {
  if (overlayOpen === open) return;
  overlayOpen = open;
  stage.dataset.overlay = String(open);
  if (!inTauri) return;
  try {
    await invoke('set_overlay', { visible: open });
    // A page may have finished loading while the dialog kept the webviews hidden; the load
    // event recorded it in `loadedTabs` but skipped updating `data-ready` because the overlay
    // was open, so re-apply it now that the stage is visible again.
    if (!open && loadedTabs.has(activeKey)) stage.dataset.ready = 'true';
  } catch (error) {
    console.error('set_overlay failed:', error);
    overlayOpen = false;
    stage.dataset.overlay = 'false';
    showToast('Could not update the page overlay.');
  }
}

/* -------------------------------------------------------------------------- */
/* Layout: measure the stage and let Rust place every remote webview on it    */
/* -------------------------------------------------------------------------- */

function pushLayout() {
  frame = 0;
  if (!inTauri) return;

  const rect = stage.getBoundingClientRect();
  const x = Math.round(rect.left);
  const y = Math.round(rect.top);
  const width = Math.round(rect.right) - x;
  const height = Math.round(rect.bottom) - y;

  // Minimised / zero-sized window: keep whatever geometry the webviews already have.
  if (width < 1 || height < 1) return;

  const key = `${x}:${y}:${width}:${height}`;
  if (key === lastLayout) return;
  lastLayout = key;

  invoke('layout_webviews', { x, y, width, height }).catch((error) => {
    // Allow the next resize tick to retry the same rectangle.
    lastLayout = '';
    console.error('layout_webviews failed:', error);
  });
}

function scheduleLayout() {
  if (frame) return;
  frame = requestAnimationFrame(pushLayout);
}

/* -------------------------------------------------------------------------- */
/* Sidebar rendering                                                          */
/* -------------------------------------------------------------------------- */

function accentFor(tab) {
  if (BUILTIN_ACCENTS[tab.kind]) return BUILTIN_ACCENTS[tab.kind];
  const customIndex = tabs.filter((item) => item.kind === 'custom').indexOf(tab);
  return CUSTOM_ACCENTS[Math.max(0, customIndex) % CUSTOM_ACCENTS.length];
}

function buildTabRow(tab) {
  const row = document.createElement('div');
  row.className = 'tab-row';
  row.dataset.key = tab.key;
  row.style.setProperty('--tab-accent', accentFor(tab));

  const button = document.createElement('button');
  button.className = 'tab';
  button.type = 'button';
  button.id = `tab-${tab.key}`;
  button.dataset.tab = tab.key;
  button.setAttribute('role', 'tab');
  button.setAttribute('aria-controls', 'stage');
  button.setAttribute('aria-selected', 'false');
  button.tabIndex = -1;
  button.title = tab.kind === 'custom' ? `${tab.title} — ${tab.url}` : `${tab.title} — ${tab.brand}`;

  const icon = document.createElement('span');
  icon.className = 'tab__icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = ICONS[tab.kind] || ICONS.custom;

  const copy = document.createElement('span');
  copy.className = 'tab__copy';

  const title = document.createElement('span');
  title.className = 'tab__title';
  title.textContent = tab.title;

  const brand = document.createElement('span');
  brand.className = 'tab__brand';
  brand.textContent = tab.brand;

  copy.append(title, brand);

  const indicator = document.createElement('span');
  indicator.className = 'tab__indicator';
  indicator.setAttribute('aria-hidden', 'true');

  button.append(icon, copy, indicator);
  button.addEventListener('click', () => selectTab(tab.key));
  button.addEventListener('keydown', onTabKeydown);
  row.append(button);

  // The Settings tab is fixed hub UI: no edit/remove actions, nothing to restore.
  if (tab.kind === SETTINGS_KEY) {
    row.classList.add('tab-row--local');
    tabRowByKey.set(tab.key, row);
    tabButtonByKey.set(tab.key, button);
    return row;
  }

  row.classList.add('tab-row--editable');
  if (tab.removable) row.classList.add('tab-row--removable');

  const actions = document.createElement('span');
  actions.className = 'tab__actions';

  const edit = document.createElement('button');
  edit.className = 'tab__action';
  edit.type = 'button';
  edit.title = `Edit ${tab.title}`;
  edit.setAttribute('aria-label', `Edit ${tab.title}`);
  edit.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" /><path d="M13.5 7.5 16.5 10.5" /></svg>`;
  edit.addEventListener('click', (event) => {
    event.stopPropagation();
    openEditDialog(tab.key);
  });
  actions.append(edit);

  if (tab.removable) {
    const remove = document.createElement('button');
    remove.className = 'tab__action tab__action--remove';
    remove.type = 'button';
    remove.title = `Remove ${tab.title}`;
    remove.setAttribute('aria-label', `Remove ${tab.title}`);
    remove.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>`;
    remove.addEventListener('click', (event) => {
      event.stopPropagation();
      askRemove(tab.key);
    });
    actions.append(remove);
  }
  row.append(actions);

  tabRowByKey.set(tab.key, row);
  tabButtonByKey.set(tab.key, button);
  return row;
}

function renderTabs() {
  tabsEl.replaceChildren();
  tabRowByKey.clear();
  tabButtonByKey.clear();
  for (const tab of tabs) {
    tabsEl.append(buildTabRow(tab));
  }
  syncSelection();
}

function syncSelection() {
  for (const tab of tabs) {
    const selected = tab.key === activeKey;
    const button = tabButtonByKey.get(tab.key);
    if (!button) continue;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
  }
  const active = tabByKey(activeKey);
  if (!active) return;
  // Settings is local UI: nothing to reload.
  reloadBtn.disabled = active.key === SETTINGS_KEY;
  stage.dataset.active = active.key;
  stage.style.setProperty('--stage-accent', accentFor(active));
  stage.setAttribute('aria-labelledby', `tab-${active.key}`);
}

/* -------------------------------------------------------------------------- */
/* Tab selection                                                              */
/* -------------------------------------------------------------------------- */

function selectTab(key, { focusTab = false } = {}) {
  const tab = tabByKey(key);
  if (!tab) return;

  activeKey = key;
  syncSelection();

  titleEl.textContent = loadingText(tab);
  hintEl.textContent = inTauri ? readyHint(tab) : PREVIEW_HINT;

  // Show the spinner only until this page is known to be ready, with a short fallback so it
  // can never stay stuck. Settings is local UI: it is always instantly ready.
  if (key === SETTINGS_KEY) loadedTabs.add(key);
  if (loadedTabs.has(key)) {
    stage.dataset.ready = 'true';
  } else {
    stage.dataset.ready = 'false';
    armFallback(key);
  }

  if (focusTab) tabButtonByKey.get(key)?.focus();
  tabRowByKey.get(key)?.scrollIntoView({ block: 'nearest' });

  // Start/stop the Bridge status poll based on whether the Settings tab is visible.
  syncBridgePolling();

  // Rust records the active tab. Once the stage has been measured it also shows and focuses
  // that page; before the first layout pass this is a no-op.
  revealTab(key);
}

function onTabKeydown(event) {
  const key = event.currentTarget.dataset.tab;
  const current = tabs.findIndex((tab) => tab.key === key);
  if (current < 0) return;

  let next = null;
  switch (event.key) {
    case 'ArrowDown':
    case 'ArrowRight':
      next = (current + 1) % tabs.length;
      break;
    case 'ArrowUp':
    case 'ArrowLeft':
      next = (current - 1 + tabs.length) % tabs.length;
      break;
    case 'Home':
      next = 0;
      break;
    case 'End':
      next = tabs.length - 1;
      break;
    case 'Delete':
    case 'Backspace':
      if (tabs[current].removable) {
        event.preventDefault();
        askRemove(key);
      }
      return;
    default:
      return;
  }

  event.preventDefault();
  if (tabs[next]) selectTab(tabs[next].key, { focusTab: true });
}

/* -------------------------------------------------------------------------- */
/* Dialog plumbing                                                            */
/* -------------------------------------------------------------------------- */

function anyDialogOpen() {
  return addDialog.open || confirmDialog.open;
}

function openDialog(dialog) {
  if (dialog.open) return;
  dialog.showModal();
  setOverlay(true);
}

function closeDialog(dialog) {
  if (dialog.open) dialog.close();
}

// Both dialogs share the overlay: remote webviews are hidden while any dialog is open and
// re-revealed as soon as the last one closes (Esc, Cancel or after a submit).
for (const dialog of [addDialog, confirmDialog]) {
  dialog.addEventListener('close', () => {
    if (dialog === addDialog) editingKey = null;
    if (!anyDialogOpen()) setOverlay(false);
  });
  // Clicking the dimmed backdrop closes the dialog (the backdrop is the dialog element itself).
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeDialog(dialog);
  });
}

/* -------------------------------------------------------------------------- */
/* Add a custom link                                                          */
/* -------------------------------------------------------------------------- */

function setAddError(message) {
  if (!message) {
    addError.hidden = true;
    addError.textContent = '';
    return;
  }
  addError.textContent = message;
  addError.hidden = false;
}

function openAddDialog() {
  if (!inTauri) {
    showToast(ADD_PREVIEW_HINT);
    return;
  }
  editingKey = null;
  dialogTitle.textContent = 'Add a web driver';
  dialogLead.textContent =
    'Paste the link to any web-based device configurator. It opens in its own isolated tab, with its own logins, storage and WebHID device chooser.';
  addSubmit.textContent = 'Add driver';
  resetBtn.hidden = true;
  addForm.reset();
  setAddError('');
  addSubmit.disabled = false;
  openDialog(addDialog);
  urlInput.focus();
}

function openEditDialog(key) {
  const tab = tabByKey(key);
  if (!tab || !inTauri) return;
  editingKey = key;
  dialogTitle.textContent = 'Edit web driver';
  dialogLead.textContent = tab.removable
    ? 'Change the name or link of this tab. Changing the link reloads the page and re-pins it to the new site.'
    : 'Change the name or link of this built-in tab. Changing the link reloads the page and re-pins it to the new site.';
  addSubmit.textContent = 'Save changes';
  resetBtn.hidden = !BUILTIN_DEFAULTS[tab.kind];
  urlInput.value = tab.url;
  titleInput.value = tab.title;
  setAddError('');
  addSubmit.disabled = false;
  openDialog(addDialog);
  titleInput.focus();
  titleInput.select();
}

resetBtn.addEventListener('click', () => {
  const tab = editingKey ? tabByKey(editingKey) : null;
  const defaults = tab ? BUILTIN_DEFAULTS[tab.kind] : null;
  if (!defaults) return;
  titleInput.value = defaults.title;
  urlInput.value = defaults.url;
  setAddError('');
  addSubmit.focus();
});

function validateUrl(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return { error: 'Enter a link.' };
  const candidate = trimmed.includes('://') ? trimmed : `https://${trimmed}`;
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return { error: "That doesn't look like a valid link." };
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { error: 'Only http:// and https:// links are supported.' };
  }
  if (!parsed.hostname) return { error: 'The link needs a host name.' };
  if (parsed.username || parsed.password) {
    return { error: 'Links with a username or password are not supported.' };
  }
  return { url: parsed.href };
}

async function submitTabForm(event) {
  event.preventDefault();
  if (addInFlight) return;

  const check = validateUrl(urlInput.value);
  if (check.error) {
    setAddError(check.error);
    urlInput.focus();
    return;
  }

  const editing = editingKey;
  addInFlight = true;
  addSubmit.disabled = true;
  setAddError('');

  try {
    if (editing) {
      const before = tabByKey(editing);
      const oldUrl = before?.url;
      const wasActive = activeKey === editing;

      const updated = await invoke('edit_tab', {
        key: editing,
        title: titleInput.value,
        url: check.url,
      });

      const index = tabs.findIndex((tab) => tab.key === editing);
      if (index >= 0) tabs[index] = updated;
      const urlChanged = oldUrl !== updated.url;
      if (urlChanged) {
        loadedTabs.delete(editing);
        clearFallback(editing);
      }
      editingKey = null;
      renderTabs();
      closeDialog(addDialog);
      // Close the overlay explicitly instead of waiting for the queued `close` event: the
      // next `show_tab` is dropped while the overlay flag is still set.
      await setOverlay(false);
      if (wasActive) {
        // Refreshes the stage text and shows the spinner again when the URL changed.
        selectTab(editing);
      } else {
        syncSelection();
      }
      showToast(`Saved ${updated.title}.`);
    } else {
      const info = await invoke('add_tab', { title: titleInput.value, url: check.url });
      // Keep the Settings tab pinned to the bottom of the sidebar.
      const settingsIndex = tabs.findIndex((tab) => tab.key === SETTINGS_KEY);
      if (settingsIndex >= 0) tabs.splice(settingsIndex, 0, info);
      else tabs.push(info);
      renderTabs();
      editingKey = null;
      closeDialog(addDialog);
      await setOverlay(false);
      selectTab(info.key);
      showToast(`Added ${info.title}.`);
    }
  } catch (error) {
    setAddError(typeof error === 'string' ? error : 'Could not save that link.');
    addSubmit.disabled = false;
  } finally {
    addInFlight = false;
    addSubmit.disabled = false;
  }
}

addBtn.addEventListener('click', openAddDialog);
addCancel.addEventListener('click', () => closeDialog(addDialog));
addForm.addEventListener('submit', submitTabForm);
confirmCancel.addEventListener('click', () => closeDialog(confirmDialog));

/* -------------------------------------------------------------------------- */
/* Remove a custom link                                                       */
/* -------------------------------------------------------------------------- */

function askRemove(key) {
  const tab = tabByKey(key);
  if (!tab || !tab.removable || !inTauri) return;
  pendingRemoval = key;
  confirmText.textContent = `“${tab.title}” (${tab.url}) will be removed from your sidebar. You can add it again at any time.`;
  openDialog(confirmDialog);
  confirmRemove.focus();
}

async function submitRemove() {
  const key = pendingRemoval;
  if (!key) return;
  pendingRemoval = null;
  confirmRemove.disabled = true;

  try {
    const newActive = await invoke('remove_tab', { key });
    tabs = tabs.filter((tab) => tab.key !== key);
    loadedTabs.delete(key);
    clearFallback(key);
    closeDialog(confirmDialog);
    await setOverlay(false);
    if (activeKey === key || !tabByKey(activeKey)) {
      activeKey = tabByKey(newActive) ? newActive : 'mouse';
    }
    renderTabs();
    selectTab(activeKey);
    showToast('Tab removed.');
  } catch (error) {
    console.error('remove_tab failed:', error);
    showToast('Could not remove that tab.');
    closeDialog(confirmDialog);
  } finally {
    confirmRemove.disabled = false;
  }
}

confirmRemove.addEventListener('click', submitRemove);
confirmDialog.addEventListener('cancel', () => {
  pendingRemoval = null;
});
confirmDialog.addEventListener('close', () => {
  pendingRemoval = null;
});

/* -------------------------------------------------------------------------- */
/* Reload the active page                                                     */
/* -------------------------------------------------------------------------- */

async function reloadActive() {
  if (!inTauri) {
    showToast(PREVIEW_HINT);
    return;
  }
  const key = activeKey;
  if (!tabByKey(key) || key === SETTINGS_KEY) return;

  loadedTabs.delete(key);
  clearFallback(key);
  stage.dataset.ready = 'false';
  armFallback(key);

  try {
    await invoke('reload_tab', { key });
  } catch (error) {
    console.error('reload_tab failed:', error);
    markLoaded(key);
    showToast('Could not reload that page.');
  }
}

reloadBtn.addEventListener('click', reloadActive);

/* -------------------------------------------------------------------------- */
/* WebHID status badge                                                        */
/* -------------------------------------------------------------------------- */

function initHidBadge() {
  const supported = 'hid' in navigator;
  hidBadge.dataset.state = supported ? 'ready' : 'missing';
  hidText.textContent = supported ? 'WebHID available' : 'WebHID unavailable';
  hidBadge.title = supported
    ? 'The embedded WebView2 runtime exposes WebHID. Each tab opens its own device chooser when you click its connect / pair button.'
    : 'The embedded WebView2 runtime does not expose WebHID. Install or update the Microsoft Edge WebView2 Runtime.';
}

/* -------------------------------------------------------------------------- */
/* Settings tab controls (local UI)                                           */
/* -------------------------------------------------------------------------- */

// Must stay in sync with `THEMES` in src-tauri/src/lib.rs and the `html[data-theme]` blocks
// and `.theme-card__chip--*` swatches in src/styles.css.
const THEMES = [
  { id: 'slate', name: 'Slate' },
  { id: 'ocean', name: 'Ocean' },
  { id: 'violet', name: 'Violet' },
  { id: 'ember', name: 'Ember' },
  { id: 'contrast', name: 'Contrast' },
];
const THEME_IDS = THEMES.map((theme) => theme.id);
// Sync cache so the very first paint already uses the right colors (list_tabs is async).
const THEME_STORAGE_KEY = 'peripheral-hub-theme';
const DEFAULT_SETTINGS = { closeToTray: true, autostartEnabled: false, theme: 'slate' };

// Latest snapshot from Rust; the controls revert to this if a save fails.
let hubSettings = { ...DEFAULT_SETTINGS };
let bridgeTimer = 0;

const themeRow = document.getElementById('theme-row');

function storedTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return THEME_IDS.includes(saved) ? saved : DEFAULT_SETTINGS.theme;
  } catch {
    return DEFAULT_SETTINGS.theme;
  }
}

// Apply immediately at module load, before the first paint waits on IPC.
function applyTheme(id) {
  const theme = THEME_IDS.includes(id) ? id : 'slate';
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private mode / storage blocked: the in-memory theme still works.
  }
  for (const card of themeRow.querySelectorAll('.theme-card')) {
    const active = card.dataset.themeId === theme;
    card.classList.toggle('is-active', active);
    card.setAttribute('aria-pressed', String(active));
  }
}

function buildThemeRow() {
  const fragment = document.createDocumentFragment();
  for (const theme of THEMES) {
    const card = document.createElement('button');
    card.className = 'theme-card';
    card.type = 'button';
    card.dataset.themeId = theme.id;
    card.setAttribute('aria-pressed', 'false');
    const chip = document.createElement('span');
    chip.className = `theme-card__chip theme-card__chip--${theme.id}`;
    chip.setAttribute('aria-hidden', 'true');
    const name = document.createElement('span');
    name.textContent = theme.name;
    card.append(chip, name);
    card.addEventListener('click', () => {
      if (hubSettings.theme !== theme.id) {
        handleSettingChange({ ...hubSettings, theme: theme.id });
      }
    });
    fragment.append(card);
  }
  themeRow.replaceChildren(fragment);
}

function setBridgeStatus(state, text) {
  bridgeStateEl.dataset.state = state;
  bridgeStateText.textContent = text;
}

function paintSettingsControls() {
  traySwitch.checked = hubSettings.closeToTray;
  autostartSwitch.checked = hubSettings.autostartEnabled;
  applyTheme(hubSettings.theme);
}

async function refreshBridgeStatus() {
  if (!inTauri) {
    setBridgeStatus('checking', 'Unavailable in preview');
    return;
  }
  let running = false;
  try {
    running = await invoke('bridge_status');
  } catch (error) {
    console.error('bridge_status failed:', error);
  }
  setBridgeStatus(
    running ? 'up' : 'down',
    running ? 'Running' : 'Not running (open the tab)',
  );
}

// Poll only while the Settings tab is visible so the pill stays honest without background work.
function syncBridgePolling() {
  const visible = activeKey === SETTINGS_KEY;
  if (visible && !bridgeTimer) {
    refreshBridgeStatus();
    bridgeTimer = setInterval(refreshBridgeStatus, 3000);
  } else if (!visible && bridgeTimer) {
    clearInterval(bridgeTimer);
    bridgeTimer = 0;
  }
}

// Optimistically paints the new state (switches + theme), persists it, and reverts on failure.
async function handleSettingChange(nextSettings) {
  const previous = hubSettings;
  hubSettings = nextSettings;
  paintSettingsControls();
  if (!inTauri) {
    hubSettings = previous;
    paintSettingsControls();
    showToast(ADD_PREVIEW_HINT);
    return;
  }
  try {
    await invoke('save_settings', {
      closeToTray: nextSettings.closeToTray,
      // Only send an autostart intent when it actually differs from the live system state.
      autostart:
        nextSettings.autostartEnabled === previous.autostartEnabled
          ? null
          : nextSettings.autostartEnabled,
      theme: nextSettings.theme,
    });
    const label = THEMES.find((theme) => theme.id === nextSettings.theme)?.name;
    showToast(
      nextSettings.theme !== previous.theme ? `${label} theme applied.` : 'Setting saved.',
    );
  } catch (error) {
    hubSettings = previous;
    paintSettingsControls();
    console.error('save_settings failed:', error);
    showToast('Could not save that setting.');
  }
}

traySwitch.addEventListener('change', () => {
  handleSettingChange({ ...hubSettings, closeToTray: traySwitch.checked });
});

autostartSwitch.addEventListener('change', () => {
  handleSettingChange({ ...hubSettings, autostartEnabled: autostartSwitch.checked });
});

/* -------------------------------------------------------------------------- */
/* In-app updates (Settings tab)                                              */
/* -------------------------------------------------------------------------- */

const updateCheckBtn = document.getElementById('update-check');
const updateStatusEl = document.getElementById('update-status');
const updateCardEl = document.getElementById('update-card');
const updateCardTitle = document.getElementById('update-card-title');
const updateCardMeta = document.getElementById('update-card-meta');
const updateCardNotes = document.getElementById('update-card-notes');
const updateInstallBtn = document.getElementById('update-install');
const INSTALL_LABEL = 'Update & restart';

// Guards against double-clicks across both actions; a running install replaces this process,
// so a stuck flag can only come from a failed invoke (always cleared in `finally`).
let updateBusy = false;

function setUpdateStatus(state, message) {
  updateStatusEl.hidden = !message;
  updateStatusEl.dataset.state = state || '';
  updateStatusEl.textContent = message || '';
}

// Download percentages arrive while the plugin streams the signed installer.
async function listenForUpdateProgress() {
  if (!inTauri) return;
  try {
    await listen('hub-update-progress', (event) => {
      const percent = Number(event.payload);
      if (Number.isFinite(percent) && percent > 0) {
        updateInstallBtn.disabled = true;
        updateInstallBtn.textContent = `Downloading… ${percent}%`;
      }
    });
  } catch (error) {
    console.error('could not listen for hub-update-progress:', error);
  }
}

async function checkForUpdate() {
  if (updateBusy) return;
  if (!inTauri) {
    setUpdateStatus('error', ADD_PREVIEW_HINT);
    return;
  }
  updateBusy = true;
  updateCheckBtn.disabled = true;
  updateCardEl.hidden = true;
  setUpdateStatus('', 'Checking GitHub Releases…');
  try {
    const info = await invoke('check_update');
    if (!info) {
      setUpdateStatus('ok', `You are on the latest version (v${settingsVersion.textContent}).`);
    } else {
      updateCardTitle.textContent =
        `v${info.version} is available — you are on v${info.current_version}`;
      updateCardMeta.textContent = info.date
        ? `Released ${String(info.date).slice(0, 10)}`
        : '';
      updateCardNotes.textContent = info.notes || '';
      updateCardNotes.hidden = !info.notes;
      updateInstallBtn.disabled = false;
      updateInstallBtn.textContent = INSTALL_LABEL;
      updateCardEl.hidden = false;
      setUpdateStatus('', '');
    }
  } catch (error) {
    console.error('check_update failed:', error);
    setUpdateStatus('error', typeof error === 'string' ? error : 'Update check failed.');
  } finally {
    updateBusy = false;
    updateCheckBtn.disabled = false;
  }
}

async function installUpdate() {
  if (updateBusy) return;
  updateBusy = true;
  updateCheckBtn.disabled = true;
  updateInstallBtn.disabled = true;
  updateInstallBtn.textContent = 'Starting installer…';
  try {
    await invoke('install_update');
    // Success never returns here: the plugin launches the installer and exits the hub.
    setUpdateStatus('error', 'The installer did not start. Try the download link on GitHub.');
    updateInstallBtn.textContent = 'Retry update';
  } catch (error) {
    console.error('install_update failed:', error);
    setUpdateStatus('error', typeof error === 'string' ? error : 'Update failed.');
    updateInstallBtn.textContent = 'Retry update';
  } finally {
    updateBusy = false;
    updateCheckBtn.disabled = false;
    updateInstallBtn.disabled = false;
  }
}

updateCheckBtn.addEventListener('click', checkForUpdate);
updateInstallBtn.addEventListener('click', installUpdate);

/* -------------------------------------------------------------------------- */
/* Boot                                                                       */
/* -------------------------------------------------------------------------- */

async function loadTabs() {
  if (!inTauri) {
    return {
      tabs: withSettings(BUILTIN_TABS.map((tab) => ({ ...tab }))),
      active: 'mouse',
      settings: { ...DEFAULT_SETTINGS, theme: storedTheme() },
      autostartEnabled: false,
    };
  }
  try {
    return await invoke('list_tabs');
  } catch (error) {
    console.error('list_tabs failed:', error);
    showToast('Could not load your sidebar; showing built-in tabs only.');
    return {
      tabs: withSettings(BUILTIN_TABS.map((tab) => ({ ...tab }))),
      active: 'mouse',
      settings: { ...DEFAULT_SETTINGS, theme: storedTheme() },
      autostartEnabled: false,
    };
  }
}

async function boot() {
  initHidBadge();

  // Paint the last known theme before anything async can delay the first frame.
  applyTheme(storedTheme());

  // Subscribe before the first `show_tab` so a fast page load is caught; Rust also reports
  // already-loaded hubs in the `show_tab` reply and the fallback timer covers any gap.
  await listenForHubLoads();
  await listenForUpdateProgress();

  const snapshot = await loadTabs();
  tabs = Array.isArray(snapshot?.tabs) && snapshot.tabs.length
    ? withSettings(snapshot.tabs)
    : withSettings(BUILTIN_TABS.map((tab) => ({ ...tab })));
  activeKey = tabs.some((tab) => tab.key === snapshot?.active) ? snapshot.active : 'mouse';
  hubSettings = {
    closeToTray: snapshot?.settings?.closeToTray !== false,
    autostartEnabled: snapshot?.autostartEnabled === true,
    theme: THEME_IDS.includes(snapshot?.settings?.theme)
      ? snapshot.settings.theme
      : storedTheme(),
  };
  buildThemeRow();
  paintSettingsControls();

  renderTabs();

  // The stage's size changes with the window, with the responsive sidebar breakpoint and
  // with zoom; ResizeObserver catches all of them.
  if ('ResizeObserver' in window) {
    new ResizeObserver(scheduleLayout).observe(stage);
  }
  window.addEventListener('resize', scheduleLayout);

  selectTab(activeKey);
  scheduleLayout();
}

boot();
