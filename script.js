
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  updateProfile,
  setPersistence,
  browserLocalPersistence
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

const LANDING_PAGE =
  "https://sites.google.com/view/joylen-faye-n-sacol/home";

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
provider.setCustomParameters({
  prompt: "select_account"
});

// ELEMENTS
const authForm = document.getElementById("authForm");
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
const switchModeBtn = document.getElementById("switchMode");
const messageBox = document.getElementById("message");

let mode = "signup";
let busy = false;

// MESSAGE
function showMessage(message, type = "error") {
  messageBox.textContent = message;
  messageBox.className = `message show ${type}`;
}

function clearMessage() {
  messageBox.textContent = "";
  messageBox.className = "message";
}

// LOADING
function setLoading(loading) {
  busy = loading;

  submitBtn.disabled = loading;
  googleBtn.disabled = loading;

  submitBtn.textContent = loading
    ? "PLEASE WAIT..."
    : mode === "signup"
      ? "CREATE ACCOUNT"
      : "SIGN IN";

  googleBtn.innerHTML = loading
    ? "CONNECTING TO GOOGLE..."
    : `<img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt=""> Continue with Google`;
}

// SWITCH SIGNUP / SIGNIN
function setMode(newMode) {
  if (busy) return;

  mode = newMode;
  clearMessage();

  const isSignup = mode === "signup";

  nameField.hidden = !isSignup;
  confirmField.hidden = !isSignup;

  nameInput.required = isSignup;
  confirmInput.required = isSignup;

  signupTab.classList.toggle("active", isSignup);
  signinTab.classList.toggle("active", !isSignup);

  formTitle.textContent = isSignup
    ? "Create Account"
    : "Welcome Back";

  formSubtitle.textContent = isSignup
    ? "Discover a clearer perspective. Join the Vision community."
    : "Sign in to continue your Vision experience.";

  submitBtn.textContent = isSignup
    ? "CREATE ACCOUNT"
    : "SIGN IN";

  switchText.firstChild.textContent = isSignup
    ? "Already have an account? "
    : "New to Vision Eyewear? ";

  switchModeBtn.textContent = isSignup
    ? "Sign in"
    : "Create account";
}

signupTab.addEventListener("click", () => setMode("signup"));
signinTab.addEventListener("click", () => setMode("signin"));

switchModeBtn.addEventListener("click", () => {
  setMode(mode === "signup" ? "signin" : "signup");
});

// SHOW / HIDE PASSWORD
document.querySelectorAll(".toggle-password").forEach(button => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);
    const showing = input.type === "text";

    input.type = showing ? "password" : "text";
    button.textContent = showing ? "SHOW" : "HIDE";
  });
});

// FRIENDLY FIREBASE ERRORS
function friendlyError(error) {
  console.error("Firebase error:", error);

  const errors = {
    "auth/email-already-in-use":
      "This email already has an account. Please sign in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password must contain at least 6 characters.",

    "auth/user-not-found":
      "No account was found. Please sign up first.",

    "auth/wrong-password":
      "Incorrect email or password.",

    "auth/invalid-credential":
      "Your email or password is incorrect.",

    "auth/unauthorized-domain":
      "Your Vercel domain is not authorized in Firebase.",

    "auth/operation-not-allowed":
      "Google or Email authentication is not enabled in Firebase.",

    "auth/network-request-failed":
      "Network error. Please check your internet connection.",

    "auth/too-many-requests":
      "Too many attempts. Please try again later.",

    "auth/account-exists-with-different-credential":
      "An account already exists with this email using another sign-in method.",

    "auth/invalid-api-key":
      "Your Firebase API key is invalid. Check your Firebase configuration."
  };

  return errors[error.code] ||
    `Sign-in failed: ${error.message || "Please try again."}`;
}

// SUCCESSFUL LOGIN
function redirectAfterLogin() {
  showMessage("Successfully signed in! Redirecting...", "success");

  setTimeout(() => {
    window.location.replace(LANDING_PAGE);
  }, 1000);
}

// EMAIL SIGNUP AND SIGNIN
authForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (busy) return;

  clearMessage();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const fullName = nameInput.value.trim();

  if (mode === "signup") {
    if (!fullName) {
      showMessage("Please enter your full name.");
      return;
    }

    if (password !== confirmInput.value) {
      showMessage("Your passwords do not match.");
      return;
    }

    if (password.length < 6) {
      showMessage("Password must contain at least 6 characters.");
      return;
    }
  }

  setLoading(true);

  try {
    await setPersistence(auth, browserLocalPersistence);

    if (mode === "signup") {
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(result.user, {
        displayName: fullName
      });

    } else {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
    }

    redirectAfterLogin();

  } catch (error) {
    showMessage(friendlyError(error));
    setLoading(false);
  }
});

// GOOGLE SIGN-IN USING REDIRECT
googleBtn.addEventListener("click", async () => {
  if (busy) return;

  clearMessage();
  setLoading(true);

  try {
    await setPersistence(auth, browserLocalPersistence);

    await signInWithRedirect(auth, provider);

  } catch (error) {
    showMessage(friendlyError(error));
    setLoading(false);
  }
});

// CHECK GOOGLE REDIRECT RESULT
async function checkGoogleRedirect() {
  try {
    const result = await getRedirectResult(auth);

    if (result && result.user) {
      redirectAfterLogin();
    }

  } catch (error) {
    setLoading(false);
    showMessage(friendlyError(error));
  }
}

// INITIALIZE
setMode("signup");
checkGoogleRedirect();
