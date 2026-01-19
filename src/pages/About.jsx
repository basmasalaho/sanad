import React from "react";
import styles from "../styles/About.module.css";

// 

export default function About() {
  return (
    <div className={styles.container}>
      <section className={styles.topImage}>
        <div className={styles.heroOverlay}>
          <h1 className={styles.title}>عن المنصة</h1>
        </div>
      </section>

      <section className={styles.aboutText}>
        <p>
          منصتنا هي جسر يربط بين الأيادي الكريمة والقلوب المحتاجة، حيث نؤمن أن العطاء لا يتم إلا بالتعاون والتكافل.
          نسعى لتسهيل عملية التبرع وجعلها أكثر شفافية وموثوقية.
          نضمن أن يصل الدعم لمستحقيه بأسرع وقت وبأعلى مستوى من الأمان.
          نحن نعمل كفريق المساعدة الفردية إلى فريق جماعي.
          تعمل جنباً إلى جنب مع الجمعيات الخيرية لبناء مجتمع أكثر تماسكاً ورحمة.
          رؤيتنا أن تكون المنصة التي تجمع العطاء الخير وتفتح أفقاً للمشاركة في التغيير الحقيقي.
          من خلال منصتنا، نسير كل تبرع خطوة نحو الكمال.
          وكل مبادرة تعاون فرصة لإعادة رسم الابتسامة على وجوه أيتامنا المحتاجة.
        </p>
      </section>

      <section className={styles.vision}>
        <h2>رؤيتنا:</h2>
        <p>
          أن تكون المنصة الرائدة التي تعزز قيم التكافل والرحمة، وتبني مجتمعاً يقوم على العطاء والمسؤولية.
        </p>
      </section>

      <section className={styles.board}>
        <h2 className={styles.boardTitle}>مجلس إدارة المنصة</h2>
        <div className={styles.boardMembers}>
          <div className={styles.member}>
            <img src="https://i.imgur.com/IDzQmVg.jpeg" alt="Member 1" className={styles.memberImage} />
            <p className={styles.memberName}>فريزة</p>
          </div>
          <div className={styles.member}>
            <img src="https://i.imgur.com/Ys4Yk7F.jpeg" alt="Member 2" className={styles.memberImage} />
            <p className={styles.memberName}>بسمة</p>
          </div>
          <div className={styles.member}>
            <img src="https://i.imgur.com/oKXv6HY.jpeg" alt="Member 3" className={styles.memberImage} />
            <p className={styles.memberName}>عبدالرحمن</p>
          </div>
          <div className={styles.member}>
            <img src="https://i.imgur.com/9j1OHxe.jpeg" alt="Member 4" className={styles.memberImage} />
            <p className={styles.memberName}>علي</p>
          </div>
        </div>
      </section>
    </div>
  );
}
