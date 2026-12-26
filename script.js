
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
  apiKey: "AIzaSyCs0kx2971GvD38FBtm4x3Vj-dV2Tp0kEc",
  authDomain: "sacol-b1beb.firebaseapp.com",
  projectId: "sacol-b1beb",
  storageBucket: "sacol-b1beb.firebasestorage.app",
  messagingSenderId: "495995625911",
  appId: "1:495995625911:web:bc40ac3164420941c2c832",
  measurementId: "G-MFCD8K5PRS"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

/* =========================================
   REDIRECT DESTINATION
========================================= */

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
   VERIFY HTML ELEMENTS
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

if (missingElements.length) {
  console.error(
    "VISION EYEWEAR: Missing HTML elements:",
    missingElements
  );

  throw new Error(
    "Missing HTML elements: " + missingElements.join(", ")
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

  const disabled = loading || isRedirecting;

  submitBtn.disabled = disabled;
  googleBtn.disabled = disabled;
  signupTab.disabled = disabled;
  signinTab.disabled = disabled;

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
   SUCCESSFUL AUTHENTICATION
========================================= */

function redirectToLandingPage() {
  if (isRedirecting) return;

  isRedirecting = true;

  setLoading(false);

  showMessage(
    "Successfully authenticated! Redirecting...",
    "success"
  );

  console.log("VISION EYEWEAR authentication successful.");
  console.log("Redirecting to:", LANDING_PAGE);

  window.setTimeout(() => {
    window.location.replace(LANDING_PAGE);
  }, 700);
}

/* =========================================
   SWITCH SIGNUP / SIGNIN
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

  // Update the text without replacing the switch button.
  const switchLabel = isSignup
    ? "Already have an account? "
    : "Don't have an account? ";

  if (switchText.firstChild &&
      switchText.firstChild.nodeType === Node.TEXT_NODE) {
    switchText.firstChild.textContent = switchLabel;
  } else {
    switchText.insertBefore(
      document.createTextNode(switchLabel),
      switchText.firstChild
    );
  }

  switchMode.textContent = isSignup
    ? "Sign in"
    : "Create account";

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
    const target = document.getElementById(button.dataset.target);

    if (!target) return;

    const show = target.type === "password";

    target.type = show ? "text" : "password";
    button.textContent = show ? "HIDE" : "SHOW";

    button.setAttribute(
      "aria-label",
      show ? "Hide password" : "Show password"
    );
  });
});

/* =========================================
   FIREBASE ERROR HANDLING
========================================= */

function getFriendlyError(error) {
  console.error("Firebase error:", error);

  const errors = {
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
      "Too many attempts. Please wait and try again.",

    "auth/network-request-failed":
      "Network error. Please check your internet connection.",

    "auth/unauthorized-domain":
      "This Vercel domain is not authorized in Firebase.",

    "auth/operation-not-allowed":
      "This sign-in method is not enabled in Firebase.",

    "auth/popup-blocked":
      "Your browser blocked the authentication window.",

    "auth/popup-closed-by-user":
      "The Google sign-in window was closed.",

    "auth/cancelled-popup-request":
      "Another authentication request is already running.",

    "auth/web-storage-unsupported":
      "Your browser does not support the storage required for sign-in.",

    "auth/redirect-cancelled-by-user":
      "Google sign-in was cancelled.",

    "auth/redirect-operation-pending":
      "A Google sign-in request is already pending.",

    "auth/invalid-api-key":
      "The Firebase API key is invalid. Check your Firebase configuration."
  };

  return errors[error.code] ||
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

  if (!password || password.length < 6) {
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

    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    const user = userCredential.user;

    console.log("Account created:", user.uid);

    try {
      await updateProfile(user, {
        displayName: fullName
      });
    } catch (profileError) {
      console.warn("Profile update failed:", profileError);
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

    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    console.log("User signed in:", userCredential.user.uid);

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
   GOOGLE REDIRECT RESULT
========================================= */

async function checkGoogleRedirect() {
  try {
    const result = await getRedirectResult(auth);

    if (result && result.user) {
      console.log(
        "Google sign-in successful:",
        result.user.uid
      );

      redirectToLandingPage();
    }

  } catch (error) {
    console.error("Google redirect failed:", error);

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

    console.log("Authentication initialized successfully.");

  } catch (error) {
    console.error("Initialization error:", error);

    setLoading(false);
    showMessage(
      "Authentication could not initialize. " +
      getFriendlyError(error)
    );
  }
}

initializeAuthentication();
