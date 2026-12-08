// Handles Register with Email OTP (/api/auth/send-otp & /api/auth/verify-otp) and Login (/api/auth/login)

const alertBox = document.getElementById("authAlert");
function showAlert(msg, type = "error") {
  if (!alertBox) return;
  alertBox.textContent = msg;
  alertBox.className = `alert show alert-${type}`;
}

// --- REGISTER WITH EMAIL OTP ---
const step1Form = document.getElementById("registerStep1Form");
const step2Form = document.getElementById("registerStep2Form");
let pendingRegistration = null;

async function sendOtpRequest(payload) {
  const res = await fetch("/api/auth/send-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Failed to send OTP");
  return data;
}

if (step1Form) {
  step1Form.addEventListener("submit", async e => {
    e.preventDefault();
    const btn = document.getElementById("btnSendOtp");
    btn.disabled = true;
    btn.textContent = "Sending OTP...";

    pendingRegistration = {
      name: document.getElementById("regName").value.trim(),
      email: document.getElementById("regEmail").value.trim(),
      password: document.getElementById("regPassword").value
    };

    try {
      await sendOtpRequest(pendingRegistration);
      step1Form.style.display = "none";
      step2Form.style.display = "block";
      document.getElementById("otpSentInfo").textContent =
        `We sent a 6-digit OTP to ${pendingRegistration.email}. It expires in 5 minutes.`;
      showAlert("OTP sent to your email! Check inbox or spam folder.", "success");
    } catch (err) {
      showAlert(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "Send Email OTP";
    }
  });
}

if (step2Form) {
  step2Form.addEventListener("submit", async e => {
    e.preventDefault();
    const btn = document.getElementById("btnVerifyOtp");
    btn.disabled = true;
    btn.textContent = "Verifying...";

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: pendingRegistration.email,
          otp: document.getElementById("regOtp").value.trim()
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Invalid or expired OTP");
      showAlert("Email verified & account created! Redirecting to login...", "success");
      setTimeout(() => { window.location.href = "/login.html"; }, 1000);
    } catch (err) {
      showAlert(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "Verify OTP & Register";
    }
  });

  document.getElementById("btnResendOtp").addEventListener("click", async () => {
    if (!pendingRegistration) return;
    try {
      await sendOtpRequest(pendingRegistration);
      showAlert("New OTP resent to your email!", "success");
    } catch (err) {
      showAlert(err.message);
    }
  });
}

// --- LOGIN ---
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async e => {
    e.preventDefault();
    const btn = document.getElementById("btnLoginSubmit");
    btn.disabled = true;
    btn.textContent = "Signing in...";

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          email: document.getElementById("loginEmail").value.trim(),
          password: document.getElementById("loginPassword").value
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Invalid email or password");
      showAlert("Login successful! Redirecting...", "success");
      setTimeout(() => { window.location.href = "/planner.html"; }, 600);
    } catch (err) {
      showAlert(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "Sign In";
    }
  });
}
