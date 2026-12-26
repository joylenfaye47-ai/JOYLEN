
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  setPersistence,
  browserLocalPersistence,
  updateProfile,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

/* =========================================
   01. FIREBASE CONFIGURATION
========================================= */

const firebaseConfig = {
  apiKey: "AIzaSyCcVDwW4diCxEZRqetqmS9cSRj21_GiaHg",
  authDomain: "joylenfaye-9b318.firebaseapp.com",
  projectId: "joylenfaye-9b318",
  storageBucket: "joylenfaye-9b318.firebasestorage.app",
  messagingSenderId: "678309551666",
  appId: "1:678309551666:web:4b52ac1b6e16b62fd9e62b",
  measurementId: "G-Z75QBG20KH"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});

/* =========================================
   02. CONFIGURATION
========================================= */

const LANDING_PAGE =
  "https://sites.google.com/view/joylen-faye-n-sacol/home";

const REDIRECT_DELAY = 800;

/* =========================================
   03. DOM ELEMENTS
========================================= */

const $ = id => document.getElementById(id);

const el = {
  form: $("authForm"),
  name: $("name"),
  email: $("email"),
  password: $("password"),
  confirmPassword: $("confirmPassword"),

  nameField: $("nameField"),
  confirmField: $("confirmField"),

  signupTab: $("signupTab"),
  signinTab: $("signinTab"),

  title: $("formTitle"),
  subtitle: $("formSubtitle"),

  submit: $("submitBtn"),
  google: $("googleBtn"),

  switchText: $("switchText"),
  switchMode: $("switchMode"),

  message: $("message")
};

/* =========================================
   04. VERIFY HTML
========================================= */

const missingElements = Object.entries(el)
  .filter(([, value]) => !value)
  .map(([key]) => key);

if (missingElements.length) {
  console.error("Missing HTML elements:", missingElements);
  throw new Error("HTML elements missing: " + missingElements.join(", "));
}

/* =========================================
   05. APPLICATION STATE
========================================= */

let currentMode = "signup";
let isLoading = false;
let isRedirecting = false;

/* =========================================
   06. MESSAGE SYSTEM
========================================= */

function showMessage(message, type = "error") {
  el.message.textContent = message;
  el.message.className = `message show ${type}`;
  el.message.setAttribute("role", "status");
  el.message.setAttribute("aria-live", "polite");
}

function clearMessage() {
  el.message.textContent = "";
  el.message.className = "message";
}

/* =========================================
   07. LOADING SYSTEM
========================================= */

function setLoading(loading, label = "") {
  isLoading = loading;

  const disabled = loading || isRedirecting;

  el.submit.disabled = disabled;
  el.google.disabled = disabled;
  el.signupTab.disabled = disabled;
  el.signinTab.disabled = disabled;

  if (loading) {
    el.submit.textContent = label || "PLEASE WAIT...";
  } else if (!isRedirecting) {
    el.submit.textContent =
      currentMode === "signup" ? "CREATE ACCOUNT" : "SIGN IN";
  }
}

/* =========================================
   08. REDIRECT SYSTEM
========================================= */

function redirectToLandingPage() {
  if (isRedirecting) return;

  isRedirecting = true;

  setLoading(false);

  el.submit.disabled = true;
  el.google.disabled = true;

  showMessage(
    "Authentication successful! Redirecting...",
    "success"
  );

  console.log("Authenticated successfully.");
  console.log("Firebase project:", firebaseConfig.projectId);

  window.setTimeout(() => {
    window.location.replace(LANDING_PAGE);
  }, REDIRECT_DELAY);
}

/* =========================================
   09. SIGNUP / SIGNIN MODE
========================================= */

function setMode(mode) {
  if (isLoading || isRedirecting) return;

  currentMode = mode;

  const signup = mode === "signup";

  clearMessage();

  el.signupTab.classList.toggle("active", signup);
  el.signinTab.classList.toggle("active", !signup);

  el.signupTab.setAttribute("aria-pressed", String(signup));
  el.signinTab.setAttribute("aria-pressed", String(!signup));

  el.nameField.hidden = !signup;
  el.confirmField.hidden = !signup;

  el.name.required = signup;
  el.confirmPassword.required = signup;

  el.password.autocomplete = signup
    ? "new-password"
    : "current-password";

  el.title.textContent = signup
    ? "Create your account"
    : "Welcome back";

  el.subtitle.textContent = signup
    ? "Join VISION EYEWEAR and discover a new perspective."
    : "Sign in to continue your VISION EYEWEAR experience.";

  el.submit.textContent = signup
    ? "CREATE ACCOUNT"
    : "SIGN IN";

  const label = signup
    ? "Already have an account? "
    : "Don't have an account? ";

  if (
    el.switchText.firstChild &&
    el.switchText.firstChild.nodeType === Node.TEXT_NODE
  ) {
    el.switchText.firstChild.textContent = label;
  } else {
    el.switchText.insertBefore(
      document.createTextNode(label),
      el.switchText.firstChild
    );
  }

  el.switchMode.textContent = signup
    ? "Sign in"
    : "Create account";

  el.confirmPassword.value = "";
}

el.signupTab.addEventListener("click", () => setMode("signup"));
el.signinTab.addEventListener("click", () => setMode("signin"));

el.switchMode.addEventListener("click", () => {
  setMode(currentMode === "signup" ? "signin" : "signup");
});

/* =========================================
   10. PASSWORD VISIBILITY
========================================= */

document.querySelectorAll(".toggle-password").forEach(button => {
  button.addEventListener("click", () => {
    const target = $(button.dataset.target);

    if (!target) return;

    const visible = target.type === "password";

    target.type = visible ? "text" : "password";
    button.textContent = visible ? "HIDE" : "SHOW";

    button.setAttribute(
      "aria-label",
      visible ? "Hide password" : "Show password"
    );
  });
});

