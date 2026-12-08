let allUsers = [];
let allHistory = [];
let userDietFilter = "ALL";
let histDietFilter = "ALL";

function showAdminError(html) {
  const errBox = document.getElementById("adminAuthError");
  errBox.innerHTML = html;
  errBox.style.display = "block";
}

function renderUsersTable() {
  const esc = SmartMeal.escapeHtml;
  const filtered = userDietFilter === "ALL"
    ? allUsers
    : allUsers.filter(u => (u.dietCategory || "").toUpperCase() === userDietFilter);

  document.getElementById("tblUsers").innerHTML = filtered.length ? filtered.map(u => `
    <tr>
      <td>#${u.id}</td>
      <td style="font-weight:700;">${esc(u.name)}</td>
      <td>${esc(u.email)}</td>
      <td><span class="badge ${u.role === "ROLE_ADMIN" ? "badge-BREAKFAST" : "badge-LUNCH"}">${esc(u.role)}</span></td>
      <td><span class="user-pill">${esc(u.dietCategory || "NOT SET")}</span></td>
      <td><span class="user-pill">${u.changeCount || 0} plans</span></td>
      <td>
        ${u.role === "ROLE_ADMIN"
          ? '<span style="color:#64748b;font-size:12px;">Protected</span>'
          : `<button type="button" class="btn btn-danger btn-sm btn-del-user" data-id="${u.id}">Delete</button>`}
      </td>
    </tr>
  `).join("") : '<tr><td colspan="7" class="empty-state">No users in this category.</td></tr>';
}

function renderHistoryTable() {
  const esc = SmartMeal.escapeHtml;
  const filtered = histDietFilter === "ALL"
    ? allHistory
    : allHistory.filter(h => (h.dietType || "").toUpperCase() === histDietFilter);

  document.getElementById("tblHistory").innerHTML = filtered.length ? filtered.map(h => `
    <tr>
      <td style="font-weight:700;">${esc(h.userName)}</td>
      <td>${esc(h.userEmail)}</td>
      <td><span class="badge ${h.dietType === "VEG" ? "badge-LUNCH" : "badge-BREAKFAST"}">${esc(h.dietType)}</span></td>
      <td>₹${Math.round(h.budget || 0)} / <strong style="color:#34d399;">₹${Math.round(h.estimatedCost || 0)}</strong></td>
      <td>${h.days}d × ${h.peopleCount}p</td>
      <td style="font-size:12px;color:#cbd5e1;">${esc(h.allergies || "None")}</td>
      <td><button type="button" class="btn btn-danger btn-sm btn-del-hist" data-id="${h.id}">Delete</button></td>
    </tr>
  `).join("") : '<tr><td colspan="7" class="empty-state">No history records found.</td></tr>';
}

