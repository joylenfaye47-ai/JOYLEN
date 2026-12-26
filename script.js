
// ==========================================
// VISION EYEWEAR — FIREBASE AUTHENTICATION
// ==========================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithRedirect,
  getRedirectResult,
  updateProfile,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// ==========================================
// FIREBASE CONFIGURATION
// ==========================================

const firebaseConfig = {
  apiKey: "AIzaSyCcVDwW4diCxEZRqetqmS9cSRj21_GiaHg",
  authDomain: "joylenfaye-9b318.firebaseapp.com",
  projectId: "joylenfaye-9b318",
  storageBucket: "joylenfaye-9b318.firebasestorage.app",
  messagingSenderId: "678309551666",
  appId: "1:678309551666:web:4b52ac1b6e16b62fd9e62b",
  measurementId: "G-Z75QBG20KH"
};

// ==========================================
// WEBSITE SETTINGS
// ==========================================

const LANDING_PAGE =
  "https://sites.google.com/view/joylen-faye-n-sacol/home";

// ==========================================
// INITIALIZE FIREBASE
// ==========================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

// ==========================================
// GET HTML ELEMENTS
// ==========================================

const elements = {
  form: document.getElementById("authForm"),

  name: document.getElementById("name"),
  email: document.getElementById("email"),
  password: document.getElementById("password"),
  confirmPassword: document.getElementById("confirmPassword"),

  nameField: document.getElementById("nameField"),
  confirmField: document.getElementById("confirmField"),

  signupTab: document.getElementById("signupTab"),
  signinTab: document.getElementById("signinTab"),

  title: document.getElementById("formTitle"),
  subtitle: document.getElementById("formSubtitle"),

  submit: document.getElementById("submitBtn"),
  google: document.getElementById("googleBtn"),

  switchText: document.getElementById("switchText"),
  switchMode: document.getElementById("switchMode"),

  message: document.getElementById("message")
};

// Check that the expected HTML elements exist.
const missingElements = Object.entries(elements)
  .filter(([, element]) => !element)
  .map(([name]) => name);

if (missingElements.length) {
  console.error(
    "VISION EYEWEAR: Missing HTML elements:",
    missingElements
  );
  throw new Error("Authentication page HTML is incomplete.");
}

// ==========================================
// APPLICATION STATE
// ==========================================

let currentMode = "signup";
let isLoading = false;

// ==========================================
// MESSAGE HANDLING
// ==========================================

function showMessage(message, type = "error") {
  elements.message.textContent = message;
  elements.message.className = `message show ${type}`;
}

function clearMessage() {
  elements.message.textContent = "";
  elements.message.className = "message";
}

// ==========================================
// LOADING STATE
// ==========================================

function setLoading(loading) {
  isLoading = loading;

  elements.submit.disabled = loading;
  elements.google.disabled = loading;

  elements.submit.textContent = loading
    ? "PLEASE WAIT..."
    : currentMode === "signup"
      ? "CREATE ACCOUNT"
      : "SIGN IN";

  elements.google.innerHTML = loading
    ? "CONNECTING TO GOOGLE..."
    : `<img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt=""> Continue with Google`;
}

// ==========================================
// SIGNUP / SIGNIN MODE
// ==========================================

function setMode(mode) {
  if (isLoading) return;

  currentMode = mode;

  const isSignup = mode === "signup";

  clearMessage();

  elements.nameField.hidden = !isSignup;
  elements.confirmField.hidden = !isSignup;

  elements.name.required = isSignup;
  elements.confirmPassword.required = isSignup;

  elements.signupTab.classList.toggle("active", isSignup);
  elements.signinTab.classList.toggle("active", !isSignup);

  elements.title.textContent = isSignup
    ? "Create Account"
    : "Welcome Back";

  elements.subtitle.textContent = isSignup
    ? "Discover a clearer perspective. Join the Vision community."
    : "Sign in to continue your Vision experience.";

  elements.submit.textContent = isSignup
    ? "CREATE ACCOUNT"
    : "SIGN IN";

  elements.switchText.firstChild.textContent = isSignup
    ? "Already have an account? "
    : "New to Vision Eyewear? ";

  elements.switchMode.textContent = isSignup
    ? "Sign in"
    : "Create account";
}

// ==========================================
// MODE BUTTONS
// ==========================================

elements.signupTab.addEventListener("click", () => {
  setMode("signup");
});

