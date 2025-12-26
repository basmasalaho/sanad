import React from 'react';
import styles from '../styles/WhyChoose.module.css';

// صور من src/imgs
import secureIcon from '../imgs/secure-icon.svg';
import projectIcon from '../imgs/project-icon.svg';
import impactIcon from '../imgs/impact-icon.svg';
import supportIcon from '../imgs/support-icon.svg';

export default function WhyChoose() {
  const reasons = [
    {
      id: 1,
      title: 'سهولة وأمان التبرع',
      text: 'عملية تبرع بسيطة بخطوات قليلة وآمنة عبر وسائل الدفع الموثوقة.',
      image: secureIcon,
    },
    {
      id: 2,
      title: 'مشاريع موثوقة',
      text: 'جميع المشاريع خاضعة لمراجعة لجنة الزكاة المعروفة بمصداقيتها.',
      image: projectIcon,
    },
    {
      id: 3,
      title: 'متابعة الأثر',
      text: 'كن على اطلاع بمشاريعنا وإمكانية تتبع مساهمتك ودورك في إحداث التغيير.',
      image: impactIcon,
    },
    {
      id: 4,
      title: 'تقدير الشركات الداعمة',
      text: 'نظهر تقديرنا الخاص للشركات التي تدعم بسخاء وتساهم في تطوير مشاريعنا.',
      image: supportIcon,
    },
  ];

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>لماذا تختار منصة خير متصل للتبرع؟</h2>

      <div className={styles.cards}>
        {reasons.map((item) => (
          <div key={item.id} className={styles.card}>
            <div className={styles.iconContainer}>
              <img src={item.image} alt={item.title} className={styles.icon} />
            </div>
            <h3 className={styles.cardTitle}>{item.title}</h3>
            <p className={styles.text}>{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
