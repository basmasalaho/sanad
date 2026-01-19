import React, { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { verifyOtp } from "../../features/auth/authSlice";
import styles from "../../styles/AuthModal.module.css";

export default function VerificationForm({ email, onVerified }) {
  const dispatch = useDispatch();
  const { isLoading } = useSelector((state) => state.auth);

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/[^0-9]/g, "").slice(0, 6);
    setOtp(value);
    setError("");
    if (value.length === 6) {
      handleVerify();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    setOtp(pasted);
    setError("");
    if (pasted.length === 6) {
      handleVerify();
    }
  };

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    if (otp.length !== 6 || isLoading) return;
    try {
      const res = await dispatch(verifyOtp({ email, otp_code: otp })).unwrap();
      setError("");
      onVerified?.(res);
    } catch (err) {
      const msg = typeof err === "string" ? err : "❌ كود التحقق غير صحيح";
      setError(msg);
    }
  };

  return (
    <div className={styles.verifyWrapper}>
      <div className={styles.verifyCard}>
        <h3 className={styles.verifyTitle}>أدخل كود التحقق</h3>

        <form onSubmit={handleVerify}>
          <div className={styles.verifyOtpBox} onPaste={handlePaste}>
            <input
              type="text"
              inputMode="numeric"
              pattern="\d*"
              maxLength={6}
              className={styles.verifyOtpInput}
              value={otp}
              onChange={handleOtpChange}
              ref={inputRef}
              placeholder="******"
            />
          </div>

          {error && (
            <div className={styles.errorText}>{error}</div>
          )}

          <button
            type="submit"
            disabled={isLoading || otp.length !== 6}
            className={styles.verifyBtn}
          >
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