elements.signinTab.addEventListener("click", () => {
  setMode("signin");
});

elements.switchMode.addEventListener("click", () => {
  setMode(
    currentMode === "signup" ? "signin" : "signup"
  );
});

// ==========================================
// PASSWORD VISIBILITY
// ==========================================

document.querySelectorAll(".toggle-password").forEach(button => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);

    if (!input) return;

    const isVisible = input.type === "text";

    input.type = isVisible ? "password" : "text";
    button.textContent = isVisible ? "SHOW" : "HIDE";
  });
});

// ==========================================
// FIREBASE ERROR MESSAGES
// ==========================================

function getFriendlyError(error) {
  console.error("Authentication error:", error);

  const messages = {
    "auth/email-already-in-use":
      "This email is already registered. Please sign in instead.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password must contain at least 6 characters.",

    "auth/user-not-found":
      "No account was found. Please create an account first.",

    "auth/wrong-password":
      "Incorrect email or password. Please try again.",

    "auth/invalid-credential":
      "Your email or password is incorrect.",

    "auth/unauthorized-domain":
      "Your Vercel domain is not authorized in Firebase.",

    "auth/operation-not-allowed":
      "This authentication method is not enabled in Firebase.",

    "auth/network-request-failed":
      "Network error. Please check your connection.",

    "auth/too-many-requests":
      "Too many attempts. Please try again later.",

    "auth/account-exists-with-different-credential":
      "An account already exists with this email using another sign-in method.",

    "auth/invalid-api-key":
      "Firebase API configuration is invalid. Please check your settings.",

    "auth/web-storage-unsupported":
      "Your browser does not support the storage needed for sign-in.",

    "auth/operation-not-supported-in-this-environment":
      "Google sign-in is not supported in this browser environment."
  };

  return messages[error.code] ||
    "Something went wrong. Please try again.";
}

// ==========================================
// SUCCESSFUL AUTHENTICATION
// ==========================================

function redirectToLandingPage() {
  showMessage(
    "Authentication successful. Welcome to Vision Eyewear!",
    "success"
  );

  setTimeout(() => {
    window.location.replace(LANDING_PAGE);
  }, 1000);
}

// ==========================================
// EMAIL SIGNUP / SIGNIN
// ==========================================

elements.form.addEventListener("submit", async event => {
  event.preventDefault();

  if (isLoading) return;

  clearMessage();

  const email = elements.email.value.trim();
  const password = elements.password.value;
  const fullName = elements.name.value.trim();

  if (!email || !password) {
    showMessage("Please complete your email and password.");
    return;
  }

  if (currentMode === "signup") {
    if (!fullName) {
      showMessage("Please enter your full name.");
      return;
    }

    if (password.length < 6) {
      showMessage("Your password must have at least 6 characters.");
      return;
    }

    if (password !== elements.confirmPassword.value) {
      showMessage("Your passwords do not match.");
      return;
    }
  }

  setLoading(true);

  try {
    await setPersistence(auth, browserLocalPersistence);

    if (currentMode === "signup") {
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      await updateProfile(userCredential.user, {
        displayName: fullName
      });

    } else {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
    }

    redirectToLandingPage();

  } catch (error) {
    showMessage(getFriendlyError(error));
    setLoading(false);
  }
});

// ==========================================
// GOOGLE SIGN-IN
// REDIRECT METHOD
// ==========================================

elements.google.addEventListener("click", async () => {
  if (isLoading) return;

  clearMessage();
  setLoading(true);

  try {
    await setPersistence(auth, browserLocalPersistence);

    await signInWithRedirect(auth, googleProvider);

    // Browser navigates to Google for authentication.
    // Do not redirect manually here.

  } catch (error) {
    showMessage(getFriendlyError(error));
    setLoading(false);
  }
});

// ==========================================
// HANDLE GOOGLE REDIRECT RETURN
// ==========================================

async function handleGoogleRedirect() {
  try {
    const result = await getRedirectResult(auth);

    if (result && result.user) {
      redirectToLandingPage();
      return;
    }

  } catch (error) {
    showMessage(getFriendlyError(error));
  }

  setLoading(false);
}

// ==========================================
// INITIALIZE PAGE
// ==========================================

async function initializeAuthPage() {
  setMode("signup");

  // Wait for Firebase to finish checking the Google redirect.
  await handleGoogleRedirect();
}

initializeAuthPage();
