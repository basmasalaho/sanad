import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../imgs/Logomark.svg";
import styles from "../styles/Navbar.module.css";
import LoginModal from "./auth/LoginForm";
import { useSelector } from "react-redux";

export default function Navbar() {
  const [showLogin, setShowLogin] = useState(false);
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  return (
    <>
      <nav className={`${styles.navbar}`}>
        <div className="flex items-center space-x-2">
          {user?.user_type === 'admin' && (
            <Link
              to="/dashboard"
              className={styles.dashboardButton}
            >
              لوحة التحكم
            </Link>
          )}
          {!user ? (
            <Link
              to="/auth"
              className={`${styles.loginButton}`}
            >
              تسجيل الدخول
            </Link>
          ) : (
            <button
              className={styles.userButton}
              onClick={() => navigate('/profile')}
            >
              <span className={styles.userAvatar}>👤</span>
              <span className={styles.userName}>{user.name || user.email || 'حسابي'}</span>
            </button>
          )}
           
        </div>
        <ul className={styles.navList}>
          <li><Link to="/">الصفحة الرئيسية</Link></li>
          <li><Link to="/about">عن المنصة</Link></li>
          <li><Link to="/projects">مشاريعنا</Link></li>
          <li><Link to="/contact">تواصل معنا</Link></li>
        </ul>
        <img src={logo} alt="logo" />
        <button
          className={styles.donateCta}
          onClick={() => navigate('/projects')}
        >
          تبرع الآن
        </button>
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
