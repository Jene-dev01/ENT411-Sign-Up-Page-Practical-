// ENT411 practical assignment - simple front-end demonstration
// This file demonstrates form behaviour. It is not production authentication.

const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");
const notice = document.getElementById("notice");
const authView = document.getElementById("authView");
const dashboard = document.getElementById("dashboard");
const STORAGE_KEY = "ent411_demo_account";

function showNotice(message, type = "success") {
  notice.textContent = message;
  notice.className = `notice show ${type}`;
}
function clearNotice() {
  notice.textContent = "";
  notice.className = "notice";
}
function switchMode(mode) {
  const signingUp = mode === "signup";
  signupForm.classList.toggle("hidden", !signingUp);
  loginForm.classList.toggle("hidden", signingUp);
  signupTab.classList.toggle("active", signingUp);
  loginTab.classList.toggle("active", !signingUp);
  document.getElementById("formEyebrow").textContent = signingUp ? "GET STARTED" : "WELCOME BACK";
  document.getElementById("formTitle").textContent = signingUp ? "Create your account" : "Log in to your account";
  document.getElementById("formSubtitle").textContent = signingUp ? "Enter your details below to get started." : "Use the email and password you registered with.";
  clearNotice();
}
signupTab.addEventListener("click", () => switchMode("signup"));
loginTab.addEventListener("click", () => switchMode("login"));
document.getElementById("switchToLogin").addEventListener("click", () => switchMode("login"));
document.getElementById("switchToSignup").addEventListener("click", () => switchMode("signup"));

document.querySelectorAll(".show-password").forEach(button => {
  button.addEventListener("click", () => {
    const field = document.getElementById(button.dataset.target);
    const visible = field.type === "password";
    field.type = visible ? "text" : "password";
    button.textContent = visible ? "Hide" : "Show";
    button.setAttribute("aria-label", visible ? "Hide password" : "Show password");
  });
});

function passwordScore(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}
document.getElementById("signupPassword").addEventListener("input", event => {
  const score = passwordScore(event.target.value);
  const labels = ["Not entered", "Weak", "Fair", "Good", "Strong"];
  const colors = ["#dce3ec", "#d45a4d", "#d18a28", "#4b9c75", "#16845b"];
  document.getElementById("strengthBar").style.width = `${score * 25}%`;
  document.getElementById("strengthBar").style.background = colors[score];
  document.getElementById("strengthText").textContent = `Password strength: ${labels[score]}`;
});

function setError(id, message) {
  document.getElementById(id).textContent = message;
}
function clearSignupErrors() {
  ["nameError", "signupEmailError", "passwordError", "confirmError", "termsError"].forEach(id => setError(id, ""));
}
function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function getAccount() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); }
  catch { return null; }
}

signupForm.addEventListener("submit", event => {
  event.preventDefault();
  clearNotice();
  clearSignupErrors();
  const name = document.getElementById("fullName").value.trim();
  const email = document.getElementById("signupEmail").value.trim().toLowerCase();
  const password = document.getElementById("signupPassword").value;
  const confirm = document.getElementById("confirmPassword").value;
  let okay = true;
  if (name.length < 2) { setError("nameError", "Please enter your full name."); okay = false; }
  if (!validEmail(email)) { setError("signupEmailError", "Enter a valid email address."); okay = false; }
  if (password.length < 8 || passwordScore(password) < 3) { setError("passwordError", "Use 8+ characters with upper/lowercase letters, a number and a symbol."); okay = false; }
  if (password !== confirm) { setError("confirmError", "The passwords do not match."); okay = false; }
  if (!document.getElementById("terms").checked) { setError("termsError", "Please agree before creating an account."); okay = false; }
  if (!okay) return;
  if (getAccount()?.email === email) { setError("signupEmailError", "An account with this email already exists in this browser."); return; }

  // DEMO ONLY: localStorage is not secure storage. Never store real passwords this way.
  const account = { name, email, password, createdAt: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(account));
  signupForm.reset();
  document.getElementById("strengthBar").style.width = "0";
  document.getElementById("strengthText").textContent = "Password strength: not entered";
  switchMode("login");
  showNotice("Your demo account has been created successfully. You can now log in.");
  document.getElementById("loginEmail").value = email;
});

loginForm.addEventListener("submit", event => {
  event.preventDefault();
  clearNotice();
  setError("loginEmailError", "");
  setError("loginPasswordError", "");
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const account = getAccount();
  if (!validEmail(email)) { setError("loginEmailError", "Enter a valid email address."); return; }
  if (!password) { setError("loginPasswordError", "Enter your password."); return; }
  if (!account || account.email !== email || account.password !== password) {
    showNotice("The email or password is incorrect, or no demo account exists in this browser.", "error");
    return;
  }
  openDashboard(account);
});

function openDashboard(account) {
  authView.classList.add("hidden");
  dashboard.classList.remove("hidden");
  document.getElementById("welcomeName").textContent = account.name.split(" ")[0];
  document.getElementById("profileName").textContent = account.name;
  document.getElementById("profileEmail").textContent = account.email;
  document.getElementById("avatar").textContent = account.name.trim().charAt(0).toUpperCase();
  document.getElementById("editName").value = account.name;
  document.getElementById("editEmail").value = account.email;
  }
document.getElementById("profileForm").addEventListener("submit", event => {
  event.preventDefault();
  const account = getAccount();
  const name = document.getElementById("editName").value.trim();
  if (!name || !account) return;
  account.name = name;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(account));
  openDashboard(account);
  alert("Profile updated in this browser demo.");
});
document.getElementById("logoutBtn").addEventListener("click", () => {
  dashboard.classList.add("hidden");
  authView.classList.remove("hidden");
  switchMode("login");
  document.getElementById("loginPassword").value = "";
});
document.getElementById("forgotBtn").addEventListener("click", () => {
  const email = document.getElementById("loginEmail").value.trim();
  if (!validEmail(email)) {
    showNotice("Enter your registered email address first. A real reset link requires a backend email service.", "error");
  } else {
    showNotice("Password reset is not included in this practical version. Please contact the project administrator if you forget your demo password.", "error");
  }
});
document.getElementById("termsLink").addEventListener("click", event => {
  event.preventDefault();
  alert("Demo terms: Use this practical responsibly. A real website should display its full privacy policy and terms before registration.");
});
