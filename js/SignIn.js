const signinTab = document.getElementById("signinTab");
const signupTab = document.getElementById("signupTab");
const forgotBtn = document.getElementById("forgotBtn");
const submitBtn = document.getElementById("submitBtn");
const nameInput = document.getElementById("nameInput");
const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");
const signinExtras = document.getElementById("signinExtras");
const message = document.getElementById("message");
const alreadyAccount = document.getElementById("alreadyAccount");
const goLogin = document.getElementById("goLogin");

let currentPage = "signin";

function switchPage(page){
    currentPage = page;
    message.textContent = "";

    signinTab.classList.remove("bg-[var(--dark-blue)]", "text-white");
    signupTab.classList.remove("bg-[var(--dark-blue)]", "text-white");
    signinTab.classList.add("text-[var(--dark-blue)]");
    signupTab.classList.add("text-[var(--dark-blue)]");

    if(page == "signin"){
        signinTab.classList.add("bg-[var(--dark-blue)]", "text-white");
        nameInput.classList.add("hidden");
        signinExtras.classList.remove("hidden");
        alreadyAccount.classList.add("hidden");
        submitBtn.textContent = "Login";
        submitBtn.className = "w-full py-3 rounded-full bg-[var(--dark-blue)] text-white font-medium";
    }else if(page == "signup"){
        signupTab.classList.add("bg-[var(--dark-blue)]", "text-white");
        signinTab.classList.add("text-[var(--light-blue)]");
        nameInput.classList.remove("hidden");
        signinExtras.classList.add("hidden");
        alreadyAccount.classList.remove("hidden");
        submitBtn.textContent = "Create Account";
        submitBtn.className = "w-full mt-3 py-3 rounded-full bg-[var(--dark-blue)] text-white font-medium";
    }else if(page == "forgot"){
        nameInput.classList.add("hidden");
        signinExtras.classList.add("hidden");
        alreadyAccount.classList.add("hidden");
        submitBtn.textContent = "Reset Password";
        submitBtn.className = "w-full py-3 rounded-full bg-[var(--dark-blue)] text-white font-medium"
    }
}

// event listeners untuk tab
signinTab.addEventListener("click", () => switchPage("signin"));
signupTab.addEventListener("click", () => switchPage("signup"));
forgotBtn.addEventListener("click", () => switchPage("forgot"));
goLogin.addEventListener("click", () => switchPage("signin"));

submitBtn.addEventListener("click", () => {
    const name = nameInput.value;
    const email = emailInput.value;
    const password = passwordInput.value;

    if(currentPage == "signup"){
        if(!name || !email || !password){
            message.textContent = "Please fill all fields!";
            message.className = "mt-4 text-sm text-[var(--light gray)]";
            return;
        }
        localStorage.setItem("user", JSON.stringify({name, email, password}));
        message.textContent = "Account created! Please sign in.";
        message.className = "mt-4 text-sm text-[var(--accent-blue)]";
        switchPage("signin");
    }else if(currentPage == "signin"){
        const stored = JSON.parse(localStorage.getItem("user"));
        if(stored && stored.email === email && stored.password === password){
            message.textContent = `Welcome back, ${stored.name || "User"}!`;
            message.className = "mt-4 text-sm text-[var(--accent-blue)]";
        }else{
            message.textContent = "Invalid email or password!";
            message.className = "mt-4 text-sm text-red-500";
        }
    }else if(currentPage === "forgot"){
        const stored = JSON.parse(localStorage.getItem("user"));
        if(stored && stored.email === email){
            stored.password = password;
            localStorage.setItem("user", JSON.stringify(stored));
            message.textContent = "Password updated! Please Sign in";
            message.className = "mt-4 text-sm text-[var(--accent-blue)]";
            switchPage("signin");
        }else{
            message.textContent = "Email not found!";
            message.className = "mt-4 text-sm text-red-500";
        }
    }
});

document.getElementById("appleLogin").addEventListener("click", () => {
    alert("Sign in with Apple (simulation)");
});

document.getElementById("googleLogin").addEventListener("click", () => {
    alert("Sign in with Google (simulation)");
});