const fbForm = document.getElementById("feedbackForm");
const fbAlert = document.getElementById("fbAlert");

async function initFeedbackPage() {
  // Pre-fill logged-in user details if authenticated
  try {
    const meRes = await fetch("/api/auth/me", { credentials: "same-origin" });
    if (meRes.ok) {
      const user = await meRes.json();
      document.getElementById("fbName").value = user.name || "";
      document.getElementById("fbEmail").value = user.email || "";
      loadMyFeedback();
    } else {
      document.getElementById("myFeedbackList").innerHTML =
        '<div class="empty-state">Please <a href="/login.html" style="color:#34d399;font-weight:700;">login</a> to view replies to your past messages.</div>';
    }
  } catch {
    document.getElementById("myFeedbackList").innerHTML = '<div class="empty-state">Could not check session.</div>';
  }
}

async function loadMyFeedback() {
  const container = document.getElementById("myFeedbackList");
  try {
    const res = await fetch("/api/feedback/my", { credentials: "same-origin" });
    if (!res.ok) return;
    const list = await res.json();
    if (!list.length) {
      container.innerHTML = '<div class="empty-state">You have not sent any feedback or questions yet.</div>';
      return;
    }
    const esc = SmartMeal.escapeHtml;
    container.innerHTML = list.map(item => `
      <div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:12px;padding:14px;margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
          <span class="badge ${item.status === "REPLIED" ? "badge-LUNCH" : "badge-BREAKFAST"}">${esc(item.category)} · ${esc(item.status)}</span>
        </div>
        <div style="font-weight:700;font-size:14px;">${esc(item.subject)}</div>
        <p style="font-size:13px;color:#cbd5e1;margin-top:4px;">${esc(item.message)}</p>
        ${item.adminReply ? `
          <div style="margin-top:10px;padding:10px;border-radius:9px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);font-size:12px;color:#6ee7b7;">
            <strong>Admin Reply:</strong> ${esc(item.adminReply)}
          </div>
        ` : `<div style="margin-top:8px;font-size:11px;color:var(--muted);">Waiting for Admin reply...</div>`}
      </div>
    `).join("");
  } catch {
    container.innerHTML = '<div class="empty-state">Failed to load messages.</div>';
  }
}

fbForm.addEventListener("submit", async e => {
  e.preventDefault();
  fbAlert.className = "alert";
  const btn = document.getElementById("btnSendFeedback");
  btn.disabled = true;
  btn.textContent = "Sending...";

  try {
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({
        userName: document.getElementById("fbName").value.trim(),
        userEmail: document.getElementById("fbEmail").value.trim(),
        category: document.getElementById("fbCategory").value,
        subject: document.getElementById("fbSubject").value.trim(),
        message: document.getElementById("fbMessage").value.trim()
      })
    });
    if (!res.ok) throw new Error("Could not submit feedback");
    fbAlert.textContent = "Message sent to Admin successfully!";
    fbAlert.className = "alert show alert-success";
    document.getElementById("fbSubject").value = "";
    document.getElementById("fbMessage").value = "";
    loadMyFeedback();
  } catch (err) {
    fbAlert.textContent = err.message;
    fbAlert.className = "alert show alert-error";
  } finally {
    btn.disabled = false;
    btn.textContent = "Send to Admin →";
  }
});

initFeedbackPage();
