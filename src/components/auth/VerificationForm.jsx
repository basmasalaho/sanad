import React, { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { verifyOtp } from "../../features/auth/authSlice";
import styles from "../../styles/AuthModal.module.css";

export default function VerificationForm({ email, onVerified }) {
  const dispatch = useDispatch();
  const { isLoading } = useSelector((state) => state.auth);

  const [otpArr, setOtpArr] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const inputsRef = useRef([]);

  useEffect(() => {
    inputsRef.current?.[0]?.focus();
  }, []);

  const handleChangeAt = (idx, val) => {
    const digit = String(val || "").replace(/\D/g, "").slice(0, 1);
    setOtpArr((prev) => {
      const next = [...prev];
      next[idx] = digit;
      return next;
    });
    setError("");
    if (digit && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
    const all = [...otpArr];
    all[idx] = digit;
    if (all.every((d) => d && d.length === 1)) {
      handleVerifyValue(all.join(""));
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const arr = pasted.split("").slice(0, 6);
    setOtpArr((prev) => {
      const next = [...prev];
      for (let i = 0; i < 6; i++) next[i] = arr[i] || "";
      return next;
    });
    setError("");
    if (arr.length === 6) {
      handleVerifyValue(arr.join(""));
    }
  };

  const handleVerifyValue = async (value) => {
    if (value.length !== 6 || isLoading) return;
    try {
      const res = await dispatch(verifyOtp({ email, otp_code: value })).unwrap();
      setError("");
      onVerified?.(res);
    } catch (err) {
      const msg = typeof err === "string" ? err : "❌ كود التحقق غير صحيح";
      setError(msg);
    }
  };

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    const value = otpArr.join("");
    await handleVerifyValue(value);
  };

  return (
    <div className={styles.verifyWrapper}>
      <div className={styles.verifyCard}>
        <h3 className={styles.verifyTitle}>أدخل كود التحقق</h3>

        <form onSubmit={handleVerify}>
          <div className={styles.verifyOtpBox} onPaste={handlePaste}>
            {[0,1,2,3,4,5].map((i) => (
              <input
                key={i}
                type="text"
                inputMode="numeric"
                pattern="\d*"
                maxLength={1}
                className={styles.verifyOtpInput}
                value={otpArr[i]}
                onChange={(e) => handleChangeAt(i, e.target.value)}
                ref={(el) => (inputsRef.current[i] = el)}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !otpArr[i] && i > 0) {
                    inputsRef.current[i - 1]?.focus();
                  }
                  if (e.key === "ArrowLeft" && i > 0) {
                    inputsRef.current[i - 1]?.focus();
                    e.preventDefault();
                  }
                  if (e.key === "ArrowRight" && i < 5) {
                    inputsRef.current[i + 1]?.focus();
                    e.preventDefault();
                  }
                }}
              />
            ))}
          </div>

          {error && (
            <div className={styles.errorText}>{error}</div>
          )}

          <button
            type="submit"
            disabled={isLoading || otpArr.some((d) => !d)}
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
