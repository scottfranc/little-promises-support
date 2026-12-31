(function () {
  var params = new URLSearchParams(window.location.search);
  var raw = params.get("code");
  if (!raw) return;

  var code = String(raw).trim();
  if (!code) return;
  if (code.length > 32) {
    code = code.slice(0, 32);
  }

  var wrap = document.getElementById("invite-code-wrap");
  var display = document.getElementById("invite-code");
  if (!wrap || !display) return;

  display.textContent = code;
  wrap.hidden = false;
})();