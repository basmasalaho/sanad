import React, { useState } from "react";
import styles from "../styles/AuthModal.module.css";
import LoginForm from "../components/auth/LoginForm";
import RegisterForm from "../components/auth/RegisterForm";
import VerificationForm from "../components/auth/VerificationForm";
import ForgotPasswordForm from "../components/auth/ForgotPasswordForm";
import logo from "../imgs/Logomark.svg";
export default function AuthPage() {
  // view: 'login' | 'register' | 'verify' | 'forgot'
  const [view, setView] = useState("login");
  const [userIdForOtp, setUserIdForOtp] = useState(null);
  const [prefType, setPrefType] = useState("individual"); // remember last type selection

  const openRegister = (type = "individual") => {
    setPrefType(type);
    setView("register");
  };

  const openLogin = (type = "individual") => {
    setPrefType(type);
    setView("login");
  };

  const openVerify = (user_id) => {
    setUserIdForOtp(user_id);
    setView("verify");
  };

  return (
    <div className={styles.pageWrapper} dir="rtl">
      <div className={styles.container}>
        <div className={styles.leftPanel}>
          <img src={logo} alt="logo" className={styles.logo} />
          <h1 className={styles.brand}>سند</h1>
          <p className={styles.subtitle}>
            تبرعك اليوم مهما كان بسيط يصنع فرقًا كبيرًا ويساهم في بناء مستقبل مليء بالأمل.
          </p>
           </div>

        <div className={styles.rightPanel}>
          {/* ✅ شلنا زر الإغلاق لأن الصفحة مش مودال */}
          {view === "login" && (
            <LoginForm
              onSwitch={() => openRegister(prefType)}
              openRegister={openRegister}
              onSuccess={() => openLogin()}
              defaultType={prefType}
              goToForgot={() => setView("forgot")}
            />
          )}

          {view === "register" && (
            <RegisterForm
              onSwitch={() => openLogin(prefType)}
              onNeedVerify={(user_id) => openVerify(user_id)}
              defaultType={prefType}
              openLogin={openLogin}
            />
          )}

          {view === "verify" && (
            <VerificationForm
              userId={userIdForOtp}
              onVerified={() => openLogin()}
              onBackToLogin={() => openLogin()}
            />
          )}

          {view === "forgot" && (
            <ForgotPasswordForm onBack={() => setView("login")} />
          )}
        </div>
      </div>
    </div>
  );
}
