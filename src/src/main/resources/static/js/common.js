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
          document.getElementById("navAdminLink").style.display = "inline-block";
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
