import React from "react";
import styles from "../styles/About.module.css";

import img from "../imgs/about.svg";


export default function About() {
  return (
    <div className={styles.container}>
      <div className={styles.topImage}></div>  {/* Add this div for the background image */}

      <header className={styles.header}>
        <h1 className={styles.title}>عن المنصة</h1>
        <img
          src={img}
          alt="About header"
          className={styles.headerImage}
        />
      </header>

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
            <img
              src="https://i.imgur.com/member1.jpg"
              alt="Member 1"
              className={styles.memberImage}
            />
            <p className={styles.memberName}>فريدة</p>
          </div>
          <div className={styles.member}>
            <img
              src="https://i.imgur.com/member2.jpg"
              alt="Member 2"
              className={styles.memberImage}
            />
            <p className={styles.memberName}>بسمة</p>
          </div>
          <div className={styles.member}>
            <img
              src="https://i.imgur.com/member3.jpg"
              alt="Member 3"
              className={styles.memberImage}
            />
            <p className={styles.memberName}>عبدالرحمن</p>
          </div>
          <div className={styles.member}>
            <img
              src="https://i.imgur.com/member4.jpg"
              alt="Member 4"
              className={styles.memberImage}
            />
            <p className={styles.memberName}>علي</p>
          </div>
        </div>
      </section>
    </div>
  );
}