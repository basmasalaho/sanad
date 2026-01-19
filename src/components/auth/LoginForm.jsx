import React, { useState } from "react";
import styles from "../../styles/AuthModal.module.css";
import { useDispatch } from "react-redux";
import { loginUser } from "../../features/auth/authSlice";
import { useNavigate } from "react-router-dom";

export default function LoginForm({ openRegister, onSuccess, defaultType = "individual", goToForgot }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [type, setType] = useState(defaultType);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await dispatch(loginUser({ email, password })).unwrap();
      const loggedInUser = result.user || result;

      if (loggedInUser.user_type === "organization") {
        if (loggedInUser.organization && loggedInUser.organization.status !== "approved") {
          alert("حساب الشركة قيد موافقة الإدارة. يرجى الانتظار لحين اعتماد الأدمن.");
        }
        navigate("/");
      } else if (loggedInUser.user_type === "admin") {
        navigate("/dashboard");
      } else {
        navigate("/");
      }

      onSuccess?.();
    } catch (err) {
      alert(err || "فشل تسجيل الدخول");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.card}>
      <h3 className={styles.cardTitle}>تسجيل الدخول</h3>
      <p className={styles.cardDesc}>أدخل البريد الإلكتروني وكلمة المرور للوصول إلى حسابك</p>

      <div className={styles.toggleSwitch}>
        <div className={`${styles.switchOption} ${type === "individual" ? styles.active : ""}`} onClick={() => setType("individual")}>الأفراد</div>
        <div className={`${styles.switchOption} ${type === "company" ? styles.active : ""}`} onClick={() => setType("company")}>الشركات</div>
        <div className={`${styles.switchIndicator} ${type === "individual" ? styles.moveLeft : styles.moveRight}`} />
      </div>
<form onSubmit={handleLogin} className={styles.form}>

  {/* حقول الأفراد */}
  {type === "individual" && (
    <>
      <label className={styles.label}>البريد الإلكتروني</label>
      <input
        className={styles.input}
        type="email"
        placeholder="أدخل بريدك الإلكتروني"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <label className={styles.label}>كلمة السر</label>
      <input
        className={styles.input}
        type="password"
        placeholder="أدخل كلمة السر"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
    </>
  )}

  {/* حقول الشركة */}
  {type === "company" && (
    <>
      <label className={styles.label}>البريد الإلكتروني للشركة</label>
      <input
        className={styles.input}
        type="email"
        placeholder="أدخل بريد الشركة"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <label className={styles.label}>كلمة السر</label>
      <input
        className={styles.input}
        type="password"
        placeholder="أدخل كلمة السر"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
    </>
  )}

  <div className={styles.rowBetween}>
    <button type="button" className={styles.linkText} onClick={goToForgot}>نسيت كلمة السر؟</button>
  </div>

  <button type="submit" className={styles.primaryBtn} disabled={loading}>
    {loading ? "جاري الدخول..." : "تسجيل الدخول"}
  </button>
</form>


      <div className={styles.cardFooter}>
        ليس لديك حساب؟ <span className={styles.link} onClick={() => openRegister(type)}>إنشاء حساب</span>
      </div>
    </div>
  );
}