async function loadAdminPanel() {
  const esc = SmartMeal.escapeHtml;
  const errBox = document.getElementById("adminAuthError");
  errBox.style.display = "none";

  try {
    const meRes = await fetch("/api/auth/me", { credentials: "same-origin" });
    if (!meRes.ok) {
      showAdminError('Please login as Admin on the <a href="/login.html" style="color:#34d399;">Login Page</a>.');
      return;
    }
    const me = await meRes.json();
    if (me.role !== "ROLE_ADMIN") {
      showAdminError("Access denied: ROLE_ADMIN required.");
      return;
    }

    document.getElementById("adminTopName").textContent = me.name;
    document.getElementById("adminDisplayName").textContent = me.name;
    document.getElementById("adminDisplayEmail").textContent = me.email;

    const [usersRes, histRes, fbRes, msgRes, mealsRes] = await Promise.all([
      fetch("/api/admin/customers", { credentials: "same-origin" }),
      fetch("/api/admin/history", { credentials: "same-origin" }),
      fetch("/api/admin/feedback", { credentials: "same-origin" }),
      fetch("/api/admin/user-messages", { credentials: "same-origin" }),
      fetch("/api/admin/dishes", { credentials: "same-origin" })
    ]);

    allUsers = usersRes.ok ? await usersRes.json() : [];
    allHistory = histRes.ok ? await histRes.json() : [];
    const feedbacks = fbRes.ok ? await fbRes.json() : [];
    const messages = msgRes.ok ? await msgRes.json() : [];
    const meals = mealsRes.ok ? await mealsRes.json() : [];

    ["Users", "History", "Feedback", "Messages", "Meals"].forEach((k, idx) => {
      const val = [allUsers.length, allHistory.length, feedbacks.length, messages.length, meals.length][idx];
      const cnt = document.getElementById("cnt" + k);
      const kpi = document.getElementById("kpi" + k);
      if (cnt) cnt.textContent = val;
      if (kpi) kpi.textContent = val;
    });

    renderUsersTable();
    renderHistoryTable();

    document.getElementById("adminFeedbackList").innerHTML = feedbacks.length ? feedbacks.map(f => `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <span class="badge ${f.status === "REPLIED" ? "badge-LUNCH" : "badge-BREAKFAST"}">${esc(f.category)} · ${esc(f.status)}</span>
          <button type="button" class="btn btn-danger btn-sm btn-del-fb" data-id="${f.id}">Delete</button>
        </div>
        <h3 style="font-size:15px;font-weight:800;">${esc(f.subject)}</h3>
        <p style="font-size:12px;color:var(--muted);margin-bottom:6px;">From: ${esc(f.userName)} (${esc(f.userEmail)})</p>
        <p style="font-size:13px;color:#e2e8f0;margin-bottom:12px;">${esc(f.message)}</p>
        <div style="display:flex;gap:8px;">
          <input type="text" class="form-control reply-box" data-id="${f.id}" value="${esc(f.adminReply || "")}" placeholder="Type Admin reply..." />
          <button type="button" class="btn btn-primary btn-sm btn-reply-send" data-id="${f.id}">Reply</button>
        </div>
      </div>
    `).join("") : '<div class="card empty-state" style="grid-column:1/-1;">No user questions or feedback yet.</div>';

    document.getElementById("tblMessages").innerHTML = messages.length ? messages.map(m => `
      <tr>
        <td><strong>${esc(m.senderName)}</strong><div style="font-size:11px;color:#94a3b8;">${esc(m.senderEmail)}</div></td>
        <td><strong>${esc(m.receiverName)}</strong><div style="font-size:11px;color:#94a3b8;">${esc(m.receiverEmail)}</div></td>
        <td style="max-width:340px;">${esc(m.content)}</td>
        <td style="font-size:11px;color:#94a3b8;">${m.createdAt ? new Date(m.createdAt).toLocaleString() : "-"}</td>
        <td><button type="button" class="btn btn-danger btn-sm btn-del-msg" data-id="${m.id}">Delete</button></td>
      </tr>
    `).join("") : '<tr><td colspan="5" class="empty-state">No user-to-user messages yet.</td></tr>';

    document.getElementById("tblMeals").innerHTML = meals.length ? meals.map(m => `
      <tr>
        <td style="font-weight:700;">${esc(m.name)}</td>
        <td><span class="badge badge-${esc(m.mealType)}">${esc(m.mealType)}</span></td>
        <td><span class="badge ${m.dietType === "VEG" ? "badge-LUNCH" : "badge-BREAKFAST"}">${esc(m.dietType)}</span></td>
        <td style="font-weight:700;color:#34d399;">₹${m.baseCostPerPerson}</td>
        <td>${m.calories || 0} kcal · ${m.proteinGrams || 0}g</td>
        <td><button type="button" class="btn btn-danger btn-sm btn-del-meal" data-id="${m.id}">Delete</button></td>
      </tr>
    `).join("") : '<tr><td colspan="6" class="empty-state">No dishes found.</td></tr>';
  } catch (err) {
    console.error(err);
    SmartMeal.showToast("Failed to load admin data.");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // Tab switching
  document.querySelectorAll(".admin-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".admin-tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".admin-section").forEach(s => s.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
    });
  });

  // Diet filter pills for Users
  document.querySelectorAll("#userDietFilters .diet-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#userDietFilters .diet-pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      userDietFilter = btn.dataset.diet;
      renderUsersTable();
    });
  });

  // Diet filter pills for History
  document.querySelectorAll("#histDietFilters .diet-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#histDietFilters .diet-pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      histDietFilter = btn.dataset.diet;
      renderHistoryTable();
    });
  });

  // Refresh & Logout
  document.getElementById("adminRefreshBtn").addEventListener("click", loadAdminPanel);
  document.getElementById("adminLogoutBtn").addEventListener("click", async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
    window.location.href = "/login.html";
  });

  // Add Meal
  document.getElementById("addMealForm").addEventListener("submit", async e => {
    e.preventDefault();
    const payload = {
      name: document.getElementById("mealName").value.trim(),
      mealType: document.getElementById("mealType").value,
      dietType: document.getElementById("mealDiet").value,
      baseCostPerPerson: Number(document.getElementById("mealCost").value),
      calories: Number(document.getElementById("mealCal").value),
      proteinGrams: Number(document.getElementById("mealProt").value)
    };
    const res = await fetch("/api/admin/dishes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      SmartMeal.showToast("New dish added!");
      e.target.reset();
      loadAdminPanel();
    } else {
      SmartMeal.showToast("Failed to add dish.");
    }
  });

  // Global delegated click handlers for Delete & Reply
  document.addEventListener("click", async e => {
    const delUser = e.target.closest(".btn-del-user");
    if (delUser) {
      if (!confirm("Delete this user?")) return;
      const res = await fetch(`/api/admin/customers/${delUser.dataset.id}`, { method: "DELETE", credentials: "same-origin" });
      SmartMeal.showToast(res.ok ? "User deleted" : "Could not delete user");
      loadAdminPanel();
      return;
    }

    const delHist = e.target.closest(".btn-del-hist");
    if (delHist) {
      const res = await fetch(`/api/admin/history/${delHist.dataset.id}`, { method: "DELETE", credentials: "same-origin" });
      SmartMeal.showToast(res.ok ? "History deleted" : "Delete failed");
      loadAdminPanel();
      return;
    }

    const delFb = e.target.closest(".btn-del-fb");
    if (delFb) {
      const res = await fetch(`/api/admin/feedback/${delFb.dataset.id}`, { method: "DELETE", credentials: "same-origin" });
      SmartMeal.showToast(res.ok ? "Query deleted" : "Delete failed");
      loadAdminPanel();
      return;
    }

    const replyBtn = e.target.closest(".btn-reply-send");
    if (replyBtn) {
      const id = replyBtn.dataset.id;
      const input = document.querySelector(`.reply-box[data-id="${id}"]`);
      const reply = input ? input.value.trim() : "";
      if (!reply) return;
      const res = await fetch(`/api/admin/feedback/${id}/reply`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ reply })
      });
      SmartMeal.showToast(res.ok ? "Reply sent to user!" : "Reply failed");
      loadAdminPanel();
      return;
    }

    const delMsg = e.target.closest(".btn-del-msg");
    if (delMsg) {
      const res = await fetch(`/api/admin/user-messages/${delMsg.dataset.id}`, { method: "DELETE", credentials: "same-origin" });
      SmartMeal.showToast(res.ok ? "Message deleted" : "Delete failed");
      loadAdminPanel();
      return;
    }

    const delMeal = e.target.closest(".btn-del-meal");
    if (delMeal) {
      const res = await fetch(`/api/admin/dishes/${delMeal.dataset.id}`, { method: "DELETE", credentials: "same-origin" });
      SmartMeal.showToast(res.ok ? "Dish deleted" : "Delete failed");
      loadAdminPanel();
    }
  });

  loadAdminPanel();
});
