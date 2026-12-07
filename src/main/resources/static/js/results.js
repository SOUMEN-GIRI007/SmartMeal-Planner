// ============================================================================
// Complete Indian Recipe & Making Process Guide (Per-Person Quantities)
// Automatically scales every ingredient by number of family members!
// ============================================================================
const RECIPE_GUIDES = {
  "Kanda Poha (No Peanuts)": {
    prepTime: "10 min", cookTime: "12 min",
    ingredients: [
      { name: "Flattened Rice (Poha)", qty: 75, unit: "g" },
      { name: "Onion & Tomato (finely chopped)", qty: 50, unit: "g" },
      { name: "Potatoes (small cubes)", qty: 40, unit: "g" },
      { name: "Cooking Oil, Mustard Seeds & Turmeric", qty: 15, unit: "ml" }
    ],
    steps: [
      "Wash poha gently in a strainer under running water for 10 seconds and let it soften without becoming mushy.",
      "Heat oil in a kadhai, splutter mustard seeds, curry leaves, and green chilies.",
      "Add cubed potatoes and chopped onions; saute on medium flame for 5-6 minutes until potatoes turn tender.",
      "Add turmeric powder, salt, and rinsed poha. Mix gently on low heat for 3 minutes.",
      "Turn off heat, squeeze fresh lemon juice, garnish with coriander, and serve hot."
    ]
  },
  "Classic Peanut Poha": {
    prepTime: "10 min", cookTime: "12 min",
    ingredients: [
      { name: "Flattened Rice (Poha)", qty: 70, unit: "g" },
      { name: "Roasted Peanuts", qty: 20, unit: "g" },
      { name: "Onion & Tomato", qty: 45, unit: "g" },
      { name: "Cooking Oil & Spices", qty: 15, unit: "ml" }
    ],
    steps: [
      "Rinse poha lightly in a colander and keep aside to drain.",
      "Roast peanuts in oil until crunchy, then add mustard seeds, curry leaves, and chopped onions.",
      "Saute onions until translucent, then stir in turmeric and salt.",
      "Fold in the softened poha, cover for 2 minutes on low flame, and finish with lemon juice."
    ]
  },
  "Vegetable Upma": {
    prepTime: "10 min", cookTime: "15 min",
    ingredients: [
      { name: "Semolina (Suji / Rava)", qty: 75, unit: "g" },
      { name: "Mixed Seasonal Vegetables", qty: 60, unit: "g" },
      { name: "Onion & Tomato", qty: 40, unit: "g" },
      { name: "Cooking Oil & Spices", qty: 15, unit: "ml" }
    ],
    steps: [
      "Dry-roast suji on low flame for 3-4 minutes until aromatic and keep aside.",
      "Heat oil, add mustard seeds, urad dal, ginger, curry leaves, and chopped onions.",
      "Add finely chopped mixed vegetables and saute for 3 minutes.",
      "Pour 2.5x hot water with salt and bring to a boil. Slowly stir in roasted suji to prevent lumps.",
      "Cover and cook on low heat for 3-4 minutes until fluffy."
    ]
  },
  "Idli & Sambar": {
    prepTime: "10 min", cookTime: "20 min",
    ingredients: [
      { name: "Idli Batter", qty: 150, unit: "g" },
      { name: "Toor Dal", qty: 30, unit: "g" },
      { name: "Mixed Vegetables (Drumstick, Carrot, Pumpkin)", qty: 50, unit: "g" },
      { name: "Oil, Sambar Powder & Tamarind", qty: 12, unit: "ml" }
    ],
    steps: [
      "Grease idli moulds, pour fermented batter, and steam for 10-12 minutes until a toothpick comes out clean.",
      "Pressure-cook toor dal with turmeric until soft, then mash smoothly.",
      "Boil chopped vegetables with sambar powder, tamarind pulp, and salt for 8 minutes.",
      "Combine mashed dal with vegetables and finish with a tempering of mustard seeds, dry red chili, and curry leaves."
    ]
  },
  "Besan Chilla with Chutney": {
    prepTime: "8 min", cookTime: "12 min",
    ingredients: [
      { name: "Gram Flour (Besan)", qty: 75, unit: "g" },
      { name: "Onion & Tomato (finely chopped)", qty: 55, unit: "g" },
      { name: "Cooking Oil, Ajwain & Turmeric", qty: 15, unit: "ml" }
    ],
    steps: [
      "Whisk besan with water, turmeric, ajwain, red chili powder, and salt into a smooth pouring batter.",
      "Mix in finely chopped onions, tomatoes, green chilies, and fresh coriander.",
      "Heat a non-stick tawa, brush lightly with oil, and spread a ladle of batter in a circle.",
      "Cook 2 minutes per side until golden and crisp. Serve hot with green chutney."
    ]
  },
  "Oats & Banana Bowl": {
    prepTime: "5 min", cookTime: "7 min",
    ingredients: [
      { name: "Rolled Oats", qty: 60, unit: "g" },
      { name: "Toned Milk", qty: 180, unit: "ml" },
      { name: "Ripe Banana (sliced)", qty: 1, unit: "pcs" }
    ],
    steps: [
      "Bring toned milk to a gentle simmer in a saucepan.",
      "Add rolled oats and cook on low flame for 5-6 minutes, stirring occasionally until creamy.",
      "Transfer to a bowl, top with fresh banana slices and a pinch of cinnamon or honey."
    ]
  },
  "Rice, Dal & Mixed Vegetables": {
    prepTime: "15 min", cookTime: "25 min",
    ingredients: [
      { name: "Basmati / Parboiled Rice", qty: 110, unit: "g" },
      { name: "Toor / Moong Dal", qty: 50, unit: "g" },
      { name: "Mixed Seasonal Vegetables", qty: 120, unit: "g" },
      { name: "Onion & Tomato", qty: 60, unit: "g" },
      { name: "Cooking Oil & Spices", qty: 20, unit: "ml" }
    ],
    steps: [
      "Wash and cook rice with 2x water until fluffy.",
      "Pressure-cook washed dal with turmeric and salt for 3 whistles; temper with cumin, garlic, and tomato.",
      "In a kadhai, stir-fry chopped mixed vegetables with onion, ginger-garlic, turmeric, and coriander powder until tender.",
      "Serve hot steamed rice alongside dal tadka and dry mixed sabzi."
    ]
  },
  "Rice, Rajma & Salad": {
    prepTime: "15 min", cookTime: "30 min",
    ingredients: [
      { name: "Basmati / Parboiled Rice", qty: 110, unit: "g" },
      { name: "Kidney Beans (Rajma, soaked)", qty: 65, unit: "g" },
      { name: "Onion & Tomato", qty: 90, unit: "g" },
      { name: "Cooking Oil & Garam Masala", qty: 20, unit: "ml" }
    ],
    steps: [
      "Soak rajma overnight and pressure-cook with salt for 5-6 whistles until creamy.",
      "Prepare onion-tomato masala in oil with cumin, ginger-garlic paste, Kashmiri chili, and coriander powder.",
      "Add cooked rajma with its stock and simmer 10 minutes until thick; finish with garam masala.",
      "Serve hot with steamed basmati rice and fresh sliced onion-cucumber salad."
    ]
  },
  "Rice, Egg Curry & Sabzi": {
    prepTime: "15 min", cookTime: "25 min",
    ingredients: [
      { name: "Basmati / Parboiled Rice", qty: 110, unit: "g" },
      { name: "Farm Eggs (boiled)", qty: 2, unit: "pcs" },
      { name: "Potatoes (halved)", qty: 70, unit: "g" },
      { name: "Onion & Tomato", qty: 80, unit: "g" },
      { name: "Cooking Oil & Spices", qty: 22, unit: "ml" }
    ],
    steps: [
      "Boil eggs for 10 minutes, peel, prick lightly, and shallow-fry with turmeric and salt alongside potato halves.",
      "Saute sliced onions, ginger-garlic paste, and chopped tomatoes with cumin, turmeric, and red chili powder.",
      "Add warm water, bring gravy to a boil, and simmer fried eggs and potatoes for 8 minutes.",
      "Garnish with garam masala and coriander; serve hot with steamed rice."
    ]
  },
  "Rice, Chana Masala & Salad": {
    prepTime: "15 min", cookTime: "25 min",
    ingredients: [
      { name: "Basmati / Parboiled Rice", qty: 110, unit: "g" },
      { name: "Chickpeas (Chana, soaked)", qty: 65, unit: "g" },
      { name: "Onion & Tomato", qty: 90, unit: "g" },
      { name: "Cooking Oil & Chole Masala", qty: 20, unit: "ml" }
    ],
    steps: [
      "Pressure-cook soaked chickpeas with salt and a bay leaf for 5 whistles.",
      "Saute finely chopped onions, ginger-garlic, and pureed tomatoes with chole masala until oil separates.",
      "Simmer boiled chickpeas in the gravy for 10 minutes, lightly mashing a few for thickness.",
      "Serve hot over steamed rice with fresh salad."
    ]
  },
  "Homestyle Chicken Curry & Rice": {
    prepTime: "20 min", cookTime: "35 min",
    ingredients: [
      { name: "Basmati / Parboiled Rice", qty: 110, unit: "g" },
      { name: "Chicken Curry Cut", qty: 140, unit: "g" },
      { name: "Potatoes (halved)", qty: 60, unit: "g" },
      { name: "Onion & Tomato", qty: 90, unit: "g" },
      { name: "Mustard / Cooking Oil & Whole Spices", qty: 25, unit: "ml" }
    ],
    steps: [
      "Marinate chicken with turmeric, red chili powder, salt, and 1 tsp oil for 15 minutes.",
      "Heat oil, fry potato halves until golden, then add whole garam masala and sliced onions until deep golden.",
      "Cook ginger-garlic paste and chopped tomatoes, then add marinated chicken and bhuno (roast) on medium heat for 10 minutes.",
      "Add warm water and fried potatoes, cover and simmer 15 minutes until chicken is tender. Serve with steamed rice."
    ]
  },
  "Roti & Paneer Curry": {
    prepTime: "15 min", cookTime: "20 min",
    ingredients: [
      { name: "Whole Wheat Atta", qty: 100, unit: "g" },
      { name: "Fresh Paneer (cubed)", qty: 75, unit: "g" },
      { name: "Onion & Tomato", qty: 80, unit: "g" },
      { name: "Cooking Oil & Kasuri Methi", qty: 20, unit: "ml" }
    ],
    steps: [
      "Knead whole wheat atta with warm water into a soft dough and rest 10 minutes; roll and cook soft rotis on a hot tawa.",
      "Saute onions, ginger-garlic, and tomatoes with turmeric, coriander powder, and Kashmiri chili; blend or mash into a rich gravy.",
      "Add paneer cubes, salt, and 1/2 cup water; simmer 5-6 minutes.",
      "Crush kasuri methi and garam masala on top and serve hot with rotis."
    ]
  },
  "Vegetable Khichdi": {
    prepTime: "10 min", cookTime: "20 min",
    ingredients: [
      { name: "Rice", qty: 80, unit: "g" },
      { name: "Moong / Toor Dal", qty: 50, unit: "g" },
      { name: "Mixed Seasonal Vegetables", qty: 100, unit: "g" },
      { name: "Potatoes (cubed)", qty: 50, unit: "g" },
      { name: "Oil / Ghee & Whole Cumin", qty: 15, unit: "ml" }
    ],
    steps: [
      "Wash rice and dal together thoroughly and soak for 10 minutes.",
      "In a pressure cooker, heat oil/ghee, crackle cumin seeds, bay leaf, and ginger, then saute vegetables and potatoes.",
      "Add rice, dal, turmeric, salt, and 3.5x water. Pressure-cook for 3 whistles.",
      "Let pressure release naturally and serve warm with a drizzle of ghee."
    ]
  },
  "Roti & Mixed Dal": {
    prepTime: "10 min", cookTime: "20 min",
    ingredients: [
      { name: "Whole Wheat Atta", qty: 100, unit: "g" },
      { name: "Mixed Dal (Toor + Moong)", qty: 55, unit: "g" },
      { name: "Onion & Tomato", qty: 60, unit: "g" },
      { name: "Cooking Oil & Spices", qty: 15, unit: "ml" }
    ],
    steps: [
      "Pressure-cook mixed dal with turmeric and salt for 3 whistles.",
      "Prepare a quick tadka of cumin, garlic, green chili, chopped onion, and tomato in oil and pour over the dal.",
      "Knead atta dough and make fresh hot phulkas/rotis to serve alongside."
    ]
  },
  "Vegetable Pulao & Curd": {
    prepTime: "15 min", cookTime: "20 min",
    ingredients: [
      { name: "Basmati Rice (soaked 15 min)", qty: 105, unit: "g" },
      { name: "Mixed Seasonal Vegetables", qty: 110, unit: "g" },
      { name: "Fresh Curd (Dahi)", qty: 80, unit: "g" },
      { name: "Onion & Tomato", qty: 50, unit: "g" },
      { name: "Oil & Whole Garam Masala", qty: 18, unit: "ml" }
    ],
    steps: [
      "Heat oil in a heavy pot, add bay leaf, cinnamon, cardamom, and sliced onions until golden.",
      "Add mixed vegetables and saute 3 minutes with ginger-garlic and garam masala.",
      "Stir in drained basmati rice, 2x water, and salt. Cover and cook on low flame for 12-14 minutes.",
      "Fluff gently with a fork and serve with cool spiced curd/raita."
    ]
  },
  "Egg Bhurji & Roti": {
    prepTime: "10 min", cookTime: "15 min",
    ingredients: [
      { name: "Whole Wheat Atta", qty: 100, unit: "g" },
      { name: "Farm Eggs", qty: 2, unit: "pcs" },
      { name: "Onion & Tomato (finely chopped)", qty: 80, unit: "g" },
      { name: "Cooking Oil & Spices", qty: 18, unit: "ml" }
    ],
    steps: [
      "Make soft wheat rotis and keep wrapped in a warm cloth.",
      "Heat oil in a pan, saute chopped onions, green chilies, and tomatoes with turmeric, chili powder, and salt.",
      "Crack in eggs directly over the masala and scramble continuously on medium flame until cooked soft and fluffy.",
      "Garnish with coriander and serve hot with rotis."
    ]
  },
  "Jhalmuri (Puffed Rice Mix)": {
    prepTime: "5 min", cookTime: "0 min",
    ingredients: [
      { name: "Puffed Rice (Muri)", qty: 50, unit: "g" },
      { name: "Onion & Tomato (finely chopped)", qty: 40, unit: "g" },
      { name: "Mustard Oil & Chaat Masala", qty: 8, unit: "ml" }
    ],
    steps: [
      "In a mixing bowl, combine finely chopped onions, tomatoes, green chilies, and fresh coriander.",
      "Add puffed rice (muri), chaat masala, black salt, and raw mustard oil.",
      "Toss briskly for 20 seconds and serve immediately while crispy."
    ]
  },
  "Masala Peanut Chaat": {
    prepTime: "5 min", cookTime: "5 min",
    ingredients: [
      { name: "Roasted Peanuts", qty: 45, unit: "g" },
      { name: "Onion & Tomato (finely chopped)", qty: 45, unit: "g" }
    ],
    steps: [
      "Dry-roast peanuts until crisp and allow them to cool slightly.",
      "Toss with finely chopped onion, tomato, green chili, chaat masala, and lemon juice.",
      "Serve fresh as a protein-rich evening snack."
    ]
  }
};


