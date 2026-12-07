const form = document.getElementById("plannerForm");
const alertEl = document.getElementById("plannerAlert");

function updateLiveEstimator() {
  const b = Math.max(1, Number(document.getElementById("budget").value) || 0);
  const d = Math.max(1, Number(document.getElementById("days").value) || 1);
  const p = Math.max(1, Number(document.getElementById("people").value) || 1);
  const perDay = Math.round(b / d);
  const perPerson = Math.round(perDay / p);
  const elDay = document.getElementById("livePerDay");
  const elPerson = document.getElementById("livePerPerson");
  if (elDay) elDay.textContent = `₹${perDay.toLocaleString("en-IN")}`;
  if (elPerson) elPerson.textContent = `₹${perPerson.toLocaleString("en-IN")}`;
}

["budget", "days", "people"].forEach(id => {
  const input = document.getElementById(id);
  if (input) input.addEventListener("input", updateLiveEstimator);
});
updateLiveEstimator();

if (form) {
  form.addEventListener("submit", async e => {
    e.preventDefault();
    alertEl.className = "alert";
    const btn = document.getElementById("btnGenerate");
    btn.disabled = true;
    btn.textContent = "Generating Plan...";

    const payload = {
      budget: Number(document.getElementById("budget").value) || 3000,
      days: Number(document.getElementById("days").value) || 7,
      people: Number(document.getElementById("people").value) || 3,
      diet: document.getElementById("diet").value,
      includeSnacks: document.getElementById("includeSnacks").checked,
      allergies: Array.from(document.querySelectorAll('input[name="allergy"]:checked')).map(el => el.value),
      dislikes: document.getElementById("dislikes").value.split(",").map(s => s.trim()).filter(Boolean)
    };

    try {
      const res = await fetch("/api/meal-plans/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`Server error (${res.status})`);
      const data = await res.json();
      SmartMeal.saveActivePlan(payload, data);
      window.location.href = "/meal-plan.html";
    } catch (err) {
      alertEl.textContent = `Could not generate plan: ${err.message}. Check that Spring Boot & MySQL are running.`;
      alertEl.className = "alert show alert-error";
    } finally {
      btn.disabled = false;
      btn.textContent = "Generate Smart Meal Plan →";
    }
  });
}
