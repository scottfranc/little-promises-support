(function () {
  "use strict";

  var API_URL = "https://api.dottab.com/v1/bug-reports";
  var DIALOG_ID = "bug-report-dialog";
  var FORM_ID = "bug-report-form";
  var SUCCESS_ID = "bug-report-success";
  var ERROR_ID = "bug-report-error-banner";

  var FOCUSABLE =
    'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function getDialog() {
    return document.getElementById(DIALOG_ID);
  }

  function createDialog(defaultPlatform) {
    if (getDialog()) {
      return getDialog();
    }

    var androidChecked = defaultPlatform !== "ios" ? " checked" : "";
    var iosChecked = defaultPlatform === "ios" ? " checked" : "";

    var wrapper = document.createElement("div");
    wrapper.innerHTML =
      '<dialog id="' +
      DIALOG_ID +
      '" class="bug-report-dialog" role="dialog" aria-modal="true" aria-labelledby="bug-report-title">' +
      '  <div class="bug-report-dialog__panel">' +
      '    <div class="bug-report-dialog__header">' +
      '      <h2 id="bug-report-title" class="bug-report-dialog__title">Report a&nbsp;bug</h2>' +
      '      <button type="button" class="bug-report-dialog__close" data-bug-report-close aria-label="Close">' +
      '        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      "      </button>" +
      "    </div>" +
      '    <div id="' +
      ERROR_ID +
      '" class="bug-report-dialog__error" role="alert" hidden></div>' +
      '    <div id="' +
      SUCCESS_ID +
      '" class="bug-report-dialog__success" hidden>' +
      '      <p class="bug-report-dialog__success-text">Thanks, your report was&nbsp;sent.</p>' +
      '      <button type="button" class="bug-report-dialog__btn bug-report-dialog__btn--primary" data-bug-report-close>Close</button>' +
      "    </div>" +
      '    <form id="' +
      FORM_ID +
      '" class="bug-report-form" novalidate>' +
      '      <div class="bug-report-field bug-report-field--hp" aria-hidden="true">' +
      '        <label for="bug-report-website">Website</label>' +
      '        <input type="text" id="bug-report-website" name="website" tabindex="-1" autocomplete="off" />' +
      "      </div>" +
      '      <div class="bug-report-field">' +
      '        <label for="bug-report-summary">What went wrong <span class="bug-report-required">(required)</span></label>' +
      '        <input type="text" id="bug-report-summary" name="summary" required maxlength="200" autocomplete="off" />' +
      '        <p class="bug-report-field__error" id="bug-report-summary-error" role="alert"></p>' +
      "      </div>" +
      '      <div class="bug-report-field">' +
      '        <label for="bug-report-details">Details <span class="bug-report-required">(required)</span></label>' +
      '        <p class="bug-report-field__hint" id="bug-report-details-hint">What you did, what you expected, and what&nbsp;happened.</p>' +
      '        <textarea id="bug-report-details" name="details" required maxlength="4000" rows="5" aria-describedby="bug-report-details-hint"></textarea>' +
      '        <p class="bug-report-field__error" id="bug-report-details-error" role="alert"></p>' +
      "      </div>" +
      '      <fieldset class="bug-report-field bug-report-fieldset">' +
      '        <legend>Phone <span class="bug-report-required">(required)</span></legend>' +
      '        <div class="bug-report-radio-group">' +
      '          <label class="bug-report-radio"><input type="radio" name="platform" value="android"' +
      androidChecked +
      ' required /> Android</label>' +
      '          <label class="bug-report-radio"><input type="radio" name="platform" value="ios"' +
      iosChecked +
      " /> iPhone</label>" +
      "        </div>" +
      '        <p class="bug-report-field__error" id="bug-report-platform-error" role="alert"></p>' +
      "      </fieldset>" +
      '      <div class="bug-report-field">' +
      '        <label for="bug-report-device">Phone model <span class="bug-report-optional">(optional)</span></label>' +
      '        <input type="text" id="bug-report-device" name="device" maxlength="120" autocomplete="off" />' +
      "      </div>" +
      '      <div class="bug-report-field">' +
      '        <label for="bug-report-app-version">App version <span class="bug-report-optional">(optional)</span></label>' +
      '        <input type="text" id="bug-report-app-version" name="app_version" maxlength="40" placeholder="e.g. 1.2.0" autocomplete="off" />' +
      "      </div>" +
      '      <div class="bug-report-field">' +
      '        <label for="bug-report-email">Email <span class="bug-report-optional">(optional, if you&rsquo;d like a&nbsp;reply)</span></label>' +
      '        <input type="email" id="bug-report-email" name="contact_email" maxlength="254" autocomplete="email" inputmode="email" />' +
      "      </div>" +
      '      <div class="bug-report-dialog__actions">' +
      '        <button type="submit" class="bug-report-dialog__btn bug-report-dialog__btn--primary" id="bug-report-submit">Send report</button>' +
      "      </div>" +
      "    </form>" +
      "  </div>" +
      "</dialog>";

    document.body.appendChild(wrapper.firstElementChild);
    return getDialog();
  }

  var lastTrigger = null;

  function setPlatformDefault(dialog, platform) {
    var radio = dialog.querySelector('input[name="platform"][value="' + platform + '"]');
    if (radio) {
      radio.checked = true;
    }
  }

  function clearFieldErrors(form) {
    form.querySelectorAll(".bug-report-field__error").forEach(function (el) {
      el.textContent = "";
    });
    var banner = document.getElementById(ERROR_ID);
    if (banner) {
      banner.hidden = true;
      banner.textContent = "";
    }
  }

  function showFieldError(id, message) {
    var el = document.getElementById(id);
    if (el) {
      el.textContent = message;
    }
  }

  function validateForm(form) {
    clearFieldErrors(form);
    var valid = true;
    var summary = form.elements.summary;
    var details = form.elements.details;
    var platform = form.querySelector('input[name="platform"]:checked');

    if (!summary.value.trim()) {
      showFieldError("bug-report-summary-error", "Please add a short summary.");
      valid = false;
    }
    if (!details.value.trim()) {
      showFieldError("bug-report-details-error", "Please describe what happened.");
      valid = false;
    }
    if (!platform) {
      showFieldError("bug-report-platform-error", "Please choose Android or iPhone.");
      valid = false;
    }
    return valid;
  }

  function getFocusable(container) {
    return Array.prototype.slice.call(container.querySelectorAll(FOCUSABLE)).filter(function (node) {
      return node.offsetParent !== null || node === document.activeElement;
    });
  }

  function trapFocus(dialog, event) {
    if (event.key !== "Tab") {
      return;
    }
    var focusable = getFocusable(dialog);
    if (focusable.length === 0) {
      return;
    }
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function resetDialogState(dialog) {
    var form = document.getElementById(FORM_ID);
    var success = document.getElementById(SUCCESS_ID);
    if (form) {
      form.hidden = false;
    }
    if (success) {
      success.hidden = true;
    }
    clearFieldErrors(form);
  }

  function openDialog(trigger) {
    var defaultPlatform = trigger.getAttribute("data-bug-report-default-platform") || "android";
    var dialog = createDialog(defaultPlatform);
    lastTrigger = trigger;
    resetDialogState(dialog);
    var form = document.getElementById(FORM_ID);
    if (form) {
      form.reset();
      setSubmitting(form, false);
    }
    setPlatformDefault(dialog, defaultPlatform);

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }

    var summary = document.getElementById("bug-report-summary");
    if (summary) {
      summary.focus();
    }
  }

  function closeDialog() {
    var dialog = getDialog();
    if (!dialog) {
      return;
    }
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  function buildPayload(form) {
    var platform = form.querySelector('input[name="platform"]:checked');
    var payload = {
      summary: form.elements.summary.value.trim(),
      details: form.elements.details.value.trim(),
      platform: platform ? platform.value : "android",
      page_url: location.href,
      website: form.elements.website.value
    };
    var device = form.elements.device.value.trim();
    var appVersion = form.elements.app_version.value.trim();
    var email = form.elements.contact_email.value.trim();
    if (device) {
      payload.device = device;
    }
    if (appVersion) {
      payload.app_version = appVersion;
    }
    if (email) {
      payload.contact_email = email;
    }
    return payload;
  }

  function setSubmitting(form, submitting) {
    var btn = document.getElementById("bug-report-submit");
    if (btn) {
      btn.disabled = submitting;
      btn.textContent = submitting ? "Sending…" : "Send report";
    }
    form.querySelectorAll("input, textarea, button").forEach(function (el) {
      if (el.id === "bug-report-submit") {
        return;
      }
      if (el.type === "hidden" || el.name === "website") {
        return;
      }
      el.disabled = submitting;
    });
  }

  function showSuccess() {
    var form = document.getElementById(FORM_ID);
    var success = document.getElementById(SUCCESS_ID);
    var banner = document.getElementById(ERROR_ID);
    if (banner) {
      banner.hidden = true;
    }
    if (form) {
      form.hidden = true;
    }
    if (success) {
      success.hidden = false;
      var closeBtn = success.querySelector("[data-bug-report-close]");
      if (closeBtn) {
        closeBtn.focus();
      }
    }
  }

  function showFailure(message) {
    var banner = document.getElementById(ERROR_ID);
    if (banner) {
      banner.textContent =
        message ||
        "Your report couldn't be sent. Please try again, or email francis@assistuni.org.";
      banner.hidden = false;
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    var form = event.target;
    if (!validateForm(form)) {
      var firstInvalid = form.querySelector(".bug-report-field__error:not(:empty)");
      if (firstInvalid) {
        var field = firstInvalid.closest(".bug-report-field, .bug-report-fieldset");
        var input = field && field.querySelector("input, textarea");
        if (input) {
          input.focus();
        }
      }
      return;
    }

    var honeypot = form.elements.website.value;
    if (honeypot) {
      showSuccess();
      return;
    }

    setSubmitting(form, true);
    var payload = buildPayload(form);

    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().then(function (data) {
          return { ok: res.ok && data && data.ok === true, status: res.status };
        }).catch(function () {
          return { ok: false, status: res.status };
        });
      })
      .then(function (result) {
        setSubmitting(form, false);
        if (result.ok) {
          showSuccess();
        } else {
          showFailure();
        }
      })
      .catch(function () {
        setSubmitting(form, false);
        showFailure();
      });
  }

  function init() {
    document.querySelectorAll("[data-bug-report-open]").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        openDialog(trigger);
      });
    });

    document.body.addEventListener("click", function (event) {
      var closeEl = event.target.closest("[data-bug-report-close]");
      var dialog = getDialog();
      if (closeEl && dialog && dialog.open) {
        event.preventDefault();
        closeDialog();
        return;
      }
      if (dialog && dialog.open && event.target === dialog) {
        closeDialog();
      }
    });

    document.body.addEventListener("submit", function (event) {
      if (event.target && event.target.id === FORM_ID) {
        onSubmit(event);
      }
    });

    document.body.addEventListener("keydown", function (event) {
      var dialog = getDialog();
      if (!dialog || !dialog.open) {
        return;
      }
      trapFocus(dialog, event);
    });

    document.body.addEventListener("close", function (event) {
      if (event.target && event.target.id === DIALOG_ID) {
        if (lastTrigger && typeof lastTrigger.focus === "function") {
          lastTrigger.focus();
        }
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();