let allHistory = [];
let histDietFilter = "ALL";

async function loadAdminPanel() {
  const esc = SmartMeal.escapeHtml;
  const errBox = document.getElementById("adminAuthError");
  errBox.style.display = "none";

  try {
    const meRes = await fetch("/api/auth/me", { credentials: "same-origin" });
    if (!meRes.ok) {
      showAdminError('Please login with <strong>admin@smartmeal.com / admin123</strong> on the <a href="/login.html" style="color:#34d399;">Login Page</a>.');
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

    const [usersRes, histRes, fbRes, mealsRes] = await Promise.all([
      fetch("/api/admin/customers", { credentials: "same-origin" }),
      fetch("/api/admin/history", { credentials: "same-origin" }),
      fetch("/api/admin/feedback", { credentials: "same-origin" }),
      fetch("/api/admin/dishes", { credentials: "same-origin" })
    ]);

    const users = usersRes.ok ? await usersRes.json() : [];
    allHistory = histRes.ok ? await histRes.json() : [];
    const feedbacks = fbRes.ok ? await fbRes.json() : [];
    const meals = mealsRes.ok ? await mealsRes.json() : [];

    document.getElementById("cntUsers").textContent = users.length;
    document.getElementById("cntHistory").textContent = allHistory.length;
    document.getElementById("cntFeedback").textContent = feedbacks.length;
    document.getElementById("cntMeals").textContent = meals.length;

    document.getElementById("tblUsers").innerHTML = users.map(u => `
      <tr>
        <td>#${u.id}</td>
        <td style="font-weight:700;">${esc(u.name)}</td>
        <td>${esc(u.email)}</td>
        <td><span class="badge ${u.role === "ROLE_ADMIN" ? "badge-BREAKFAST" : "badge-LUNCH"}">${esc(u.role)}</span></td>
        <td><span class="user-pill">${u.changeCount || 0} plans</span></td>
      </tr>
    `).join("") || '<tr><td colspan="5" class="empty-state">No users yet.</td></tr>';

    renderHistoryTable();

    document.getElementById("adminFeedbackList").innerHTML = feedbacks.length ? feedbacks.map(f => `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <span class="badge ${f.status === "REPLIED" ? "badge-LUNCH" : "badge-BREAKFAST"}">${esc(f.category)} · ${esc(f.status)}</span>
          <span style="font-size:11px;color:var(--muted);">${esc(f.userEmail)}</span>
        </div>
        <h3 style="font-size:15px;font-weight:800;">${esc(f.subject)}</h3>
        <p style="font-size:12px;color:var(--muted);margin-bottom:6px;">From: ${esc(f.userName)}</p>
        <p style="font-size:13px;color:#e2e8f0;margin-bottom:12px;">${esc(f.message)}</p>
        <div style="display:flex;gap:8px;">
          <input type="text" class="form-control reply-box" data-id="${f.id}" value="${esc(f.adminReply || "")}" placeholder="Reply to user..." />
          <button type="button" class="btn btn-primary btn-sm btn-reply-send" data-id="${f.id}">Reply</button>
        </div>
      </div>
    `).join("") : '<div class="card empty-state" style="grid-column:1/-1;">No user questions or feedback yet.</div>';

    document.getElementById("tblMeals").innerHTML = meals.map(m => `
      <tr>
        <td style="font-weight:700;">${esc(m.name)}</td>
        <td><span class="badge badge-${esc(m.mealType)}">${esc(m.mealType)}</span></td>
        <td><span class="badge ${m.dietType === "VEG" ? "badge-LUNCH" : "badge-BREAKFAST"}">${esc(m.dietType)}</span></td>
        <td style="font-weight:700;color:#34d399;">₹${m.baseCostPerPerson}</td>
        <td>${m.calories || 0} kcal · ${m.proteinGrams || 0}g</td>
        <td><button type="button" class="btn btn-danger btn-sm btn-del-meal" data-id="${m.id}">Delete</button></td>
      </tr>
    `).join("");
  } catch {
    SmartMeal.showToast("Failed to load admin data.");
  }
}

function showAdminError(html) {
  document.querySelectorAll(".admin-section").forEach(s => { s.style.display = "none"; });
  const errBox = document.getElementById("adminAuthError");
  errBox.innerHTML = html;
  errBox.style.display = "block";
}

function renderHistoryTable() {
  const esc = SmartMeal.escapeHtml;
  const rows = allHistory.filter(h => {
    if (histDietFilter === "ALL") return true;
    if (histDietFilter === "NON_VEG") return h.dietType === "NON_VEG" || h.dietType === "ALL";
    return h.dietType === histDietFilter;
  });

  document.getElementById("tblHistory").innerHTML = rows.length ? rows.map(h => `
    <tr>
      <td><strong>${esc(h.userName)}</strong><div style="font-size:11px;color:var(--muted);">${esc(h.userEmail)}</div></td>
      <td style="font-weight:800;">₹${Math.round(h.budget)}</td>
      <td>${h.peopleCount} people · ${h.days}d</td>
      <td><span class="badge ${h.dietType === "VEG" ? "badge-LUNCH" : "badge-BREAKFAST"}">${esc(h.dietType)}</span></td>
      <td style="color:#34d399;font-weight:700;">₹${Math.round(h.estimatedCost)}</td>
      <td style="font-size:12px;">${esc(h.allergies || "None")}</td>
    </tr>
  `).join("") : '<tr><td colspan="6" class="empty-state">No meal history in this diet category.</td></tr>';
}

document.querySelectorAll(".admin-nav-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".admin-nav-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll(".admin-section").forEach(s => { s.style.display = "none"; });
    document.getElementById(`sec-${btn.dataset.section}`).style.display = "block";
  });
});

