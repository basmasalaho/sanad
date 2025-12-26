import React from "react";
import styles from "../styles/Footer.module.css";
import sham from "../imgs/sham.svg";

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.overlay}>
        <div className={styles.footerContent}>
          <div className={styles.suggestionBox}>
            <h3>عندك فكرة؟ شاركنا اقتراحك</h3>
            <p>
              إذا كان لديك اقتراح لتحسين منصتنا، تطوير تجربة التبرع، أو إضافة مشروع يخدم المجتمع —
              يسعدنا سماعها ونؤمن أن أفضل الأفكار تأتي منكم.
            </p>

            <form>
              <input type="text" placeholder="رقم الهاتف" />
              <textarea placeholder="اقتراحك"></textarea>
              <button type="submit">أرسل</button>
            </form>
          </div>

          <div className={styles.payment}>
            <h4>طرق الدفع</h4>
            <img src= {sham} alt="شام كاش" width="70" height="70" />
          </div>

          <div className={styles.links}>
            <h4>الروابط الأساسية</h4>
            <ul>
              <li><a href="#">الرئيسية</a></li>
              <li><a href="#">عن المنصة</a></li>
              <li><a href="#">مشاريعنا</a></li>
              <li><a href="#">تواصل معنا</a></li>
            </ul>
          </div>
        </div>

        <div className={styles.bottomText}>
          <p>© 2025 جميع الحقوق محفوظة.</p>
          <p>منصة تبرع شفافة تصل تبرعاتك لمن يستحق بأمان وموثوقية.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