/* =========================================
   11. FIREBASE ERROR HANDLING
========================================= */

function getFriendlyError(error) {
  console.error("Firebase error:", error);

  const errors = {
    "auth/email-already-in-use":
      "This email is already registered. Please sign in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Password must contain at least 6 characters.",

    "auth/user-not-found":
      "No account found with this email address.",

    "auth/wrong-password":
      "Incorrect password. Please try again.",

    "auth/invalid-credential":
      "Incorrect email or password.",

    "auth/invalid-login-credentials":
      "Incorrect email or password.",

    "auth/user-disabled":
      "This account has been disabled.",

    "auth/too-many-requests":
      "Too many attempts. Please try again later.",

    "auth/network-request-failed":
      "Network error. Check your internet connection.",

    "auth/unauthorized-domain":
      "Your Vercel domain is not authorized in Firebase.",

    "auth/operation-not-allowed":
      "This sign-in method is not enabled in Firebase.",

    "auth/invalid-api-key":
      "Invalid Firebase API key. Check your configuration.",

    "auth/web-storage-unsupported":
      "Browser storage is unavailable.",

    "auth/redirect-operation-pending":
      "A Google sign-in request is already pending."
  };

  return errors[error.code] ||
    error.message ||
    "Something went wrong. Please try again.";
}

/* =========================================
   12. VALIDATION
========================================= */

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validateSignup() {
  const name = el.name.value.trim();
  const email = el.email.value.trim();
  const password = el.password.value;
  const confirm = el.confirmPassword.value;

  if (!name) {
    showMessage("Please enter your full name.");
    el.name.focus();
    return false;
  }

  if (!validEmail(email)) {
    showMessage("Please enter a valid email address.");
    el.email.focus();
    return false;
  }

  if (password.length < 6) {
    showMessage("Password must contain at least 6 characters.");
    el.password.focus();
    return false;
  }

  if (password !== confirm) {
    showMessage("Your passwords do not match.");
    el.confirmPassword.focus();
    return false;
  }

  return true;
}

function validateSignin() {
  if (!validEmail(el.email.value.trim())) {
    showMessage("Please enter a valid email address.");
    el.email.focus();
    return false;
  }

  if (!el.password.value) {
    showMessage("Please enter your password.");
    el.password.focus();
    return false;
  }

  return true;
}

/* =========================================
   13. EMAIL SIGN UP
========================================= */

async function handleSignup() {
  if (!validateSignup()) return;

  try {
    setLoading(true, "CREATING ACCOUNT...");
    clearMessage();

    const credential = await createUserWithEmailAndPassword(
      auth,
      el.email.value.trim(),
      el.password.value
    );

    await updateProfile(credential.user, {
      displayName: el.name.value.trim()
    });

    console.log("Account created:", credential.user.uid);

    redirectToLandingPage();

  } catch (error) {
    setLoading(false);
    showMessage(getFriendlyError(error));
  }
}

/* =========================================
   14. EMAIL SIGN IN
========================================= */

async function handleSignin() {
  if (!validateSignin()) return;

  try {
    setLoading(true, "SIGNING IN...");
    clearMessage();

    const credential = await signInWithEmailAndPassword(
      auth,
      el.email.value.trim(),
      el.password.value
    );

    console.log("Signed in:", credential.user.uid);

    redirectToLandingPage();

  } catch (error) {
    setLoading(false);
    showMessage(getFriendlyError(error));
  }
}

/* =========================================
   15. FORM SUBMISSION
========================================= */

el.form.addEventListener("submit", async event => {
  event.preventDefault();

  if (isLoading || isRedirecting) return;

  if (currentMode === "signup") {
    await handleSignup();
  } else {
    await handleSignin();
  }
});

/* =========================================
   16. GOOGLE SIGN IN
========================================= */

el.google.addEventListener("click", async () => {
  if (isLoading || isRedirecting) return;

  try {
    setLoading(true, "CONNECTING TO GOOGLE...");
    clearMessage();

    showMessage(
      "Connecting to Google securely...",
      "success"
    );

    await signInWithRedirect(auth, googleProvider);

  } catch (error) {
    setLoading(false);
    showMessage(getFriendlyError(error));
  }
});

/* =========================================
   17. GOOGLE REDIRECT RESULT
========================================= */

async function processGoogleRedirect() {
  try {
    const result = await getRedirectResult(auth);

    if (result?.user) {
      console.log("Google sign-in successful:", result.user.uid);

      redirectToLandingPage();
      return true;
    }

    return false;

  } catch (error) {
    console.error("Google redirect failed:", error);

    setLoading(false);
    showMessage(getFriendlyError(error));

    return false;
  }
}

/* =========================================
   18. INITIALIZE AUTHENTICATION
========================================= */

async function initializeAuthentication() {
  try {
    console.log("VISION EYEWEAR starting...");
    console.log("Firebase project:", firebaseConfig.projectId);

    await setPersistence(auth, browserLocalPersistence);

    setMode("signup");

    const redirectCompleted = await processGoogleRedirect();

    if (redirectCompleted) return;

    onAuthStateChanged(auth, user => {
      if (user) {
        console.log("Active Firebase session:", user.uid);
      } else {
        console.log("No active Firebase session.");
      }
    });

    console.log("Authentication initialized successfully.");

  } catch (error) {
    console.error("Initialization error:", error);

    setLoading(false);
    showMessage(getFriendlyError(error));
  }
}

/* =========================================
   19. START APPLICATION
========================================= */

initializeAuthentication();
