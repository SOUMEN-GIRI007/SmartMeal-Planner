let allUsers = [];
let allMeals = [];
let userDietFilter = "ALL";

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

    const [usersRes, mealsRes, fbRes] = await Promise.all([
      fetch("/api/admin/customers", { credentials: "same-origin" }),
      fetch("/api/admin/dishes", { credentials: "same-origin" }),
      fetch("/api/admin/feedback", { credentials: "same-origin" })
    ]);

    allUsers = usersRes.ok ? await usersRes.json() : [];
    allMeals = mealsRes.ok ? await mealsRes.json() : [];
    const feedbacks = fbRes.ok ? await fbRes.json() : [];

    document.getElementById("cntUsers").textContent = allUsers.length;
    document.getElementById("cntMeals").textContent = allMeals.length;
    document.getElementById("cntFeedback").textContent = feedbacks.length;

    renderUsersTable();
    renderMealsTable();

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
    `).join("") : '<div class="card empty-state" style="grid-column:1/-1;">No user messages yet.</div>';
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

function renderUsersTable() {
  const esc = SmartMeal.escapeHtml;
  const rows = allUsers.filter(u => {
    if (userDietFilter === "ALL") return true;
    if (userDietFilter === "NON_VEG") return u.latestDiet === "NON_VEG" || u.latestDiet === "ALL";
    return u.latestDiet === userDietFilter;
  });

  document.getElementById("tblUsers").innerHTML = rows.length ? rows.map(u => `
    <tr>
      <td>#${u.id}</td>
      <td><strong>${esc(u.name)}</strong><div style="font-size:11px;color:var(--muted);">${esc(u.email)}</div></td>
      <td><span class="badge ${u.latestDiet === "VEG" ? "badge-LUNCH" : "badge-BREAKFAST"}">${esc(u.latestDiet === "NONE" ? "Not Planned" : u.latestDiet)}</span></td>
      <td style="font-weight:800;color:#34d399;">${u.latestBudget ? "₹" + Math.round(u.latestBudget) : "-"}</td>
      <td>${u.latestPeople ? `${u.latestPeople} people · ${u.latestDays}d` : "-"}</td>
      <td><span class="user-pill">${u.changeCount || 0} plans</span></td>
    </tr>
  `).join("") : '<tr><td colspan="6" class="empty-state">No users found for this diet category.</td></tr>';
}

function renderMealsTable() {
  const esc = SmartMeal.escapeHtml;
  document.getElementById("tblMeals").innerHTML = allMeals.map(m => `
    <tr>
      <td style="font-weight:700;">${esc(m.name)}</td>
      <td><span class="badge badge-${esc(m.mealType)}">${esc(m.mealType)}</span></td>
      <td><span class="badge ${m.dietType === "VEG" ? "badge-LUNCH" : "badge-BREAKFAST"}">${esc(m.dietType)}</span></td>
      <td style="font-weight:700;color:#34d399;">₹${m.baseCostPerPerson}</td>
      <td>${m.calories || 0} kcal · ${m.proteinGrams || 0}g</td>
      <td style="display:flex;gap:6px;">
        <button type="button" class="btn btn-outline btn-sm btn-edit-meal" data-id="${m.id}">Update</button>
        <button type="button" class="btn btn-danger btn-sm btn-del-meal" data-id="${m.id}">Remove</button>
      </td>
    </tr>
  `).join("");
}

function resetMealForm() {
  document.getElementById("editDishId").value = "";
  document.getElementById("mealForm").reset();
  document.getElementById("mealFormTitle").textContent = "+ Add New Budget Meal";
  document.getElementById("btnMealSubmit").textContent = "+ Save Meal";
  document.getElementById("btnCancelEdit").style.display = "none";
}

document.querySelectorAll(".admin-nav-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".admin-nav-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll(".admin-section").forEach(s => { s.style.display = "none"; });
    document.getElementById(`sec-${btn.dataset.section}`).style.display = "block";
  });
});

document.querySelectorAll(".user-diet-filter").forEach(btn => {
  btn.addEventListener("click", () => {
    userDietFilter = btn.dataset.diet;
    document.querySelectorAll(".user-diet-filter").forEach(b => { b.classList.remove("btn-primary"); b.classList.add("btn-outline"); });
    btn.classList.remove("btn-outline");
    btn.classList.add("btn-primary");
    renderUsersTable();
  });
});

document.getElementById("tblMeals").addEventListener("click", async e => {
  const editBtn = e.target.closest(".btn-edit-meal");
  if (editBtn) {
    const dish = allMeals.find(m => String(m.id) === editBtn.dataset.id);
    if (!dish) return;
    document.getElementById("editDishId").value = dish.id;
    document.getElementById("dishName").value = dish.name;
    document.getElementById("dishMealType").value = dish.mealType;
    document.getElementById("dishDietType").value = dish.dietType;
    document.getElementById("dishCost").value = dish.baseCostPerPerson;
    document.getElementById("dishCal").value = dish.calories || 0;
    document.getElementById("dishProt").value = dish.proteinGrams || 0;
    document.getElementById("mealFormTitle").textContent = `Update Meal #${dish.id}`;
    document.getElementById("btnMealSubmit").textContent = "Update Meal";
    document.getElementById("btnCancelEdit").style.display = "inline-flex";
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const delBtn = e.target.closest(".btn-del-meal");
  if (delBtn) {
    const res = await fetch(`/api/admin/dishes/${delBtn.dataset.id}`, { method: "DELETE", credentials: "same-origin" });
    if (res.ok) { SmartMeal.showToast("Meal removed!"); loadAdminPanel(); }
  }
});

document.getElementById("btnCancelEdit").addEventListener("click", resetMealForm);

document.getElementById("mealForm").addEventListener("submit", async e => {
  e.preventDefault();
  const editId = document.getElementById("editDishId").value;
  const payload = {
    name: document.getElementById("dishName").value.trim(),
    mealType: document.getElementById("dishMealType").value,
    dietType: document.getElementById("dishDietType").value,
    baseCostPerPerson: Number(document.getElementById("dishCost").value),
    calories: Number(document.getElementById("dishCal").value),
    proteinGrams: Number(document.getElementById("dishProt").value)
  };

  const url = editId ? `/api/admin/dishes/${editId}` : "/api/admin/dishes";
  const method = editId ? "PUT" : "POST";

  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(payload)
  });

  if (res.ok) {
    SmartMeal.showToast(editId ? "Meal updated!" : "New meal added!");
    resetMealForm();
    loadAdminPanel();
  }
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

document.getElementById("btnAdminLogout").addEventListener("click", async () => {
  await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
  window.location.href = "/login.html";
});

document.getElementById("btnRefreshAdmin").addEventListener("click", loadAdminPanel);
loadAdminPanel();
