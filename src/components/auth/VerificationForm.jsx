import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { verifyOtp } from "../../features/auth/authSlice";
import styles from "../../styles/AuthModal.module.css"; // 👈 استيراد module

export default function VerificationForm({ email, onVerified }) {
  const dispatch = useDispatch();
  const { isLoading } = useSelector((state) => state.auth);

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);

  const handleChange = (value, index) => {
    const updated = [...otp];
    updated[index] = value.slice(-1);
    setOtp(updated);
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      const code = otp.join("");
      await dispatch(verifyOtp({ email, otp: code })).unwrap();
      onVerified?.();
    } catch {
      alert("❌ كود التحقق غير صحيح");
    }
  };
console.log("SENDING:", { email, otp: otp.join("") });

  return (
    <div className={styles.verifyWrapper}>
      <div className={styles.verifyCard}>
        <h3 className={styles.verifyTitle}>أدخل كود التحقق</h3>

        <form onSubmit={handleVerify}>
          <div className={styles.verifyOtpBox}>
            {otp.map((digit, i) => (
              <input
                key={i}
                type="text"
                maxLength={1}
                className={styles.verifyOtpInput}
                value={digit}
                onChange={(e) => handleChange(e.target.value, i)}
              />
            ))}
          </div>

          <button type="submit" disabled={isLoading} className={styles.verifyBtn}>
            {isLoading ? "جاري التحقق..." : "تسجيل"}
          </button>

          <button type="button" className={styles.verifyResend}>
            إعادة إرسال
          </button>
        </form>
      </div>
    </div>
  );
}
