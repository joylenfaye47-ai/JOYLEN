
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

/* =========================================
   FIREBASE CONFIGURATION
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

const LANDING_PAGE =
  "https://sites.google.com/view/joylen-faye-n-sacol/home";

/* =========================================
   DOM ELEMENTS
========================================= */

const form = document.getElementById("authForm");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirmPassword");

const nameField = document.getElementById("nameField");
const confirmField = document.getElementById("confirmField");

const signupTab = document.getElementById("signupTab");
const signinTab = document.getElementById("signinTab");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");

const switchText = document.getElementById("switchText");
const switchMode = document.getElementById("switchMode");

const messageBox = document.getElementById("message");

/* =========================================
   CHECK REQUIRED HTML ELEMENTS
========================================= */

const requiredElements = {
  authForm: form,
  name: nameInput,
  email: emailInput,
  password: passwordInput,
  confirmPassword: confirmInput,
  nameField,
  confirmField,
  signupTab,
  signinTab,
  formTitle,
  formSubtitle,
  submitBtn,
  googleBtn,
  switchText,
  switchMode,
  message: messageBox
};

const missingElements = Object.entries(requiredElements)
  .filter(([, element]) => !element)
  .map(([name]) => name);

if (missingElements.length > 0) {
  console.error(
    "VISION EYEWEAR: Missing HTML elements:",
    missingElements
  );

  throw new Error(
    "Authentication cannot start. Missing HTML elements: " +
    missingElements.join(", ")
  );
}

/* =========================================
   APPLICATION STATE
========================================= */

let currentMode = "signup";
let isLoading = false;
let isRedirecting = false;

/* =========================================
   MESSAGE HANDLER
========================================= */

function showMessage(message, type = "error") {
  messageBox.textContent = message;
  messageBox.className = `message show ${type}`;
}

function clearMessage() {
  messageBox.textContent = "";
  messageBox.className = "message";
}

/* =========================================
   LOADING HANDLER
========================================= */

function setLoading(loading, text = "") {
  isLoading = loading;

  submitBtn.disabled = loading || isRedirecting;
  googleBtn.disabled = loading || isRedirecting;
  signupTab.disabled = loading || isRedirecting;
  signinTab.disabled = loading || isRedirecting;

  if (loading) {
    submitBtn.textContent = text || "PLEASE WAIT...";
  } else if (!isRedirecting) {
    submitBtn.textContent =
      currentMode === "signup"
        ? "CREATE ACCOUNT"
        : "SIGN IN";
  }
}

/* =========================================
   REDIRECT AFTER SUCCESSFUL AUTHENTICATION
========================================= */

function redirectToLandingPage() {
  if (isRedirecting) return;

  isRedirecting = true;

  setLoading(false);

  submitBtn.disabled = true;
  googleBtn.disabled = true;
  signupTab.disabled = true;
  signinTab.disabled = true;

  showMessage(
    "Authentication successful! Redirecting you to VISION EYEWEAR...",
    "success"
  );

  console.log("Authentication successful.");
  console.log("Redirect destination:", LANDING_PAGE);

  // Navigate after a short delay so the success message can appear.
  window.setTimeout(() => {
    window.location.replace(LANDING_PAGE);
  }, 900);
}

/* =========================================
   SWITCH SIGNUP / SIGNIN MODE
========================================= */

function setMode(mode) {
  if (isLoading || isRedirecting) return;

  currentMode = mode;
  clearMessage();

  const isSignup = mode === "signup";

  signupTab.classList.toggle("active", isSignup);
  signinTab.classList.toggle("active", !isSignup);

  signupTab.setAttribute("aria-pressed", String(isSignup));
  signinTab.setAttribute("aria-pressed", String(!isSignup));

  nameField.style.display = isSignup ? "block" : "none";
  confirmField.style.display = isSignup ? "block" : "none";

  nameInput.required = isSignup;
  confirmInput.required = isSignup;

  passwordInput.autocomplete = isSignup
    ? "new-password"
    : "current-password";

  formTitle.textContent = isSignup
    ? "Create your account"
    : "Welcome back";

  formSubtitle.textContent = isSignup
    ? "Join VISION EYEWEAR and discover a new perspective."
    : "Sign in to continue your VISION EYEWEAR experience.";

  submitBtn.textContent = isSignup
    ? "CREATE ACCOUNT"
    : "SIGN IN";

  switchText.childNodes[0].textContent = isSignup
    ? "Already have an account? "
    : "Don't have an account? ";

  switchMode.textContent = isSignup
    ? "Sign in"
    : "Create account";

  // Clear password confirmation when changing modes.
  confirmInput.value = "";
}

signupTab.addEventListener("click", () => {
  setMode("signup");
});

signinTab.addEventListener("click", () => {
  setMode("signin");
});

switchMode.addEventListener("click", () => {
  setMode(currentMode === "signup" ? "signin" : "signup");
});

/* =========================================
   PASSWORD VISIBILITY
========================================= */

document.querySelectorAll(".toggle-password").forEach(button => {
  button.addEventListener("click", () => {
    const targetId = button.dataset.target;
    const target = document.getElementById(targetId);

    if (!target) return;

    const showPassword = target.type === "password";

    target.type = showPassword ? "text" : "password";
    button.textContent = showPassword ? "HIDE" : "SHOW";

    button.setAttribute(
      "aria-label",
      showPassword ? "Hide password" : "Show password"
    );
  });
});