function getInlineIngredientsHtml(dishName, peopleCount) {
  const esc = SmartMeal.escapeHtml;
  const guide = RECIPE_GUIDES[dishName];
  if (!guide || !guide.ingredients) return "";
  const chips = guide.ingredients.map(i =>
    `<span style="display:inline-block;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:6px;padding:2px 7px;font-size:11px;color:#cbd5e1;">${esc(i.name)}: <strong style="color:#fbbf24;">${SmartMeal.formatQty(i.qty * peopleCount, i.unit)}</strong></span>`
  ).join(" ");
  return `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px;">${chips}</div>`;
}

function getYoutubeSearchUrl(dishName) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(dishName + " Indian recipe step by step")}`;
}

function openRecipeModal(meal, peopleCount) {
  const esc = SmartMeal.escapeHtml;
  const guide = RECIPE_GUIDES[meal.dishName] || {
    prepTime: "15 min",
    cookTime: "20 min",
    ingredients: [
      { name: "Primary Dish Base & Vegetables", qty: 180, unit: "g" },
      { name: "Onion, Tomato & Ginger-Garlic", qty: 70, unit: "g" },
      { name: "Cooking Oil & Indian Spices", qty: 18, unit: "ml" }
    ],
    steps: [
      `Prep and wash all fresh ingredients needed for ${meal.dishName} for ${peopleCount} people.`,
      "Heat oil in a pan, temper whole spices, and saute aromatics (onion, ginger-garlic, tomato) until fragrant.",
      "Add the main ingredients, spices, and salt; cook covered on medium-low flame until tender.",
      "Taste, adjust seasoning, garnish with fresh coriander, and serve hot."
    ]
  };

  document.getElementById("recipeModalImg").src = SmartMeal.getMealImage(meal.mealType);
  const badge = document.getElementById("recipeModalBadge");
  badge.textContent = meal.mealType;
  badge.className = `badge badge-${meal.mealType}`;
  document.getElementById("recipeModalTitle").textContent = meal.dishName;

  document.getElementById("recipeMetaRow").innerHTML = `
    <span class="user-pill">Prep: ${esc(guide.prepTime)}</span>
    <span class="user-pill">Cook: ${esc(guide.cookTime)}</span>
    <span class="user-pill">${meal.calories || 0} kcal · ${meal.protein || 0}g protein</span>
    <span class="user-pill" style="color:#fbbf24;border-color:rgba(245,158,11,0.35);background:rgba(245,158,11,0.12);">₹${Math.round(meal.costForFamily)} (${peopleCount} people)</span>
  `;

  document.getElementById("recipeServingsLabel").textContent = `${peopleCount} ${peopleCount === 1 ? "Person" : "People"}`;

  document.getElementById("recipeIngredientsGrid").innerHTML = guide.ingredients.map(ing => `
    <div class="recipe-ing-item">
      <span>${esc(ing.name)}</span>
      <span class="recipe-ing-qty">${SmartMeal.formatQty(ing.qty * peopleCount, ing.unit)}</span>
    </div>
  `).join("");

  document.getElementById("recipeStepsList").innerHTML = guide.steps.map(step => `<li>${esc(step)}</li>`).join("");

  document.getElementById("recipeYoutubeLink").href = getYoutubeSearchUrl(meal.dishName);
  document.getElementById("recipeModalBackdrop").classList.add("open");
}

function closeRecipeModal() {
  const backdrop = document.getElementById("recipeModalBackdrop");
  if (backdrop) backdrop.classList.remove("open");
}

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

// --- PAGE 5: meal-plan.html ---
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

  document.getElementById("mealPlanGrid").innerHTML = (days || []).map((day, dIdx) => `
    <article class="day-card">
      <div class="day-header">
        <h3 style="font-size:16px;font-weight:800;">Day ${day.dayNumber} · ${esc(day.dayName)}</h3>
        <span class="day-cost">₹${Math.round(day.dayCost)}</span>
      </div>
      <div>
        ${(day.meals || []).map((m, mIdx) => `
          <div class="meal-row">
            <div style="display:flex;align-items:flex-start;gap:12px;flex:1;">
              <img src="${SmartMeal.getMealImage(m.mealType)}" alt="${esc(m.dishName)}" class="meal-thumb" />
              <div style="flex:1;">
                <span class="badge badge-${esc(m.mealType)}">${esc(m.mealType)}</span>
                <div style="font-size:14px;font-weight:700;">${esc(m.dishName)}</div>
                <div style="font-size:11px;color:var(--muted);">${m.calories || 0} kcal · ${m.protein || 0}g protein · ${esc(m.diet)}</div>
                ${getInlineIngredientsHtml(m.dishName, request.people)}
                <div class="meal-actions no-print">
                  <button type="button" class="btn-recipe" data-day="${dIdx}" data-meal="${mIdx}">Cooking Process &amp; Steps</button>
                  <a class="btn-youtube" target="_blank" rel="noopener" href="${getYoutubeSearchUrl(m.dishName)}">▶ Watch Cooking Video (YouTube)</a>
                </div>
              </div>
            </div>
            <div style="font-size:14px;font-weight:800;color:#34d399;white-space:nowrap;">₹${Math.round(m.costForFamily)}</div>
          </div>
        `).join("")}
      </div>
    </article>
  `).join("");

  // Event delegation for Recipe Modal
  document.getElementById("mealPlanGrid").addEventListener("click", e => {
    const btn = e.target.closest(".btn-recipe");
    if (!btn) return;
    const dIdx = Number(btn.dataset.day);
    const mIdx = Number(btn.dataset.meal);
    const meal = days[dIdx]?.meals?.[mIdx];
    if (meal) openRecipeModal(meal, request.people);
  });

  document.getElementById("btnCloseRecipeModal").addEventListener("click", closeRecipeModal);
  document.getElementById("btnCloseRecipeFooter").addEventListener("click", closeRecipeModal);
  document.getElementById("recipeModalBackdrop").addEventListener("click", e => {
    if (e.target.id === "recipeModalBackdrop") closeRecipeModal();
  });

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

// --- PAGE 6: grocery.html ---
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
  renderTable();
}

// --- PAGE 7: shops.html ---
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
}
