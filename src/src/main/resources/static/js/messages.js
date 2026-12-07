let activeMsgTab = "inbox";

async function loadUsersDropdown() {
  const select = document.getElementById("msgRecipient");
  try {
    const res = await fetch("/api/messages/users", { credentials: "same-origin" });
    if (res.status === 401 || res.status === 403) {
      select.innerHTML = '<option value="">Please login first</option>';
      document.getElementById("messagesList").innerHTML =
        '<div class="empty-state">Please <a href="/login.html" style="color:#34d399;font-weight:700;">login</a> to send and receive messages.</div>';
      return false;
    }
    const users = await res.json();
    if (!users.length) {
      select.innerHTML = '<option value="">No other registered users yet</option>';
      return true;
    }
    select.innerHTML = '<option value="">-- Choose a user --</option>' +
      users.map(u => `<option value="${SmartMeal.escapeHtml(u.email)}">${SmartMeal.escapeHtml(u.name)} (${SmartMeal.escapeHtml(u.email)})</option>`).join("");
    return true;
  } catch {
    select.innerHTML = '<option value="">Could not load users</option>';
    return false;
  }
}

async function loadMessages() {
  const host = document.getElementById("messagesList");
  const esc = SmartMeal.escapeHtml;
  try {
    const endpoint = activeMsgTab === "inbox" ? "/api/messages/inbox" : "/api/messages/sent";
    const res = await fetch(endpoint, { credentials: "same-origin" });
    if (!res.ok) return;
    const list = await res.json();
    if (!list.length) {
      host.innerHTML = `<div class="empty-state">No ${activeMsgTab} messages yet.</div>`;
      return;
    }
    host.innerHTML = list.map(m => `
      <div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:12px;padding:13px;margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
          <strong style="font-size:13px;color:#34d399;">
            ${activeMsgTab === "inbox" ? "From: " + esc(m.senderName) : "To: " + esc(m.receiverName)}
          </strong>
          <span style="font-size:11px;color:var(--muted);">${activeMsgTab === "inbox" ? esc(m.senderEmail) : esc(m.receiverEmail)}</span>
        </div>
        <p style="font-size:13px;color:#e2e8f0;">${esc(m.content)}</p>
        ${activeMsgTab === "inbox" ? `
          <button type="button" class="btn btn-outline btn-sm btn-quick-reply" data-email="${esc(m.senderEmail)}" style="margin-top:8px;">Reply</button>
        ` : ""}
      </div>
    `).join("");

    host.querySelectorAll(".btn-quick-reply").forEach(btn => {
      btn.addEventListener("click", () => {
        document.getElementById("msgRecipient").value = btn.dataset.email;
        document.getElementById("msgContent").focus();
      });
    });
  } catch {
    host.innerHTML = '<div class="empty-state">Could not load messages.</div>';
  }
}

document.getElementById("btnTabInbox").addEventListener("click", () => {
  activeMsgTab = "inbox";
  document.getElementById("btnTabInbox").className = "btn btn-primary btn-sm";
  document.getElementById("btnTabSent").className = "btn btn-outline btn-sm";
  loadMessages();
});

document.getElementById("btnTabSent").addEventListener("click", () => {
  activeMsgTab = "sent";
  document.getElementById("btnTabSent").className = "btn btn-primary btn-sm";
  document.getElementById("btnTabInbox").className = "btn btn-outline btn-sm";
  loadMessages();
});

document.getElementById("userMsgForm").addEventListener("submit", async e => {
  e.preventDefault();
  const alertEl = document.getElementById("msgAlert");
  alertEl.className = "alert";
  const receiverEmail = document.getElementById("msgRecipient").value;
  const content = document.getElementById("msgContent").value.trim();
  if (!receiverEmail || !content) return;

  const res = await fetch("/api/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ receiverEmail, content })
  });
  if (res.ok) {
    alertEl.textContent = "Message sent!";
    alertEl.className = "alert show alert-success";
    document.getElementById("msgContent").value = "";
    loadMessages();
  } else {
    alertEl.textContent = "Please login first to send messages.";
    alertEl.className = "alert show alert-error";
  }
});

(async () => {
  const ok = await loadUsersDropdown();
  if (ok) loadMessages();
})();
