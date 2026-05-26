(function () {
  const ICONS = {
    default: { glyph: "fa-circle-check", color: "#a8d5a2" },
    success: { glyph: "fa-circle-check", color: "#a8d5a2" },
    error: { glyph: "fa-circle-xmark", color: "#e88a84" },
    warning: { glyph: "fa-triangle-exclamation", color: "#f5c77e" },
    info: { glyph: "fa-circle-info", color: "#90caf9" },
    cart: { glyph: "fa-bag-shopping", color: "#a8d5a2" },
    stock: { glyph: "fa-ban", color: "#e88a84" },
  };

  let _timer = null;
  let _current = null;

  function injectStyles() {
    if (document.getElementById("fleur-toast-styles")) return;
    const s = document.createElement("style");
    s.id = "fleur-toast-styles";
    s.textContent = `
      #fleur-toast-wrap {
        position: fixed;
        top: 28px;
        left: 50%;
        transform: translateX(-50%) translateY(-20px);
        z-index: 999999;
        opacity: 0;
        transition: opacity 0.28s ease, transform 0.28s cubic-bezier(.22,.68,0,1.2);
        pointer-events: none;
      }
      #fleur-toast-wrap.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
        pointer-events: auto;
      }
      #fleur-toast-wrap.hide {
        opacity: 0;
        transform: translateX(-50%) translateY(-14px);
        pointer-events: none;
      }
      #fleur-toast-box {
        background: #1a1a1a;
        color: #f5f3ef;
        padding: 13px 20px;
        border-radius: 50px;
        font-family: 'Jost', sans-serif;
        font-size: 13px;
        font-weight: 300;
        letter-spacing: 0.35px;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.32), 0 2px 8px rgba(0,0,0,0.18);
        white-space: nowrap;
        max-width: 92vw;
        white-space: normal;
        text-align: center;
        justify-content: center;
      }
      #fleur-toast-box .ft-icon {
        flex-shrink: 0;
        font-size: 14px;
      }
      #fleur-toast-box .ft-msg {
        line-height: 1.45;
      }
      #fleur-toast-box .ft-action {
        background: rgba(255,255,255,0.12);
        border: none;
        color: #f5f3ef;
        font-family: 'Jost', sans-serif;
        font-size: 11px;
        letter-spacing: 0.8px;
        text-transform: uppercase;
        padding: 5px 12px;
        border-radius: 50px;
        cursor: pointer;
        margin-left: 4px;
        flex-shrink: 0;
        transition: background 0.2s;
      }
      #fleur-toast-box .ft-action:hover {
        background: rgba(255,255,255,0.22);
      }
    `;
    document.head.appendChild(s);
  }

  function getWrap() {
    let w = document.getElementById("fleur-toast-wrap");
    if (!w) {
      w = document.createElement("div");
      w.id = "fleur-toast-wrap";
      w.innerHTML = `<div id="fleur-toast-box"></div>`;
      document.body.appendChild(w);
    }
    return w;
  }

  window.fleurToast = function (html, type, duration, actions) {
    injectStyles();
    const wrap = getWrap();
    const box = wrap.querySelector("#fleur-toast-box");
    type = type || "default";
    duration = duration || (type === "error" ? 4000 : 3000);
    actions = actions || [];

    const ic = ICONS[type] || ICONS.default;

    let actionsHtml = "";
    actions.forEach(function (a, i) {
      actionsHtml += `<button class="ft-action" data-idx="${i}">${a.label}</button>`;
    });

    box.innerHTML = `
      <i class="fa-solid ${ic.glyph} ft-icon" style="color:${ic.color};"></i>
      <span class="ft-msg">${html}</span>
      ${actionsHtml}
    `;

    // Attach action callbacks
    actions.forEach(function (a, i) {
      const btn = box.querySelector(`.ft-action[data-idx="${i}"]`);
      if (btn)
        btn.addEventListener("click", function () {
          hideToast(wrap);
          if (typeof a.fn === "function") a.fn();
        });
    });

    // Clear existing timer
    if (_timer) {
      clearTimeout(_timer);
      _timer = null;
    }

    // Animate in
    wrap.classList.remove("hide");
    // Force reflow
    void wrap.offsetHeight;
    wrap.classList.add("show");

    _timer = setTimeout(function () {
      hideToast(wrap);
    }, duration);
  };

  function hideToast(wrap) {
    wrap = wrap || document.getElementById("fleur-toast-wrap");
    if (!wrap) return;
    wrap.classList.remove("show");
    wrap.classList.add("hide");
  }

  // Replace native alert on all pages with fleurToast
  window._nativeAlert = window.alert;
  window.alert = function (msg) {
    // Detect type from message content
    const lower = (msg || "").toLowerCase();
    let type = "default";
    if (
      lower.includes("error") ||
      lower.includes("failed") ||
      lower.includes("invalid") ||
      lower.includes("wrong") ||
      lower.includes("incorrect")
    )
      type = "error";
    else if (
      lower.includes("success") ||
      lower.includes("created") ||
      lower.includes("updated") ||
      lower.includes("sent") ||
      lower.includes("saved") ||
      lower.includes("password")
    )
      type = "success";
    else if (
      lower.includes("please") ||
      lower.includes("required") ||
      lower.includes("missing") ||
      lower.includes("enter") ||
      lower.includes("fill") ||
      lower.includes("select") ||
      lower.includes("write")
    )
      type = "warning";
    fleurToast(msg, type);
  };
})();
