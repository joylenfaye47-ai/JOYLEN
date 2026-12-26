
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
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// =====================================
// FIREBASE CONFIGURATION
// =====================================

const firebaseConfig = {
  apiKey: "AIzaSyCcVDwW4diCxEZRqetqmS9cSRj21_GiaHg",
  authDomain: "joylenfaye-9b318.firebaseapp.com",
  projectId: "joylenfaye-9b318",
  storageBucket: "joylenfaye-9b318.firebasestorage.app",
  messagingSenderId: "678309551666",
  appId: "1:678309551666:web:4b52ac1b6e16b62fd9e62b",
  measurementId: "G-Z75QBG20KH"
};

// =====================================
// INITIALIZE FIREBASE
// =====================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});

// =====================================
// WEBSITE SETTINGS
// =====================================

const LANDING_PAGE =
  "https://sites.google.com/view/joylen-faye-n-sacol/home";

// =====================================
// HTML ELEMENTS
// =====================================

const el = {
  form: document.getElementById("authForm"),
  name: document.getElementById("name"),
  email: document.getElementById("email"),
  password: document.getElementById("password"),
  confirmPassword: document.getElementById("confirmPassword"),

  nameField: document.getElementById("nameField"),
  confirmField: document.getElementById("confirmField"),

  signupTab: document.getElementById("signupTab"),
  signinTab: document.getElementById("signinTab"),

  formTitle: document.getElementById("formTitle"),
  formSubtitle: document.getElementById("formSubtitle"),

  submitBtn: document.getElementById("submitBtn"),
  googleBtn: document.getElementById("googleBtn"),

  switchText: document.getElementById("switchText"),
  switchMode: document.getElementById("switchMode"),

  message: document.getElementById("message")
};

// Check that the HTML and JavaScript match.
for (const [key, element] of Object.entries(el)) {
  if (!element) {
    throw new Error(`Missing HTML element: ${key}`);
  }
}

// =====================================
// STATE
// =====================================

let currentMode = "signup";
let isLoading = false;

// =====================================
// MESSAGE
// =====================================

function showMessage(message, type = "info") {
  el.message.textContent = message;
  el.message.className = `message show ${type}`;
}

function clearMessage() {
  el.message.textContent = "";
  el.message.className = "message";
}

// =====================================
// LOADING
// =====================================

function setLoading(status, text = "") {
  isLoading = status;

  el.submitBtn.disabled = status;
  el.googleBtn.disabled = status;
  el.signupTab.disabled = status;
  el.signinTab.disabled = status;
  el.switchMode.disabled = status;

  if (status) {
    el.submitBtn.textContent = text || "PLEASE WAIT...";
  } else {
    el.submitBtn.textContent =
      currentMode === "signup" ? "CREATE ACCOUNT" : "SIGN IN";
  }
}

// =====================================
// SWITCH SIGNUP / SIGNIN
// =====================================

function setMode(mode) {
  currentMode = mode;
  clearMessage();

  const isSignup = mode === "signup";

  el.nameField.hidden = !isSignup;
  el.confirmField.hidden = !isSignup;

  el.name.required = isSignup;
  el.confirmPassword.required = isSignup;

  el.password.autocomplete = isSignup
    ? "new-password"
    : "current-password";

  el.signupTab.classList.toggle("active", isSignup);
  el.signinTab.classList.toggle("active", !isSignup);

  el.formTitle.textContent = isSignup
    ? "Create Account"
    : "Welcome Back";

  el.formSubtitle.textContent = isSignup
    ? "Create an account to get started."
    : "Sign in to continue to VISION EYEWEAR.";

  el.submitBtn.textContent = isSignup
    ? "CREATE ACCOUNT"
    : "SIGN IN";

  el.switchText.textContent = isSignup
    ? "Already have an account?"
    : "Don't have an account?";

  el.switchMode.textContent = isSignup
    ? "Sign In"
    : "Sign Up";

  el.form.reset();
}

el.signupTab.addEventListener("click", () => {
  if (!isLoading) setMode("signup");
});

el.signinTab.addEventListener("click", () => {
  if (!isLoading) setMode("signin");
});

el.switchMode.addEventListener("click", () => {
  if (!isLoading) {
    setMode(currentMode === "signup" ? "signin" : "signup");
  }
});

// =====================================
// PASSWORD VISIBILITY
// =====================================

