// Peripheral Hub compatibility shim: auto-apply for OpenMouse Control (Logitech & Razer tab).
//
// Injected only into the built-in "logitech" webview (as a document-start initialization script)
// and a no-op on any other origin. OpenMouse Control stages every device change in a
// "PENDING — N unsaved changes" bar (#pending-changes-bar) and writes nothing to the mouse until
// the user clicks "Apply changes" (#pending-flash). This shim clicks that button automatically
// once changes settle, so DPI, polling rate, lift-off, debounce and button remaps go live without
// the extra step. Because the page only syncs its settings snapshot to OpenMouse Bridge after an
// apply, auto-applying also keeps the Bridge default profile (and hybrid-mode auto-apply on
// replug/reboot) current.
//
// Safety mirrors the page's own state machine: while a game-profile draft is open, preview mode
// is on, or a flash is in progress the bar is hidden or disabled, so the shim never fires. It
// debounces short bursts of edits, caps consecutive attempts so a failing device write cannot
// loop forever, and tags the bar with a small "auto-apply" note so the user knows why the button
// presses itself.
(() => {
  "use strict";

  if (location.protocol !== "https:") return;
  if (location.hostname !== "openmouse.app" && !location.hostname.endsWith(".openmouse.app")) return;

  const SETTLE_MS = 700; // wait this long after the last pending-bar change before clicking
  const MAX_WAIT_MS = 2400; // ... but click at the latest this long after the bar first appeared
  const COOLDOWN_MS = 1200; // ignore re-clicks while the previous apply is still finishing
  const MAX_NO_PROGRESS = 2; // give up if that many clicks changed nothing (failing write)

  let barObserver = null;
  let settleTimer = 0;
  let currentBar = null;
  let seenAt = 0;
  let lastClick = 0;
  let lastText = "";
  let noProgress = 0;
  let gaveUp = false;
  let selfEdit = false;

  function clearTimer() {
    if (settleTimer) {
      clearTimeout(settleTimer);
      settleTimer = 0;
    }
  }

  function detachBar() {
    clearTimer();
    currentBar = null;
    seenAt = 0;
    lastText = "";
    noProgress = 0;
    gaveUp = false;
    if (barObserver) {
      barObserver.disconnect();
      barObserver = null;
    }
  }

  function addNote(bar) {
    if (bar.querySelector(".hub-auto-apply-note")) return;
    const label = bar.querySelector(".apply-bar-label") || bar;
    selfEdit = true;
    const note = document.createElement("span");
    note.className = "hub-auto-apply-note";
    note.textContent = "auto-apply";
    note.title =
      "Peripheral Hub applies OpenMouse changes to the mouse automatically once you stop adjusting them.";
    note.style.cssText = [
      "margin-left:10px",
      "padding:2px 8px",
      "border:1px solid rgba(116, 199, 114, 0.4)",
      "border-radius:999px",
      "background:rgba(116, 199, 114, 0.1)",
      "color:#8fd68c",
      "font-size:11px",
      "letter-spacing:0.04em",
      "white-space:nowrap",
    ].join("; ");
    label.appendChild(note);
    selfEdit = false;
  }

  function applyReady(bar) {
    if (!bar || !bar.isConnected) return false;
    // busy (is-applying / disabled button) or the button vanished: not now.
    if (bar.classList.contains("is-applying")) return false;
    const btn = bar.querySelector("#pending-flash");
    return !!btn && !btn.disabled;
  }

  function tryClick() {
    settleTimer = 0;
    const bar = currentBar;
    if (!bar || !bar.isConnected) return detachBar();

    const cooldown = COOLDOWN_MS - (Date.now() - lastClick);
    if (cooldown > 0) {
      clearTimer();
      settleTimer = setTimeout(tryClick, cooldown);
      return;
    }
    if (!applyReady(bar)) return; // a later bar mutation re-arms the schedule

    const text = bar.textContent;
    if (lastText && text === lastText) {
      noProgress += 1;
      if (noProgress > MAX_NO_PROGRESS) {
        // The previous clicks changed nothing: a write is failing or the page is stuck.
        // Stop auto-applying this pending queue instead of hammering the device; the user
        // can still press the button, and any new pending change resumes the shim.
        gaveUp = true;
        return;
      }
    } else {
      noProgress = 0;
    }
    lastText = text;
    lastClick = Date.now();
    bar.querySelector("#pending-flash").click();
    // The apply itself mutates the bar (is-applying, then unmount); keep watching.
  }

  function schedule() {
    const bar = currentBar;
    if (!bar) return;
    if (!applyReady(bar)) return;
    // After a failing write the shim pauses; a *new* pending count resumes it.
    if (gaveUp) {
      if (bar.textContent === lastText) return;
      gaveUp = false;
      noProgress = 0;
      seenAt = 0;
    }
    if (!seenAt) {
      seenAt = Date.now();
    }
    // The note must be re-checked every pass: the page's framework may rebuild the bar's
    // children (e.g. when the pending count text changes) and drop our element.
    addNote(bar);
    const remaining = MAX_WAIT_MS - (Date.now() - seenAt);
    if (remaining <= 0) return tryClick();
    clearTimer();
    settleTimer = setTimeout(tryClick, Math.min(SETTLE_MS, remaining));
  }

  function attachBar(bar) {
    detachBar();
    currentBar = bar;
    barObserver = new MutationObserver((records) => {
      if (selfEdit) return;
      if (!bar.isConnected) return detachBar();
      schedule();
    });
    barObserver.observe(bar, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["disabled", "class"],
    });
    schedule();
  }

  const rootObserver = new MutationObserver(() => {
    const bar = document.getElementById("pending-changes-bar");
    if (bar) {
      if (bar !== currentBar) attachBar(bar);
    } else if (currentBar) {
      // Bar unmounted: everything applied (or reverted) — back to idle.
      detachBar();
    }
  });

  function start() {
    rootObserver.observe(document.documentElement, { childList: true, subtree: true });
    // A bar can already exist if the page restored a session before this script ran.
    const bar = document.getElementById("pending-changes-bar");
    if (bar) attachBar(bar);
  }

  if (document.documentElement) {
    start();
  } else {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  }
})();
