import styles from '../styles/Hero.module.css';

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.overlay}>
        <h1>ساهم في الخير</h1>
        <p>
        تبرّعك اليوم قد يغيّر حياة شخص غدًا. اختر مشروعك وابدأ بصنع الأثر الآن. </p>
        <div className={styles.buttons}>
          <button className={styles.btnPrimary}>طلب تبرع</button>
          <button className={styles.btnSecondary}>تبرع الآن</button>
        </div>
      </div>
    </section>
  );
}