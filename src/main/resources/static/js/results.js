function requireActivePlan(containerId) {
  const active = SmartMeal.getActivePlan();
  if (!active) {
    const el = document.getElementById(containerId);
    if (el) {
      el.innerHTML = `<div class="card empty-state" style="grid-column:1/-1;">
        No meal plan generated yet. <a href="/planner.html" style="color:#34d399;font-weight:700;">Create a Meal Plan first →</a>
      </div>`;
    }
    return null;
  }
  return active;
}

function initMealPlanPage() {
  const active = requireActivePlan("mealPlanGrid");
  if (!active) return;
  const { request, response } = active;
  const { summary, days } = response;
  const esc = SmartMeal.escapeHtml;

  const allergyText = request.allergies.length ? `Excluding: ${request.allergies.join(", ")}` : "No allergies excluded";
  document.getElementById("planSubtitle").textContent =
    `${request.days}-day plan for ${request.people} people (${request.diet}) · ${allergyText}`;

  const diff = summary.targetBudget - summary.estimatedMealCost;
  document.getElementById("kpiStrip").innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Target Budget</div>
      <div class="kpi-value">₹${Number(summary.targetBudget).toLocaleString("en-IN")}</div>
      <div class="kpi-sub">${request.days} days · ${request.people} people</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Estimated Meal Cost</div>
      <div class="kpi-value accent">₹${Number(summary.estimatedMealCost).toLocaleString("en-IN")}</div>
      <div class="kpi-sub ${diff >= 0 ? "good" : "warn"}">${diff >= 0 ? `Saves ₹${Math.round(diff)} under budget` : `₹${Math.round(Math.abs(diff))} over budget`}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Cheapest Retail Shop</div>
      <div class="kpi-value" style="font-size:19px;">${esc(summary.cheapestShopName)}</div>
      <div class="kpi-sub">₹${Math.round(summary.groceryCheapestTotal)} (Save ₹${Math.round(summary.potentialShopSavings)})</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Avg. Daily Nutrition</div>
      <div class="kpi-value">${summary.avgDailyCalories} kcal</div>
      <div class="kpi-sub">${summary.avgDailyProtein}g protein / person</div>
    </div>
  `;

  document.getElementById("mealPlanGrid").innerHTML = (days || []).map(day => `
    <article class="day-card">
      <div class="day-header">
        <h3 style="font-size:16px;font-weight:800;">Day ${day.dayNumber} · ${esc(day.dayName)}</h3>
        <span class="day-cost">₹${Math.round(day.dayCost)}</span>
      </div>
      <div>
        ${(day.meals || []).map(m => `
          <div class="meal-row">
            <div style="display:flex;align-items:center;gap:12px;">
              <img src="${SmartMeal.getMealImage(m.mealType)}" alt="${esc(m.dishName)}" class="meal-thumb" />
              <div>
                <span class="badge badge-${esc(m.mealType)}">${esc(m.mealType)}</span>
                <div style="font-size:14px;font-weight:700;">${esc(m.dishName)}</div>
                <div style="font-size:11px;color:var(--muted);">${m.calories || 0} kcal · ${m.protein || 0}g protein · ${esc(m.diet)}</div>
              </div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:14px;font-weight:800;color:#34d399;white-space:nowrap;">₹${Math.round(m.costForFamily)}</div>
              <div class="no-print" style="display:flex;gap:5px;justify-content:flex-end;flex-wrap:wrap;margin-top:5px;">
                <button type="button" class="btn btn-outline btn-sm" style="padding:2px 7px;font-size:11px;" onclick="openRecipeModal(${day.dayNumber}, '${esc(m.mealType)}')">Recipe &amp; Qty</button>
                <a href="${m.youtubeUrl || ('https://www.youtube.com/results?search_query=' + encodeURIComponent(m.dishName + ' Indian recipe'))}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="padding:2px 7px;font-size:11px;color:#f87171;border-color:#ef4444;">YouTube ↗</a>
                <button type="button" class="btn btn-outline btn-sm" style="padding:2px 7px;font-size:11px;color:#34d399;border-color:#10b981;" onclick="SmartMeal.askAiPreset('Give 5 short home-style cooking steps for ${esc(m.dishName)} for ${request.people} people.')">AI Steps ✨</button>
              </div>
            </div>
          </div>
        `).join("")}
      </div>
    </article>
  `).join("");

  const nutCanvas = document.getElementById("mealNutritionChart");
  if (nutCanvas && window.Chart && days && days.length) {
    const labels = days.map(d => `Day ${d.dayNumber}`);
    const costs = days.map(d => Math.round(d.dayCost || 0));
    const cals = days.map(d => (d.meals || []).reduce((acc, m) => acc + (m.calories || 0), 0));
    new Chart(nutCanvas, {
      type: "bar",
      data: {
        labels,
        datasets: [
          { label: "Daily Cost (₹)", data: costs, backgroundColor: "#e11d48", borderRadius: 5 },
          { label: "Daily Calories (kcal)", data: cals, backgroundColor: "#10b981", borderRadius: 5 }
        ]
      },
      options: {
        plugins: { legend: { labels: { color: "#f8fafc" } } },
        scales: {
          y: { ticks: { color: "#cbd5e1" }, grid: { color: "rgba(148,163,184,0.15)" } },
          x: { ticks: { color: "#f8fafc" }, grid: { display: false } }
        }
      }
    });
  }

  document.getElementById("btnSaveMySql").addEventListener("click", async () => {
    try {
      const res = await fetch("/api/meal-plans/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(request)
      });
      if (res.status === 401 || res.status === 403) {
        SmartMeal.showToast("Please login first to save to MySQL.");
        setTimeout(() => { window.location.href = "/login.html"; }, 900);
        return;
      }
      if (!res.ok) throw new Error("Save failed");
      SmartMeal.showToast("Meal plan saved to MySQL!");
    } catch {
      SmartMeal.showToast("Could not save meal plan.");
    }
  });
}

function initGroceryPage() {
  const active = requireActivePlan("groceryTableBody");
  if (!active) return;
  const groceryList = active.response.groceryList || [];
  const checked = {};
  const esc = SmartMeal.escapeHtml;

  function renderTable() {
    let remaining = 0;
    let checkedCount = 0;

    document.getElementById("groceryTableBody").innerHTML = groceryList.map(item => {
      const isChecked = !!checked[item.ingredientId];
      if (isChecked) checkedCount++;
      else remaining += Number(item.bestPrice || 0);
      const q = encodeURIComponent(item.name);
      return `
        <tr class="${isChecked ? "checked-row" : ""}">
          <td><input type="checkbox" class="g-check" data-id="${item.ingredientId}" ${isChecked ? "checked" : ""} style="width:16px;height:16px;cursor:pointer;accent-color:#10b981;" /></td>
          <td style="font-weight:700;">${esc(item.name)}</td>
          <td>${SmartMeal.formatQty(item.totalQty, item.unit)}</td>
          <td><span class="user-pill">${esc(item.bestShop)}</span></td>
          <td style="font-weight:800;color:#34d399;">₹${Math.round(item.bestPrice)}</td>
          <td class="no-print">
            <div class="store-links">
              <a class="store-btn store-blinkit" target="_blank" rel="noopener" href="https://blinkit.com/s/?q=${q}">Blinkit ↗</a>
              <a class="store-btn store-bigbasket" target="_blank" rel="noopener" href="https://www.bigbasket.com/ps/?q=${q}">BigBasket ↗</a>
              <a class="store-btn store-jiomart" target="_blank" rel="noopener" href="https://www.jiomart.com/search/${q}">JioMart ↗</a>
              <a class="store-btn store-amazon" target="_blank" rel="noopener" href="https://www.amazon.in/s?k=${q}&i=nowstore">Amazon Fresh ↗</a>
            </div>
          </td>
        </tr>
      `;
    }).join("");

    document.getElementById("remainingCost").textContent = `₹${Math.round(remaining).toLocaleString("en-IN")}`;
    const pct = groceryList.length ? Math.round((checkedCount / groceryList.length) * 100) : 0;
    document.getElementById("groceryProgressText").textContent = `${checkedCount} of ${groceryList.length} items checked (${pct}%)`;
    document.getElementById("groceryProgressBar").style.width = `${pct}%`;
  }

  document.getElementById("groceryTableBody").addEventListener("change", e => {
    const cb = e.target.closest(".g-check");
    if (!cb) return;
    checked[cb.dataset.id] = cb.checked;
    renderTable();
  });

  document.getElementById("btnPrintGrocery").addEventListener("click", () => window.print());
  const waBtn = document.getElementById("btnWhatsappGrocery");
  if (waBtn) {
    waBtn.addEventListener("click", () => {
      const pending = groceryList.filter(i => !checked[i.ingredientId]);
      const items = pending.length ? pending : groceryList;
      const lines = items.map(i => `• ${i.name}: ${SmartMeal.formatQty(i.totalQty, i.unit)} (~₹${Math.round(i.bestPrice)})`);
      const text = `*SmartMeal Grocery List* (${active.request.days} days, ${active.request.people} people)\n\n` + lines.join("\n");
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    });
  }
  renderTable();
}

function initShopsPage() {
  const active = requireActivePlan("shopCardsGrid");
  if (!active) return;
  const { shopComparison, groceryList } = active.response;
  const esc = SmartMeal.escapeHtml;

  document.getElementById("shopCardsGrid").innerHTML = (shopComparison || []).map((shop, idx) => {
    const mapQuery = encodeURIComponent(`${shop.shopName} near me`);
    return `
      <div class="shop-card ${idx === 0 ? "best" : ""}">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
          <div>
            <strong style="font-size:18px;">${esc(shop.shopName)}</strong>
            ${idx === 0 ? '<span class="user-pill" style="margin-left:8px;background:#10b981;color:#03150e;border:none;font-weight:800;">Cheapest</span>' : ""}
            <div style="font-size:12px;color:var(--muted);margin-top:4px;">${esc(shop.location)}</div>
          </div>
          <div style="font-size:22px;font-weight:800;color:${idx === 0 ? "#34d399" : "#fff"};">
            ₹${Math.round(shop.totalCartCost).toLocaleString("en-IN")}
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;flex-wrap:wrap;gap:8px;">
          <span style="font-size:12px;color:#cbd5e1;">${shop.itemsAvailable} / ${groceryList.length} items in stock</span>
          <a href="https://www.google.com/maps/search/${mapQuery}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">Find Nearby on Maps ↗</a>
        </div>
      </div>
    `;
  }).join("");

  document.getElementById("shopMatrixHead").innerHTML =
    `<tr><th>Ingredient</th>${shopComparison.map(s => `<th>${esc(s.shopName)}</th>`).join("")}</tr>`;

  document.getElementById("shopMatrixBody").innerHTML = groceryList.map(item => {
    const prices = item.shopPrices || {};
    const vals = shopComparison.map(s => prices[s.shopName]).filter(v => typeof v === "number");
    const minVal = vals.length ? Math.min(...vals) : -1;
    const cells = shopComparison.map(s => {
      const p = prices[s.shopName];
      if (typeof p !== "number") return '<td style="color:#64748b;">N/A</td>';
      return `<td class="${p === minVal ? "price-best" : ""}">₹${Math.round(p)}</td>`;
    }).join("");
    return `<tr><td style="font-weight:700;">${esc(item.name)}</td>${cells}</tr>`;
  }).join("");

  const chartCanvas = document.getElementById("shopComparisonChart");
  if (chartCanvas && window.Chart && shopComparison && shopComparison.length) {
    new Chart(chartCanvas, {
      type: "bar",
      data: {
        labels: shopComparison.map(s => s.shopName),
        datasets: [{
          label: "Total Cart Cost (₹)",
          data: shopComparison.map(s => Math.round(s.totalCartCost)),
          backgroundColor: shopComparison.map((_, i) => i === 0 ? "#10b981" : "#e11d48"),
          borderRadius: 6
        }]
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          y: { ticks: { color: "#cbd5e1" }, grid: { color: "rgba(148,163,184,0.15)" } },
          x: { ticks: { color: "#f8fafc" }, grid: { display: false } }
        }
      }
    });
  }

}

function openRecipeModal(dayNumber, mealType) {
  const active = SmartMeal.getActivePlan();
  if (!active) return;
  const day = (active.response.days || []).find(d => d.dayNumber === dayNumber);
  const meal = day ? (day.meals || []).find(m => m.mealType === mealType) : null;
  if (!meal) return;

  const esc = SmartMeal.escapeHtml;
  const ytUrl = meal.youtubeUrl || ("https://www.youtube.com/results?search_query=" + encodeURIComponent(meal.dishName + " Indian recipe"));
  const ingList = (meal.ingredients && meal.ingredients.length)
    ? meal.ingredients.map(i => `<li style="margin-bottom:4px;">${esc(i)}</li>`).join("")
    : "<li>Standard Indian home-style pantry ingredients</li>";

  let modal = document.getElementById("recipeDetailModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "recipeDetailModal";
    modal.className = "no-print";
    modal.style.cssText =
      "position:fixed;inset:0;background:rgba(2,6,23,0.78);z-index:10000;display:flex;" +
      "align-items:center;justify-content:center;padding:16px;";
    document.body.appendChild(modal);
  }
  modal.style.display = "flex";
  modal.innerHTML = `
    <div style="background:#0f172a;border:1px solid #334155;border-radius:14px;max-width:460px;width:100%;padding:20px;color:#f8fafc;box-shadow:0 20px 50px rgba(0,0,0,0.6);">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px;">
        <div>
          <span class="badge badge-${esc(meal.mealType)}">${esc(meal.mealType)} · Day ${dayNumber}</span>
          <h3 style="font-size:18px;font-weight:800;margin-top:6px;">${esc(meal.dishName)}</h3>
          <div style="font-size:12px;color:#94a3b8;margin-top:2px;">
            For ${active.request.people} people · ${meal.calories || 0} kcal · ${meal.protein || 0}g protein · Est. ₹${Math.round(meal.costForFamily)}
          </div>
        </div>
        <button type="button" onclick="document.getElementById('recipeDetailModal').style.display='none'" style="background:none;border:none;color:#94a3b8;font-size:18px;cursor:pointer;">✕</button>
      </div>
      <div style="background:#1e293b;border-radius:10px;padding:12px 14px;margin:12px 0;">
        <strong style="font-size:13px;color:#34d399;display:block;margin-bottom:6px;">Scaled Ingredient Quantities (${active.request.people} People):</strong>
        <ul style="padding-left:18px;font-size:13px;color:#e2e8f0;margin:0;">${ingList}</ul>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
        <a href="${ytUrl}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="color:#f87171;border-color:#ef4444;">Watch Recipe on YouTube ↗</a>
        <button type="button" class="btn btn-primary btn-sm" onclick="document.getElementById('recipeDetailModal').style.display='none'; SmartMeal.askAiPreset('Give 5 short home-style cooking steps for ${esc(meal.dishName)} for ${active.request.people} people using these ingredients.');">Ask AI Cooking Steps ✨</button>
      </div>
    </div>
  `;
}
