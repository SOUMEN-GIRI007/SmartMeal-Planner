window.SmartMeal = {
  currentUser: null,

  escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  },

  formatQty(qty, unit) {
    if (unit === "g" && qty >= 1000) return (qty / 1000).toFixed(2).replace(/\.00$/, "") + " kg";
    if (unit === "ml" && qty >= 1000) return (qty / 1000).toFixed(2).replace(/\.00$/, "") + " L";
    return `${Math.round(qty)} ${unit}`;
  },

  getMealImage(mealType) {
    if (mealType === "BREAKFAST") return "/images/breakfast.jpg";
    if (mealType === "LUNCH") return "/images/hero-thali.jpg";
    if (mealType === "DINNER") return "/images/lunch-dinner.jpg";
    return "/images/grocery.jpg";
  },

  showToast(msg) {
    let toast = document.getElementById("toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "toast";
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("show"), 2800);
  },

  saveActivePlan(request, response) {
    sessionStorage.setItem("activeMealRequest", JSON.stringify(request));
    sessionStorage.setItem("activeMealResponse", JSON.stringify(response));
  },

  getActivePlan() {
    try {
      const req = JSON.parse(sessionStorage.getItem("activeMealRequest") || "null");
      const res = JSON.parse(sessionStorage.getItem("activeMealResponse") || "null");
      return req && res ? { request: req, response: res } : null;
    } catch {
      return null;
    }
  },

  async initNavbar(activePage) {
    const navHost = document.getElementById("navbarHost");
    if (!navHost) return;

    navHost.innerHTML = `
      <header class="navbar no-print">
        <div class="nav-inner">
          <a href="/index.html" class="brand">
            <div class="brand-logo">M</div>
            <span class="brand-title">Smart<span>Meal</span></span>
          </a>
          <nav class="nav-links">
            <a href="/index.html" class="nav-link ${activePage === "home" ? "active" : ""}">Home</a>
            <a href="/planner.html" class="nav-link ${activePage === "planner" ? "active" : ""}">Plan Meals</a>
            <a href="/meal-plan.html" class="nav-link ${activePage === "meal-plan" ? "active" : ""}">Meal Plan</a>
            <a href="/grocery.html" class="nav-link ${activePage === "grocery" ? "active" : ""}">Grocery &amp; Buy</a>
            <a href="/shops.html" class="nav-link ${activePage === "shops" ? "active" : ""}">Retail Shops</a>
            <a href="/history.html" class="nav-link ${activePage === "history" ? "active" : ""}">History</a>
            <a href="/feedback.html" class="nav-link ${activePage === "feedback" ? "active" : ""}">Ask Admin</a>
            <a href="/messages.html" class="nav-link ${activePage === "messages" ? "active" : ""}">Messages</a>
            <a id="navAdminLink" href="/admin.html" class="nav-link ${activePage === "admin" ? "active" : ""}" style="display:none;">Admin</a>
          </nav>
          <div class="nav-auth">
            <span id="navUserPill" class="user-pill" style="display:none;"></span>
            <a id="navLoginBtn" href="/login.html" class="btn btn-outline btn-sm">Login</a>
            <a id="navRegBtn" href="/register.html" class="btn btn-primary btn-sm">Register</a>
            <button id="navLogoutBtn" type="button" class="btn btn-danger btn-sm" style="display:none;">Logout</button>
          </div>
        </div>
      </header>
    `;

    // Add sleek footer automatically
    if (!document.querySelector(".footer")) {
      const footer = document.createElement("footer");
      footer.className = "footer no-print";
      footer.innerHTML = "SmartMeal Budget Planner &amp; Grocery Shopping Application · Built with Spring Boot, Spring Security, MySQL &amp; REST API";
      document.body.appendChild(footer);
    }

    try {
      const res = await fetch("/api/auth/me", { credentials: "same-origin" });
      if (res.ok) {
        const user = await res.json();
        this.currentUser = user;
        document.getElementById("navUserPill").textContent = user.name;
        document.getElementById("navUserPill").style.display = "inline-block";
        document.getElementById("navLogoutBtn").style.display = "inline-flex";
        document.getElementById("navLoginBtn").style.display = "none";
        document.getElementById("navRegBtn").style.display = "none";
        if (user.role === "ROLE_ADMIN") {
          const navLinks = document.querySelector(".nav-links");
          if (navLinks) {
            navLinks.innerHTML = `
              <a href="/admin.html" class="nav-link ${activePage === "admin" ? "active" : ""}">Admin Panel</a>
              <a href="/messages.html" class="nav-link ${activePage === "messages" ? "active" : ""}">Admin-to-User Messages</a>
            `;
          }
          const brandLink = document.querySelector(".brand");
          if (brandLink) brandLink.href = "/admin.html";
        }
      }
    } catch {
      this.currentUser = null;
    }

    const logoutBtn = document.getElementById("navLogoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
        this.showToast("Logged out successfully!");
        setTimeout(() => { window.location.href = "/index.html"; }, 500);
      });
    }
  }
};

