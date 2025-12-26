import React, { useState } from "react";
import styles from "../styles/Contact.module.css";
import Footer from "../components/Footer";

export default function Contact() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    message: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = "الاسم الكامل مطلوب";
    if (!formData.email.trim()) {
      newErrors.email = "البريد الإلكتروني مطلوب";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "البريد الإلكتروني غير صالح";
    }
    if (!formData.phone.trim()) newErrors.phone = "رقم الهاتف مطلوب";
    if (!formData.message.trim()) newErrors.message = "الرسالة مطلوبة";
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length === 0) {
      // Submit form or further processing
      alert("تم إرسال الرسالة بنجاح!");
      setFormData({ fullName: "", email: "", phone: "", message: "" });
      setErrors({});
    } else {
      setErrors(validationErrors);
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>تواصل معنا</h2>
      <p className={styles.subtitle}>
        نحن هنا لمساعدتك، تواصل معنا لأي استفسار أو اقتراح.
      </p>

      <div className={styles.content}>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <input
            type="text"
            name="fullName"
            placeholder="الاسم الكامل"
            className={styles.input}
            value={formData.fullName}
            onChange={handleChange}
          />
          {errors.fullName && <p className={styles.error}>{errors.fullName}</p>}

          <input
            type="email"
            name="email"
            placeholder="البريد الإلكتروني"
            className={styles.input}
            value={formData.email}
            onChange={handleChange}
          />
          {errors.email && <p className={styles.error}>{errors.email}</p>}

          <input
            type="tel"
            name="phone"
            placeholder="رقم الهاتف"
            className={styles.input}
            value={formData.phone}
            onChange={handleChange}
          />
          {errors.phone && <p className={styles.error}>{errors.phone}</p>}

          <textarea
            name="message"
            placeholder="الرسالة"
            className={styles.textarea}
            value={formData.message}
            onChange={handleChange}
          ></textarea>
          {errors.message && <p className={styles.error}>{errors.message}</p>}

          <button type="submit" className={styles.button}>
            إرسال الرسالة
          </button>
        </form>

        <div className={styles.contactInfo}>
          <h3 className={styles.contactTitle}>بيانات التواصل المباشر</h3>
          <p className={styles.contactItem}>
            +963 XXX XXX XXX <span className={styles.icon}>📞</span>
          </p>
          <p className={styles.contactItem}>
            info@donationplatform.org <span className={styles.icon}>✉️</span>
          </p>
          <p className={styles.contactItem}>
            شمال سوريا - إدلب (مثال للتجريب) <span className={styles.icon}>📍</span>
          </p>
          <div className={styles.socialIcons}>
            <a href="#" aria-label="Facebook" className={styles.socialLink}>
              <i className="fab fa-facebook-f" aria-hidden="true"></i>
            </a>
            <a href="#" aria-label="WhatsApp" className={styles.socialLink}>
              <i className="fab fa-whatsapp" aria-hidden="true"></i>
            </a>
            <a href="#" aria-label="Instagram" className={styles.socialLink}>
              <i className="fab fa-instagram" aria-hidden="true"></i>
            </a>
            <a href="#" aria-label="Telegram" className={styles.socialLink}>
              <i className="fab fa-telegram-plane" aria-hidden="true"></i>
            </a>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}