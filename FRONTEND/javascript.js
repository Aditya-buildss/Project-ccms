
/* ─────────────────────────────────────────
   NAVIGATION
───────────────────────────────────────── */
function showLogin(){
    setActive("loginForm");
    document.getElementById("topButtons").classList.remove("hidden-btns");
    document.getElementById("formContainer").style.height = "350px";
    resetForgot();
}

function showRegister(){

    setActive("registerForm");

    document.getElementById("topButtons")
    .classList.remove("hidden-btns");

    hideMsg("messageBox");

    const container =document.getElementById("formContainer");

    /* smooth container expansion */
    container.style.height = "620px";

    /* add delayed appearance */
    const registerForm =document.getElementById("registerForm");

    registerForm.style.transition ="all 2s ease";
}

function showForgot(){
    setActive("forgotForm");
    document.getElementById("topButtons").classList.add("hidden-btns");
    document.getElementById("formContainer").style.height = "320px";
}

function setActive(id){
    document.querySelectorAll(".form").forEach(f => f.classList.remove("active"));
    document.getElementById(id).classList.add("active");
}

/* ─────────────────────────────────────────
   REGISTER: PASSWORD VALIDATION
───────────────────────────────────────── */
function validatePassword(event){
    event.preventDefault();

    let password        = document.getElementById("password").value;
    let confirmPassword = document.getElementById("confirmPassword").value;
    let messageBox      = document.getElementById("messageBox");

    messageBox.style.display = "block";
    document.getElementById("formContainer").style.height = "650px";

    if(password.length < 6){
        showMsg(messageBox, "Password must be at least 6 characters long!", "error");
        return;
    }

    if(password !== confirmPassword){
        showMsg(messageBox, "Passwords do not match!", "error");
        return;
    }

    showMsg(messageBox, "Account created successfully!", "success");
}

/* ─────────────────────────────────────────
   FORGOT PASSWORD STATE
───────────────────────────────────────── */
let generatedOtp   = "";
let countdownTimer = null;

function resetForgot(){
    goToStep(1);
    document.getElementById("fpEmail").value = "";
    document.querySelectorAll(".otp-digit").forEach(i => i.value = "");
    document.getElementById("newPassword").value        = "";
    document.getElementById("newConfirmPassword").value = "";
    hideMsg("fpMsg1"); hideMsg("fpMsg2"); hideMsg("fpMsg3");
    clearInterval(countdownTimer);
    document.getElementById("countdown").textContent = "";
    document.getElementById("sendOtpBtn").disabled = false;
    document.getElementById("resendLink").style.opacity = "1";
    document.getElementById("resendLink").style.pointerEvents = "auto";
}

function goToStep(n){
    document.querySelectorAll(".fp-step").forEach(s => s.classList.remove("active"));
    document.getElementById("fpStep"+n).classList.add("active");

    const heights = { 1: 350, 2: 400, 3: 300 };
    document.getElementById("formContainer").style.height = (heights[n] || 320) + "px";
}

/* ─────────────────────────────────────────
   STEP 1 : SEND OTP
───────────────────────────────────────── */
function sendOtp(){
    const email = document.getElementById("fpEmail").value.trim();

    if(!email || !email.includes("@")){
        showMsg("fpMsg1", "Please enter a valid email address.", "error");
        return;
    }

    hideMsg("fpMsg1");

    /* Generate 4-digit OTP (simulated) */
    generatedOtp = String(Math.floor(1000 + Math.random() * 9000));

    /* In a real app you'd POST to your server here.
       For demo we log it to the console. */
    console.log("Demo OTP:", generatedOtp);

    showMsg("fpMsg1", "OTP sent! (Check console for demo code)", "success");

    document.getElementById("fpSentTo").textContent =
        "A 4-digit code was sent to " + email;

    /* Lock button briefly */
    const btn = document.getElementById("sendOtpBtn");
    btn.disabled = true;

    setTimeout(() => {
        goToStep(2);
        startCountdown(60);
    }, 800);
}

function resendOtp(){
    const link = document.getElementById("resendLink");
    if(link.style.opacity === "0.4") return;

    generatedOtp = String(Math.floor(1000 + Math.random() * 9000));
    console.log("Resent OTP:", generatedOtp);

    document.querySelectorAll(".otp-digit").forEach(i => i.value = "");
    hideMsg("fpMsg2");

    showMsg("fpMsg2", "A new code has been sent.", "success");
    startCountdown(60);
}

/* ─────────────────────────────────────────
   OTP BOXES: auto-focus next
───────────────────────────────────────── */
function otpNext(el, idx){
    el.value = el.value.replace(/\D/g,"");       /* digits only */
    const boxes = document.querySelectorAll(".otp-digit");
    if(el.value && idx < 3) boxes[idx+1].focus();
}

/* ─────────────────────────────────────────
   STEP 2 : VERIFY OTP
───────────────────────────────────────── */
function verifyOtp(){
    const digits = [...document.querySelectorAll(".otp-digit")].map(i => i.value).join("");

    if(digits.length < 4){
        showMsg("fpMsg2", "Please enter all 4 digits.", "error");
        return;
    }

    if(digits !== generatedOtp){
        showMsg("fpMsg2", "Incorrect code. Please try again.", "error");
        return;
    }

    clearInterval(countdownTimer);
    document.getElementById("countdown").textContent = "";
    showMsg("fpMsg2", "Code verified!", "success");

    setTimeout(() => goToStep(3), 700);
}

/* ─────────────────────────────────────────
   STEP 3 : RESET PASSWORD
───────────────────────────────────────── */
function resetPassword(){
    const np  = document.getElementById("newPassword").value;
    const ncp = document.getElementById("newConfirmPassword").value;

    if(np.length < 6){
        showMsg("fpMsg3", "Password must be at least 6 characters.", "error");
        return;
    }

    if(np !== ncp){
        showMsg("fpMsg3", "Passwords do not match!", "error");
        return;
    }

    showMsg("fpMsg3", "Password reset successfully! Redirecting…", "success");

    setTimeout(() => showLogin(), 1800);
}

/* ─────────────────────────────────────────
   COUNTDOWN TIMER
───────────────────────────────────────── */
function startCountdown(seconds){
    clearInterval(countdownTimer);
    const el    = document.getElementById("countdown");
    const link  = document.getElementById("resendLink");

    link.style.opacity       = "0.4";
    link.style.pointerEvents = "none";

    let remaining = seconds;
    el.textContent = "Resend code in " + remaining + "s";

    countdownTimer = setInterval(() => {
        remaining--;
        if(remaining <= 0){
            clearInterval(countdownTimer);
            el.textContent           = "";
            link.style.opacity       = "1";
            link.style.pointerEvents = "auto";
        } else {
            el.textContent = "Resend code in " + remaining + "s";
        }
    }, 1000);
}

/* ─────────────────────────────────────────
   MESSAGE HELPER
───────────────────────────────────────── */
function showMsg(elOrId, text, type){
    const el = typeof elOrId === "string"
        ? document.getElementById(elOrId)
        : elOrId;

    el.style.display = "block";
    el.innerHTML     = text;

    if(type === "error"){
        el.style.background = "rgba(255,0,0,0.12)";
        el.style.border     = "1px solid rgba(255,0,0,0.4)";
        el.style.color      = "#ff8080";
    } else {
        el.style.background = "rgba(0,255,170,0.10)";
        el.style.border     = "1px solid rgba(0,255,170,0.35)";
        el.style.color      = "#7fffd4";
    }
}

function hideMsg(id){
    const el = document.getElementById(id);
    if(el) el.style.display = "none";
}