// ===== Context-Aware Floating SmartMeal AI Assistant =====
window.SmartMeal.askAiPreset = function(promptText) {
  const box = document.getElementById("smartmealAiBox");
  const input = document.getElementById("aiInput");
  const sendBtn = document.getElementById("aiSendBtn");
  if (box && input && sendBtn) {
    box.style.display = "block";
    input.value = promptText;
    sendBtn.click();
  }
};

document.addEventListener("DOMContentLoaded", () => {
  const btn = document.createElement("button");
  btn.className = "no-print";
  btn.textContent = "Ask AI ✨";
  btn.style.cssText =
    "position:fixed;bottom:22px;right:22px;z-index:9999;padding:12px 18px;" +
    "border-radius:999px;border:none;background:#e11d48;color:#fff;font-weight:700;" +
    "cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,0.4);";

  const box = document.createElement("div");
  box.id = "smartmealAiBox";
  box.className = "no-print";
  box.style.cssText =
    "display:none;position:fixed;bottom:76px;right:22px;width:340px;max-width:90vw;" +
    "background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:14px;" +
    "padding:14px;z-index:9999;box-shadow:0 14px 36px rgba(0,0,0,0.55);";

  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <strong>SmartMeal AI Helper</strong>
      <button id="aiCloseBtn" type="button" style="background:none;border:none;color:#94a3b8;font-size:16px;cursor:pointer;">✕</button>
    </div>
    <div id="aiReplyBox" style="max-height:230px;overflow-y:auto;font-size:13px;line-height:1.45;
      background:#1e293b;padding:10px;border-radius:8px;margin-bottom:8px;white-space:pre-wrap;">
      Hi! Budget meal, recipe swap, ba nutrition niye ja iccha jiggesh koro.
    </div>
    <div style="display:flex;gap:6px;">
      <input id="aiInput" type="text" placeholder="Ask about your meal plan..."
        style="flex:1;padding:8px 10px;border-radius:8px;border:1px solid #475569;background:#020617;color:#fff;font-size:13px;" />
      <button id="aiSendBtn" type="button" style="padding:8px 12px;border-radius:8px;border:none;background:#e11d48;color:#fff;font-weight:600;cursor:pointer;">
        Send
      </button>
    </div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(box);

  btn.onclick = () => {
    box.style.display = box.style.display === "none" ? "block" : "none";
  };
  box.querySelector("#aiCloseBtn").onclick = () => {
    box.style.display = "none";
  };

  const buildPlanContext = () => {
    const active = window.SmartMeal.getActivePlan();
    if (!active) return "";
    const r = active.request;
    const s = active.response.summary || {};
    const dishes = (active.response.days || [])
      .slice(0, 3)
      .map(d => `Day ${d.dayNumber}: ` + (d.meals || []).map(m => m.dishName).join(", "))
      .join(" | ");
    return `Budget: ₹${r.budget}, Days: ${r.days}, People: ${r.people}, Diet: ${r.diet}, Allergies: ${(r.allergies || []).join(",") || "None"}, Cheapest Shop: ${s.cheapestShopName || "N/A"}. Sample Meals: ${dishes}`;
  };

  const sendQuestion = async () => {
    const input = box.querySelector("#aiInput");
    const replyBox = box.querySelector("#aiReplyBox");
    const q = input.value.trim();
    if (!q) return;

    replyBox.textContent = "Thinking...";
    input.value = "";
    try {
      const res = await fetch("/api/ai/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, context: buildPlanContext() })
      });
      const data = await res.json();
      replyBox.textContent = res.ok ? data.answer : (data.error || "Something went wrong.");
    } catch {
      replyBox.textContent = "Network error. Please try again.";
    }
  };

  box.querySelector("#aiSendBtn").onclick = sendQuestion;
  box.querySelector("#aiInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendQuestion();
  });
});
