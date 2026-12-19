// Peripheral Hub compatibility shim for Open Headset Control Panel Web.
//
// Injected only into the built-in "headset" webview (as a document-start initialization script)
// and a no-op on any other origin. It works around an upstream bug with Logitech G733 receivers
// (observed on 046d:0b1f, firmware U2 00.09): the site automatically writes its saved Equalizer
// profile to the headset on every connect, but the headset rejects the Equalizer write
// (HID++ feature 0x8310, function 3) with error 2 INVALID_ARGUMENT for every persistence mode.
// The site then shows a red "feature[n] fn3: INVALID_ARGUMENT" toast even though nothing changed.
//
// The shim observes the real first rejection, converts it into a success reply so the site does
// not surface a scary error or keep retrying, and disables the Equalizer page with a clear note.
// Battery, sidetone, lighting and every other control still use the real headset responses.
(() => {
  "use strict";

  if (location.protocol !== "https:" || location.hostname !== "blzkz.github.io") return;
  if (!location.pathname.startsWith("/open-headset-control-panel")) return;
  if (typeof HIDDevice === "undefined" || !HIDDevice.prototype) return;

  const LOGITECH_VENDOR_ID = 0x046d;
  // G733 LIGHTSPEED receiver product IDs (0AB5, 0AFE, 0B1F).
  const G733_PRODUCT_IDS = new Set([0x0ab5, 0x0afe, 0x0b1f]);
  const REPORT_LONG = 0x11;

  const states = new WeakMap();

  function isTargetDevice(device) {
    return (
      !!device &&
      device.vendorId === LOGITECH_VENDOR_ID &&
      G733_PRODUCT_IDS.has(device.productId)
    );
  }

  function stateFor(device) {
    let state = states.get(device);
    if (!state) {
      state = {
        fsIndex: null,
        awaitingFsLookupSw: null,
        eqIndex: null,
        awaitingEqLookupSw: null,
        lastRequest: null,
        eqUnsupported: false,
        listenerWrappers: new WeakMap(),
        wrappedListeners: new Set(),
      };
      states.set(device, state);
    }
    return state;
  }

  function makeFakeSuccessEvent(device, request) {
    // WebHID's InputReportEvent.data excludes the report ID and starts at the device index.
    const bytes = new Uint8Array(19);
    bytes[0] = 0xff; // HID++ device index
    bytes[1] = request.feature;
    bytes[2] = (request.fn << 4) | request.sw;
    bytes.set(request.params, 3);
    return {
      type: "inputreport",
      reportId: REPORT_LONG,
      device,
      data: new DataView(bytes.buffer),
    };
  }

  function deliverToListeners(device, state, event) {
    for (const listener of [...state.wrappedListeners]) {
      try {
        listener.call(device, event);
      } catch (error) {
        console.error("[peripheral-hub] headset compat listener failed", error);
      }
    }
  }

  // -- Equalizer notice -------------------------------------------------------------------------
  let noteQueued = false;
  let noteObserver = null;

  function applyEqualizerNotice() {
    const page = document.querySelector(".eq-page");
    if (!page) return false;
    if (document.getElementById("hub-headset-eq-note")) return true;

    page.classList.add("hub-eq-unsupported");

    if (!document.getElementById("hub-headset-eq-note-style")) {
      const style = document.createElement("style");
      style.id = "hub-headset-eq-note-style";
      style.textContent = `
        .eq-page.hub-eq-unsupported .preset-list,
        .eq-page.hub-eq-unsupported .preset-actions,
        .eq-page.hub-eq-unsupported #resetEq,
        .eq-page.hub-eq-unsupported #eqCanvas {
          opacity: 0.45;
          pointer-events: none;
        }
      `;
      (document.head || document.documentElement).appendChild(style);
    }

    const note = document.createElement("div");
    note.id = "hub-headset-eq-note";
    note.setAttribute("role", "note");
    note.textContent =
      "Peripheral Hub: this G733 firmware rejects hardware equalizer writes " +
      "(HID++ INVALID_ARGUMENT), so these EQ controls are disabled and cannot change the " +
      "headset. Battery, sidetone and lighting still work.";
    note.style.cssText = [
      "margin: 12px 0 0",
      "padding: 10px 14px",
      "border: 1px solid rgba(255, 196, 100, 0.45)",
      "border-radius: 10px",
      "background: rgba(255, 196, 100, 0.09)",
      "color: #ffd596",
      "font-size: 12.5px",
      "line-height: 1.45",
    ].join("; ");

    const head = page.querySelector(".eq-head");
    if (head) {
      head.insertAdjacentElement("afterend", note);
    } else {
      (page.querySelector(".eq-area") || page).prepend(note);
    }

    for (const selector of [".preset-list", ".preset-actions", "#resetEq", "#eqCanvas"]) {
      const element = page.querySelector(selector);
      if (!element) continue;
      element.setAttribute("inert", "");
      element.setAttribute("aria-disabled", "true");
    }
    return true;
  }

  function showEqualizerNotice() {
    if (applyEqualizerNotice()) return;
    if (noteQueued) return;
    noteQueued = true;
    const root = document.documentElement || document;
    if (!root) return;
    noteObserver = new MutationObserver(() => {
      if (applyEqualizerNotice()) {
        noteObserver?.disconnect();
        noteObserver = null;
        noteQueued = false;
      }
    });
    noteObserver.observe(root, { childList: true, subtree: true });
  }

  // -- WebHID interception ----------------------------------------------------------------------
  const originalAddEventListener = HIDDevice.prototype.addEventListener;
  const originalRemoveEventListener = HIDDevice.prototype.removeEventListener;
  const originalSendReport = HIDDevice.prototype.sendReport;

  function wrapInputListener(device, listener) {
    const wrapped = function (event) {
      const targetDevice = (event && event.device) || device;
      if (
        isTargetDevice(targetDevice) &&
        event &&
        (event.reportId === REPORT_LONG || event.reportId === 0x10) &&
        event.data
      ) {
        const view = event.data;
        const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
        const state = stateFor(targetDevice);
        const request = state.lastRequest;
        const isSuccessReply =
          bytes.length >= 4 && bytes[0] === 0xff && bytes[1] !== 0xff;

        // Learn the FeatureSet index (Root.getFeature(0x0001)).
        if (
          state.awaitingFsLookupSw !== null &&
          isSuccessReply &&
          bytes[1] === 0x00 &&
          bytes[2] >> 4 === 0 &&
          (bytes[2] & 0x0f) === state.awaitingFsLookupSw
        ) {
          state.fsIndex = bytes[3];
          state.awaitingFsLookupSw = null;
        }
        // Root.getFeature(0x8310) reply: remember which feature index is the Equalizer.
        if (
          state.awaitingEqLookupSw !== null &&
          isSuccessReply &&
          bytes[1] === 0x00 &&
          bytes[2] >> 4 === 0 &&
          (bytes[2] & 0x0f) === state.awaitingEqLookupSw
        ) {
          state.eqIndex = bytes[3];
          state.awaitingEqLookupSw = null;
        }
        // FeatureSet.getFeatureId(i) reply: match feature id 0x8310 to its index i.
        if (
          state.fsIndex !== null &&
          request &&
          isSuccessReply &&
          request.feature === state.fsIndex &&
          request.fn === 1 &&
          bytes.length >= 5 &&
          bytes[1] === state.fsIndex &&
          bytes[2] >> 4 === 1 &&
          (bytes[2] & 0x0f) === request.sw
        ) {
          const featureId = (bytes[3] << 8) | bytes[4];
          if (featureId === 0x8310 && request.params[0] > 0) {
            state.eqIndex = request.params[0];
          }
        }

        if (
          state.eqIndex !== null &&
          bytes.length >= 5 &&
          bytes[0] === 0xff &&
          bytes[1] === 0xff &&
          bytes[2] === state.eqIndex &&
          bytes[3] >> 4 === 3 &&
          bytes[4] === 2
        ) {
          if (
            request &&
            request.feature === state.eqIndex &&
            request.fn === 3 &&
            request.sw === (bytes[3] & 0x0f)
          ) {
            // The headset rejected its Equalizer write with INVALID_ARGUMENT. Confirm it once
            // (so working G733 firmware is never touched), then hide the error from the page.
            state.eqUnsupported = true;
            showEqualizerNotice();
            return listener.call(this, makeFakeSuccessEvent(targetDevice, request));
          }
        }
      }
      return listener.call(this, event);
    };
    return wrapped;
  }

  HIDDevice.prototype.addEventListener = function (type, listener, options) {
    if (type === "inputreport" && isTargetDevice(this) && typeof listener === "function") {
      const state = stateFor(this);
      let wrapped = state.listenerWrappers.get(listener);
      if (!wrapped) {
        wrapped = wrapInputListener(this, listener);
        state.listenerWrappers.set(listener, wrapped);
      }
      state.wrappedListeners.add(wrapped);
      return originalAddEventListener.call(this, type, wrapped, options);
    }
    return originalAddEventListener.apply(this, arguments);
  };

  HIDDevice.prototype.removeEventListener = function (type, listener, options) {
    if (type === "inputreport" && isTargetDevice(this) && typeof listener === "function") {
      const state = stateFor(this);
      const wrapped = state.listenerWrappers.get(listener);
      if (wrapped) {
        state.wrappedListeners.delete(wrapped);
        return originalRemoveEventListener.call(this, type, wrapped, options);
      }
    }
    return originalRemoveEventListener.apply(this, arguments);
  };

  HIDDevice.prototype.sendReport = function (reportId, data) {
    if (!isTargetDevice(this) || reportId !== REPORT_LONG || !data) {
      return originalSendReport.apply(this, arguments);
    }

    const bytes =
      data instanceof Uint8Array
        ? data
        : new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    if (bytes.length < 19) {
      return originalSendReport.apply(this, arguments);
    }

    const state = stateFor(this);
    const request = {
      feature: bytes[1],
      fn: bytes[2] >> 4,
      sw: bytes[2] & 0x0f,
      params: Array.from(bytes.slice(3, 19)),
    };
    state.lastRequest = request;

    // Track the site's Root.getFeature lookups so we learn the FeatureSet / Equalizer indexes.
    if (request.feature === 0 && request.fn === 0 && bytes[3] === 0x00 && bytes[4] === 0x01) {
      state.awaitingFsLookupSw = request.sw;
    }
    if (request.feature === 0 && request.fn === 0 && bytes[3] === 0x83 && bytes[4] === 0x10) {
      state.awaitingEqLookupSw = request.sw;
    }

    // Once this G733 has rejected an Equalizer write, swallow later Equalizer writes and answer
    // them locally so the page keeps working quietly and the headset is not poked again.
    if (state.eqUnsupported && state.eqIndex !== null && request.feature === state.eqIndex && request.fn === 3) {
      const fake = makeFakeSuccessEvent(this, request);
      setTimeout(() => deliverToListeners(this, state, fake), 0);
      return Promise.resolve();
    }

    return originalSendReport.apply(this, arguments);
  };
})();
