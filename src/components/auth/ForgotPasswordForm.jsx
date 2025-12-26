import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { sendOtp } from "../../features/auth/authSlice";
import styles from "../../styles/AuthModal.module.css";

export default function ForgotPasswordForm({ onBack, onOtpSent }) {
  const dispatch = useDispatch();
  const { isLoading } = useSelector((state) => state.auth);
  const [email, setEmail] = useState("");

  const handleReset = async (e) => {
    e.preventDefault();
    try {
      await dispatch(sendOtp(email)).unwrap();
      alert("تم إرسال كود التحقق إلى بريدك الإلكتروني ✅");
      onOtpSent?.(email); // 👈 لتوجيه المستخدم إلى واجهة إدخال الكود
    } catch (err) {
      alert(err || "فشل إرسال الكود");
    }
  };

  return (
    <div className={styles.card}>
      <h3 className={styles.cardTitle}>استعادة كلمة السر</h3>
      <p className={styles.cardDesc}>أدخل بريدك لاستلام كود التحقق</p>

      <form onSubmit={handleReset} className={styles.form}>
        <label className={styles.label}>البريد الإلكتروني</label>
        <input
          className={styles.input}
          type="email"
          placeholder="ادخل البريد الإلكتروني"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <button type="submit" className={styles.primaryBtn} disabled={isLoading}>
          {isLoading ? "جاري الإرسال..." : "إرسال كود التحقق"}
        </button>
      </form>

      <div className={styles.cardFooter}>
        تذكّرت كلمة المرور؟ <span className={styles.link} onClick={onBack}>تسجيل الدخول</span>
      </div>
    </div>
  );
}
