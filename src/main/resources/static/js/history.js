async function loadHistory() {
  const container = document.getElementById("historyContainer");
  const esc = SmartMeal.escapeHtml;
  try {
    const res = await fetch("/api/meal-plans/history", { credentials: "same-origin" });
    if (res.status === 401 || res.status === 403) {
      container.innerHTML = `<div class="empty-state">Please <a href="/login.html" style="color:#34d399;font-weight:700;">login</a> to view your saved meal plan slots.</div>`;
      return;
    }
    if (!res.ok) throw new Error("Failed");
    const plans = await res.json();

    if (!plans.length) {
      container.innerHTML = `<div class="empty-state">
        No meal plan slots saved yet. Go to <a href="/planner.html" style="color:#34d399;font-weight:700;">Plan Meals</a> and create your ₹3,000, ₹5,000, or ₹10,000 meal plan!
      </div>`;
      return;
    }

    container.innerHTML = `
      <div class="grid-3">
        ${plans.map((p, idx) => `
          <div class="card" style="background:rgba(255,255,255,0.03);border:1px solid var(--border-strong);">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <span class="user-pill">Slot #${plans.length - idx}</span>
              <span class="badge ${p.dietType === "VEG" ? "badge-LUNCH" : "badge-BREAKFAST"}">${esc(p.dietType || "ALL")}</span>
            </div>
            <h3 style="font-size:22px;font-weight:900;color:#34d399;">₹${Math.round(p.budget).toLocaleString("en-IN")} Plan</h3>
            <p style="font-size:13px;color:#cbd5e1;margin-top:4px;">${p.days} days · ${p.peopleCount} family members</p>
            <p style="font-size:12px;color:var(--muted);margin-top:4px;">Est. Meal Cost: <strong>₹${Math.round(p.totalCost).toLocaleString("en-IN")}</strong></p>
            <p style="font-size:12px;color:var(--muted);margin-top:2px;">Excluded: ${esc(p.excludedTags || "None")}</p>
            <div style="display:flex;gap:8px;margin-top:16px;">
              <button type="button" class="btn btn-primary btn-sm btn-open-slot"
                data-budget="${p.budget}" data-days="${p.days}" data-people="${p.peopleCount}"
                data-diet="${esc(p.dietType || "ALL")}" data-allergies="${esc(p.excludedTags || "")}" style="flex:1;">
                Open Plan →
              </button>
              <button type="button" class="btn btn-danger btn-sm btn-del-slot" data-id="${p.id}">Delete</button>
            </div>
          </div>
        `).join("")}
      </div>
    `;

    // Open any saved slot (₹3k, ₹5k, ₹10k) straight into meal-plan.html
    container.querySelectorAll(".btn-open-slot").forEach(btn => {
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        btn.textContent = "Opening...";
        const allergies = btn.dataset.allergies && btn.dataset.allergies !== "None"
          ? btn.dataset.allergies.split(",").map(s => s.trim()).filter(Boolean)
          : [];
        const payload = {
          budget: Number(btn.dataset.budget),
          days: Number(btn.dataset.days),
          people: Number(btn.dataset.people),
          diet: btn.dataset.diet,
          includeSnacks: false,
          allergies,
          dislikes: []
        };
        const genRes = await fetch("/api/meal-plans/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (genRes.ok) {
          const data = await genRes.json();
          SmartMeal.saveActivePlan(payload, data);
          window.location.href = "/meal-plan.html";
        } else {
          SmartMeal.showToast("Could not open plan.");
          btn.disabled = false;
          btn.textContent = "Open Plan →";
        }
      });
    });

    // Delete slot
    container.querySelectorAll(".btn-del-slot").forEach(btn => {
      btn.addEventListener("click", async () => {
        const delRes = await fetch(`/api/meal-plans/${btn.dataset.id}`, { method: "DELETE", credentials: "same-origin" });
        if (delRes.ok) {
          SmartMeal.showToast("Plan slot deleted!");
          loadHistory();
        }
      });
    });
  } catch {
    container.innerHTML = `<div class="empty-state" style="color:var(--danger);">Could not load meal plan slots.</div>`;
  }
}
loadHistory();
