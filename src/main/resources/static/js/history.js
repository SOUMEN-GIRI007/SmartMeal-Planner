async function loadHistory() {
  const container = document.getElementById("historyContainer");
  const esc = SmartMeal.escapeHtml;
  try {
    const res = await fetch("/api/meal-plans/history", { credentials: "same-origin" });
    if (res.status === 401 || res.status === 403) {
      container.innerHTML = `<div class="empty-state">Please <a href="/login.html" style="color:#34d399;font-weight:700;">login</a> to view your meal plan history.</div>`;
      return;
    }
    if (!res.ok) throw new Error("Failed");
    const plans = await res.json();
    if (!plans.length) {
      container.innerHTML = `<div class="empty-state">No meal plan history yet. Go to <a href="/planner.html" style="color:#34d399;font-weight:700;">Plan Meals</a> to generate one!</div>`;
      return;
    }

    container.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Budget</th>
              <th>Duration &amp; People</th>
              <th>Diet</th>
              <th>Est. Cost</th>
              <th>Excluded Allergies</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${plans.map(p => `
              <tr>
                <td>#${p.id}</td>
                <td style="font-weight:800;">₹${Math.round(p.budget)}</td>
                <td>${p.days} days · ${p.peopleCount} people</td>
                <td><span class="badge ${p.dietType === "VEG" ? "badge-LUNCH" : "badge-BREAKFAST"}">${esc(p.dietType || "ALL")}</span></td>
                <td style="color:#34d399;font-weight:800;">₹${Math.round(p.totalCost)}</td>
                <td>${esc(p.excludedTags || "None")}</td>
                <td><button type="button" class="btn btn-danger btn-sm btn-del" data-id="${p.id}">Delete</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    container.querySelectorAll(".btn-del").forEach(btn => {
      btn.addEventListener("click", async () => {
        const delRes = await fetch(`/api/meal-plans/${btn.dataset.id}`, { method: "DELETE", credentials: "same-origin" });
        if (delRes.ok) {
          SmartMeal.showToast("History deleted!");
          loadHistory();
        }
      });
    });
  } catch {
    container.innerHTML = `<div class="empty-state" style="color:var(--danger);">Could not load meal history.</div>`;
  }
}
loadHistory();
