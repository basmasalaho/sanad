import React, { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../imgs/Logomark.svg";
import styles from "../styles/Navbar.module.css";
import LoginModal from "./auth/LoginForm";

export default function Navbar() {
  const [showLogin, setShowLogin] = useState(false);

  return (
    <>
      <nav className={`${styles.navbar}`}>
        <div className="flex items-center space-x-2">
          <Link
            to="/dashboard"
            className={styles.dashboardButton}
          >
            لوحة التحكم
          </Link>
          <Link
            to="/auth"
          className={`${styles.loginButton}`}
         >
            تسجيل الدخول
          </Link>
           
        </div>
        <ul className={styles.navList}>
          <li><Link to="/">الصفحة الرئيسية</Link></li>
          <li><Link to="/about">عن المنصة</Link></li>
          <li><Link to="/projects">مشاريعنا</Link></li>
          <li><Link to="/contact">تواصل معنا</Link></li>
        </ul>
        <img src={logo} alt="logo" />
        <span className="font-semibold text-lg mr-16">تبرع</span>
      </nav>

      {/* 🔹 عرض المودال عند الضغط على تسجيل الدخول */}
      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onSwitch={() => {
            setShowLogin(false);
            // هون لاحقاً رح تضيف نافذة "إنشاء حساب"
          }}
        />
      )}
    </>
  );
}