document.querySelectorAll(".toggle-password").forEach(button => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);

    if (!input) return;

    const showPassword = input.type === "password";

    input.type = showPassword ? "text" : "password";
    button.textContent = showPassword ? "HIDE" : "SHOW";
  });
});

// =====================================
// FIREBASE ERROR MESSAGES
// =====================================

function getFriendlyError(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "This email already has an account. Please sign in instead.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Your password must contain at least 6 characters.";

    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password. Please try again.";

    case "auth/user-disabled":
      return "This account has been disabled.";

    case "auth/popup-blocked":
      return "The sign-in window was blocked. Please allow sign-in and try again.";

    case "auth/unauthorized-domain":
      return "This website domain is not authorized in Firebase.";

    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled in Firebase Authentication.";

    case "auth/network-request-failed":
      return "Network error. Check your internet connection.";

    case "auth/too-many-requests":
      return "Too many attempts. Please wait and try again.";

    case "auth/invalid-api-key":
      return "Firebase API key is invalid. Check your Firebase configuration.";

    default:
      return error.message || "Something went wrong. Please try again.";
  }
}

// =====================================
// REDIRECT AFTER AUTHENTICATION
// =====================================

function redirectToLanding() {
  showMessage("Authentication successful. Redirecting...", "success");

  setTimeout(() => {
    window.location.replace(LANDING_PAGE);
  }, 900);
}

// =====================================
// EMAIL SIGNUP / SIGNIN
// =====================================

el.form.addEventListener("submit", async event => {
  event.preventDefault();

  if (isLoading) return;

  clearMessage();

  const name = el.name.value.trim();
  const email = el.email.value.trim();
  const password = el.password.value;
  const confirmPassword = el.confirmPassword.value;

  if (!email || !password) {
    showMessage("Please complete your email and password.", "error");
    return;
  }

  if (currentMode === "signup") {
    if (!name) {
      showMessage("Please enter your full name.", "error");
      el.name.focus();
      return;
    }

    if (password.length < 6) {
      showMessage("Password must contain at least 6 characters.", "error");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Your passwords do not match.", "error");
      el.confirmPassword.focus();
      return;
    }
  }

  setLoading(true, currentMode === "signup"
    ? "CREATING ACCOUNT..."
    : "SIGNING IN..."
  );

  try {
    await setPersistence(auth, browserLocalPersistence);

    if (currentMode === "signup") {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      // Profile update is separate so a profile error
      // does not hide a successfully created account.
      try {
        await updateProfile(userCredential.user, {
          displayName: name
        });
      } catch (profileError) {
        console.error("Profile update error:", profileError);
      }

      console.log("Account created:", userCredential.user.uid);

      redirectToLanding();

    } else {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      console.log("User signed in:", userCredential.user.uid);

      redirectToLanding();
    }

  } catch (error) {
    console.error("Authentication error:", error);

    showMessage(getFriendlyError(error), "error");
    setLoading(false);
  }
});

// =====================================
// GOOGLE SIGN-IN
// =====================================

el.googleBtn.addEventListener("click", async () => {
  if (isLoading) return;

  clearMessage();
  setLoading(true, "CONNECTING TO GOOGLE...");

  try {
    await setPersistence(auth, browserLocalPersistence);

    await signInWithRedirect(auth, googleProvider);

  } catch (error) {
    console.error("Google sign-in error:", error);

    showMessage(getFriendlyError(error), "error");
    setLoading(false);
  }
});

// =====================================
// PROCESS GOOGLE REDIRECT RESULT
// =====================================

async function processGoogleRedirect() {
  try {
    const result = await getRedirectResult(auth);

    if (result && result.user) {
      console.log("Google sign-in successful:", result.user.uid);
      redirectToLanding();
    }

  } catch (error) {
    console.error("Google redirect error:", error);

    showMessage(getFriendlyError(error), "error");
    setLoading(false);
  }
}

// =====================================
// INITIALIZE AUTHENTICATION
// =====================================

async function initializeAuthentication() {
  try {
    setMode("signup");

    await setPersistence(auth, browserLocalPersistence);

    await processGoogleRedirect();

    console.log("VISION EYEWEAR Firebase initialized.");
    console.log("Firebase project:", auth.app.options.projectId);

  } catch (error) {
    console.error("Firebase initialization error:", error);
    showMessage(getFriendlyError(error), "error");
  }
}

initializeAuthentication();