/* =========================================
   FIREBASE ERROR MESSAGES
========================================= */

function getFriendlyError(error) {
  console.error("Firebase authentication error:", error);

  const errorMessages = {
    "auth/email-already-in-use":
      "This email already has an account. Please sign in instead.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password must contain at least 6 characters.",

    "auth/user-not-found":
      "No account was found with this email address.",

    "auth/wrong-password":
      "Incorrect password. Please try again.",

    "auth/invalid-credential":
      "Incorrect email or password. Please check your details.",

    "auth/invalid-login-credentials":
      "Incorrect email or password. Please check your details.",

    "auth/user-disabled":
      "This account has been disabled.",

    "auth/too-many-requests":
      "Too many attempts. Please wait a moment and try again.",

    "auth/network-request-failed":
      "Network error. Please check your internet connection.",

    "auth/unauthorized-domain":
      "This website domain is not authorized in Firebase Authentication.",

    "auth/operation-not-allowed":
      "This sign-in method is not enabled in Firebase Authentication.",

    "auth/popup-blocked":
      "Your browser blocked the authentication window.",

    "auth/popup-closed-by-user":
      "The Google sign-in window was closed before completion.",

    "auth/cancelled-popup-request":
      "Another sign-in request is already in progress."
  };

  return errorMessages[error.code] ||
    error.message ||
    "Something went wrong. Please try again.";
}

/* =========================================
   EMAIL SIGNUP
========================================= */

async function handleSignup() {
  const fullName = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmInput.value;

  if (!fullName) {
    showMessage("Please enter your full name.");
    nameInput.focus();
    return;
  }

  if (!email) {
    showMessage("Please enter your email address.");
    emailInput.focus();
    return;
  }

  if (!password) {
    showMessage("Please enter your password.");
    passwordInput.focus();
    return;
  }

  if (password.length < 6) {
    showMessage("Your password must contain at least 6 characters.");
    passwordInput.focus();
    return;
  }

  if (password !== confirmPassword) {
    showMessage("Your passwords do not match.");
    confirmInput.focus();
    return;
  }

  try {
    setLoading(true, "CREATING ACCOUNT...");
    clearMessage();

    await setPersistence(auth, browserLocalPersistence);

    const userCredential =
      await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

    const user = userCredential.user;

    console.log("Firebase account created:", user.uid);

    // Profile update is separate so a profile error
    // cannot prevent redirecting after account creation.
    try {
      await updateProfile(user, {
        displayName: fullName
      });

      console.log("User profile updated.");
    } catch (profileError) {
      console.warn(
        "Account created, but profile name was not updated:",
        profileError
      );
    }

    redirectToLandingPage();

  } catch (error) {
    setLoading(false);
    showMessage(getFriendlyError(error));
  }
}

/* =========================================
   EMAIL SIGN IN
========================================= */

async function handleSignin() {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email) {
    showMessage("Please enter your email address.");
    emailInput.focus();
    return;
  }

  if (!password) {
    showMessage("Please enter your password.");
    passwordInput.focus();
    return;
  }

  try {
    setLoading(true, "SIGNING IN...");
    clearMessage();

    await setPersistence(auth, browserLocalPersistence);

    const userCredential =
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

    console.log(
      "User signed in:",
      userCredential.user.uid
    );

    redirectToLandingPage();

  } catch (error) {
    setLoading(false);
    showMessage(getFriendlyError(error));
  }
}

/* =========================================
   FORM SUBMISSION
========================================= */

form.addEventListener("submit", async event => {
  event.preventDefault();

  if (isLoading || isRedirecting) return;

  if (currentMode === "signup") {
    await handleSignup();
  } else {
    await handleSignin();
  }
});

/* =========================================
   GOOGLE SIGN IN
========================================= */

googleBtn.addEventListener("click", async () => {
  if (isLoading || isRedirecting) return;

  try {
    setLoading(true);
    submitBtn.textContent = "PLEASE WAIT...";

    clearMessage();

    await setPersistence(auth, browserLocalPersistence);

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
   HANDLE GOOGLE REDIRECT RESULT
========================================= */

async function checkGoogleRedirect() {
  try {
    const result = await getRedirectResult(auth);

    if (result && result.user) {
      console.log(
        "Google authentication successful:",
        result.user.uid
      );

      redirectToLandingPage();
    }

  } catch (error) {
    console.error("Google redirect error:", error);

    setLoading(false);
    showMessage(getFriendlyError(error));
  }
}

/* =========================================
   INITIALIZE AUTHENTICATION
========================================= */

async function initializeAuthentication() {
  try {
    console.log("VISION EYEWEAR authentication starting...");

    await setPersistence(auth, browserLocalPersistence);

    setMode("signup");

    await checkGoogleRedirect();

    console.log("VISION EYEWEAR authentication initialized.");

  } catch (error) {
    console.error("Authentication initialization error:", error);

    setLoading(false);
    showMessage(
      "Authentication could not initialize. " +
      getFriendlyError(error)
    );
  }
}

initializeAuthentication();
