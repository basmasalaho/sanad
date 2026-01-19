import React, { useState } from "react";
import styles from "../../styles/AuthModal.module.css";
import { useDispatch } from "react-redux";
import { registerUser } from "../../features/auth/authSlice";

export default function RegisterForm({ onNeedVerify, openLogin }) {
  const dispatch = useDispatch();

  const [type, setType] = useState("individual");
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    companyName: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.password_confirmation) {
      alert("كلمتا السر غير متطابقتين");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...formData,
        type,
      };

      await dispatch(registerUser(payload)).unwrap();

      if (type === "company") {
        alert("تم إنشاء حساب الشركة وهو الآن قيد مراجعة الإدارة");
        openLogin("company");
      } else {
        onNeedVerify?.(formData.email);
      }
    } catch (err) {
      alert(err || "فشل التسجيل");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.card}>
      <h3 className={styles.cardTitle}>تسجيل</h3>
      <p className={styles.cardDesc}>إنشاء حساب جديد</p>

      {/* Toggle */}
      <div className={styles.toggleSwitch}>
        <div
          className={`${styles.switchOption} ${type === "individual" ? styles.active : ""}`}
          onClick={() => setType("individual")}
        >
          الأفراد
        </div>
        <div
          className={`${styles.switchOption} ${type === "company" ? styles.active : ""}`}
          onClick={() => setType("company")}
        >
          الشركات
        </div>

        <div className={`${styles.switchIndicator} ${type === "individual" ? styles.moveLeft : styles.moveRight}`} />
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        
        {/* الأفراد */}
        {type === "individual" && (
          <>
            <label className={styles.label}>الاسم الكامل</label>
            <input
              name="name"
              className={styles.input}
              placeholder="الاسم الكامل"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <label className={styles.label}>البريد الإلكتروني</label>
            <input
              name="email"
              className={styles.input}
              placeholder="البريد الإلكتروني"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label className={styles.label}>كلمة السر</label>
            <input
              name="password"
              type="password"
              className={styles.input}
              placeholder="كلمة السر"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <label className={styles.label}>تأكيد كلمة السر</label>
            <input
              name="password_confirmation"
              type="password"
              className={styles.input}
              placeholder="تأكيد كلمة السر"
              value={formData.password_confirmation}
              onChange={handleChange}
              required
            />
          </>
        )}

        {/* الشركات */}
        {type === "company" && (
          <>
            <label className={styles.label}>اسم الشركة</label>
            <input
              name="companyName"
              className={styles.input}
              placeholder="اسم الشركة"
              value={formData.companyName}
              onChange={handleChange}
              required
            />

            <label className={styles.label}>الاسم الكامل</label>
            <input
              name="name"
              className={styles.input}
              placeholder="الاسم الكامل"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <label className={styles.label}>البريد الإلكتروني</label>
            <input
              name="email"
              className={styles.input}
              placeholder="البريد الإلكتروني"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label className={styles.label}>كلمة السر</label>
            <input
              name="password"
              type="password"
              className={styles.input}
              placeholder="كلمة السر"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <label className={styles.label}>تأكيد كلمة السر</label>
            <input
              name="password_confirmation"
              type="password"
              className={styles.input}
              placeholder="تأكيد كلمة السر"
              value={formData.password_confirmation}
              onChange={handleChange}
              required
            />
          </>
        )}

        <button type="submit" className={styles.primaryBtn} disabled={loading}>
          {loading ? "جارٍ التسجيل..." : "تسجيل"}
        </button>
      </form>

      <div className={styles.cardFooter}>
        لديك حساب؟{" "}
        <span className={styles.link} onClick={() => openLogin(type)}>
          تسجيل دخول
        </span>
      </div>
    </div>
  );
}
