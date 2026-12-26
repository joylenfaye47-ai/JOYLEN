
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

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyCcVDwW4diCxEZRqetqmS9cSRj21_GiaHg",
  authDomain: "joylenfaye-9b318.firebaseapp.com",
  projectId: "joylenfaye-9b318",
  storageBucket: "joylenfaye-9b318.firebasestorage.app",
  messagingSenderId: "678309551666",
  appId: "1:678309551666:web:4b52ac1b6e16b62fd9e62b",
  measurementId: "G-Z75QBG20KH"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

const LANDING_PAGE =
  "https://sites.google.com/view/joylen-faye-n-sacol/home";

// HTML ELEMENTS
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

let currentMode = "signup";
let isLoading = false;

// MESSAGE HANDLER
function showMessage(message, type = "error") {
  messageBox.textContent = message;
  messageBox.className = `message show ${type}`;
}

function clearMessage() {
  messageBox.textContent = "";
  messageBox.className = "message";
}

// LOADING HANDLER
function setLoading(loading) {
  isLoading = loading;

  submitBtn.disabled = loading;
  googleBtn.disabled = loading;

  submitBtn.textContent = loading
    ? "PLEASE WAIT..."
    : currentMode === "signup"
      ? "CREATE ACCOUNT"
      : "SIGN IN";
}

// CHANGE SIGNUP / SIGNIN MODE
function setMode(mode) {
  currentMode = mode;
  clearMessage();

  const isSignup = mode === "signup";

  nameField.style.display = isSignup ? "block" : "none";
  confirmField.style.display = isSignup ? "block" : "none";

  nameInput.required = isSignup;
  confirmInput.required = isSignup;

  signupTab.classList.toggle("active", isSignup);
  signinTab.classList.toggle("active", !isSignup);

  formTitle.textContent = isSignup
    ? "Create your account"
    : "Welcome back";

  formSubtitle.textContent = isSignup
    ? "Join VISION EYEWEAR and discover a new perspective."
    : "Sign in to continue your VISION EYEWEAR experience.";

  switchText.firstChild.textContent = isSignup
    ? "Already have an account?"
    : "Don't have an account?";

  switchMode.textContent = isSignup ? "Sign in" : "Sign up";

  submitBtn.textContent = isSignup
    ? "CREATE ACCOUNT"
    : "SIGN IN";

  passwordInput.autocomplete = isSignup
    ? "new-password"
    : "current-password";

  confirmInput.value = "";
}

signupTab.addEventListener("click", () => setMode("signup"));
signinTab.addEventListener("click", () => setMode("signin"));

switchMode.addEventListener("click", () => {
  setMode(currentMode === "signup" ? "signin" : "signup");
});

// SHOW / HIDE PASSWORD
document.querySelectorAll(".toggle-password").forEach(button => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.target);

    if (!target) return;

    const show = target.type === "password";

    target.type = show ? "text" : "password";
    button.textContent = show ? "HIDE" : "SHOW";
  });
});

// FRIENDLY FIREBASE ERRORS
function getFriendlyError(error) {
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

    "auth/too-many-requests":
      "Too many attempts. Please wait a while and try again.",

    "auth/network-request-failed":
      "Network error. Please check your internet connection.",

    "auth/unauthorized-domain":
      "This website domain is not authorized in Firebase.",

    "auth/operation-not-allowed":
      "This sign-in method is not enabled in Firebase.",

    "auth/popup-blocked":
      "The sign-in window was blocked by your browser."
  };

  return errors[error.code] ||
    `Authentication failed: ${error.message || error.code || "Unknown error"}`;
}

// REDIRECT AFTER SUCCESSFUL AUTHENTICATION
function redirectToLandingPage() {
  showMessage("Authentication successful. Redirecting...", "success");

  setTimeout(() => {
    window.location.replace(LANDING_PAGE);
  }, 1200);
}

// EMAIL SIGNUP / SIGNIN
form.addEventListener("submit", async event => {
  event.preventDefault();

  if (isLoading) return;

  clearMessage();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const fullName = nameInput.value.trim();
  const confirmPassword = confirmInput.value;

  if (!email || !password) {
    showMessage("Please enter your email and password.");
    return;
  }

  if (currentMode === "signup") {
    if (!fullName) {
      showMessage("Please enter your full name.");
      return;
    }

    if (password.length < 6) {
      showMessage("Your password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Your passwords do not match.");
      return;
    }
  }

  setLoading(true);

  try {
    await setPersistence(auth, browserLocalPersistence);

    if (currentMode === "signup") {
      // CREATE A NEW FIREBASE AUTHENTICATION USER
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      // SAVE THE USER'S DISPLAY NAME
      await updateProfile(userCredential.user, {
        displayName: fullName
      });

      console.log("Firebase account created:", userCredential.user.uid);

      redirectToLandingPage();

    } else {
      // SIGN IN EXISTING USER
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      console.log("User signed in:", userCredential.user.uid);

      redirectToLandingPage();
    }

  } catch (error) {
    console.error("Authentication error:", error);

    showMessage(getFriendlyError(error));

    setLoading(false);
  }
});

// GOOGLE SIGN-IN
googleBtn.addEventListener("click", async () => {
  if (isLoading) return;

  clearMessage();
  setLoading(true);

  try {
    await setPersistence(auth, browserLocalPersistence);

    await signInWithRedirect(auth, googleProvider);

  } catch (error) {
    console.error("Google sign-in error:", error);

    showMessage(getFriendlyError(error));
    setLoading(false);
  }
});

// HANDLE GOOGLE REDIRECT RESULT
async function handleGoogleRedirect() {
  try {
    const result = await getRedirectResult(auth);

    if (result && result.user) {
      console.log("Google account authenticated:", result.user.uid);
      redirectToLandingPage();
    }

  } catch (error) {
    console.error("Google redirect error:", error);

    showMessage(getFriendlyError(error));
    setLoading(false);
  }
}

// INITIALIZE PAGE
async function initializeAuthPage() {
  setMode("signup");

  try {
    await setPersistence(auth, browserLocalPersistence);
    await handleGoogleRedirect();
  } catch (error) {
    console.error("Firebase initialization error:", error);
    showMessage(getFriendlyError(error));
  }
}

initializeAuthPage();