document.querySelectorAll(".hist-filter").forEach(btn => {
  btn.addEventListener("click", () => {
    histDietFilter = btn.dataset.diet;
    document.querySelectorAll(".hist-filter").forEach(b => { b.classList.remove("btn-primary"); b.classList.add("btn-outline"); });
    btn.classList.remove("btn-outline");
    btn.classList.add("btn-primary");
    renderHistoryTable();
  });
});

document.getElementById("adminFeedbackList").addEventListener("click", async e => {
  const btn = e.target.closest(".btn-reply-send");
  if (!btn) return;
  const id = btn.dataset.id;
  const input = document.querySelector(`.reply-box[data-id="${id}"]`);
  const reply = input ? input.value.trim() : "";
  if (!reply) return SmartMeal.showToast("Type a reply first.");

  const res = await fetch(`/api/admin/feedback/${id}/reply`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ reply })
  });
  if (res.ok) { SmartMeal.showToast("Reply sent to user!"); loadAdminPanel(); }
});

document.getElementById("tblMeals").addEventListener("click", async e => {
  const btn = e.target.closest(".btn-del-meal");
  if (!btn) return;
  const res = await fetch(`/api/admin/dishes/${btn.dataset.id}`, { method: "DELETE", credentials: "same-origin" });
  if (res.ok) { SmartMeal.showToast("Meal deleted!"); loadAdminPanel(); }
});

document.getElementById("addDishForm").addEventListener("submit", async e => {
  e.preventDefault();
  const res = await fetch("/api/admin/dishes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({
      name: document.getElementById("dishName").value.trim(),
      mealType: document.getElementById("dishMealType").value,
      dietType: document.getElementById("dishDietType").value,
      baseCostPerPerson: Number(document.getElementById("dishCost").value),
      calories: Number(document.getElementById("dishCal").value),
      proteinGrams: Number(document.getElementById("dishProt").value)
    })
  });
  if (res.ok) { SmartMeal.showToast("Meal added!"); e.target.reset(); loadAdminPanel(); }
});

document.getElementById("btnAdminLogout").addEventListener("click", async () => {
  await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
  window.location.href = "/login.html";
});

document.getElementById("btnRefreshAdmin").addEventListener("click", loadAdminPanel);
loadAdminPanel();
