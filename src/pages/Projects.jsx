import React, { useEffect, useState } from "react";
import axios from "axios";
import styles from "../styles/Projects.module.css";
import Footer from "../components/Footer";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // ====== بيانات افتراضية بنفس الموجود في الصورة ======
  const fallbackProjects = [
    {
      id: 1,
      title: "الوقف الخيري (صدقة جارية)",
      description:
        "مبادرة تهدف إلى بناء استثمار دائم للصدقة الجارية، من خلال تجميع مبلغ لبناء أوقاف يعود ريعها إلى دعم الفقراء والمحتاجين.",
      image: "https://i.imgur.com/IDzQmVg.jpeg",
    },
    {
      id: 2,
      title: "المساعدة في ترميم المدن",
      description:
        "مبادرة تهدف إلى إعادة تأهيل وترميم المباني والبنية التحتية المتضررة في شمال سوريا بمبلغ $3000 شهرياً.",
      image: "https://i.imgur.com/Ys4Yk7F.jpeg",
    },
    {
      id: 3,
      title: "كفالة مرضى السرطان",
      description:
        "مبادرة تهدف إلى دعم مرضى السرطان في سوريا بمبلغ $2000 شهرياً لتأمين جزء من العلاج والأدوية اللازمة.",
      image: "https://i.imgur.com/oKXv6HY.jpeg",
    },
    {
      id: 4,
      title: "كفالة مدرسة",
      description:
        "مبادرة تهدف إلى دعم تشغيل مدرسة في شمال سوريا بمبلغ $1500 شهرياً لتأمين رواتب المعلمين والمستلزمات المدرسية.",
      image: "https://i.imgur.com/9j1OHxe.jpeg",
    },
    {
      id: 5,
      title: "كفالة أيتام",
      description:
        "مبادرة تهدف إلى كفالة الأطفال الأيتام في شمال سوريا بمبلغ $1000 شهرياً لتأمين التعليم والرعاية الصحية.",
      image: "https://i.imgur.com/vA8Plnu.jpeg",
    },
    {
      id: 6,
      title: "زكاة أموالك",
      description:
        "ساهم بزكاتك لإيصالها للمستحقين ضمن المجتمع المحتاج في المناطق المتضررة.",
      image: "https://i.imgur.com/7YtVJj2.png",
    },
    {
      id: 7,
      title: "زكاة بضاعتك",
      description: "ساهم بزكاة بضاعتك لتصل للمستحقين ضمن المجتمع المحتاج.",
      image: "https://i.imgur.com/7YtVJj2.png",
    },
    {
      id: 8,
      title: "فك كربة",
      description:
        "مبادرة تهدف إلى فك كرب المحكومين بالسجن ضمن ديون مالية صغيرة بمبلغ $1500 شهرياً.",
      image: "https://i.imgur.com/0o2Qgp1.jpeg",
    },
  ];

  // ====== جلب من API ======
  useEffect(() => {
    axios
      .get("https://prog2025.goldyol.com/api/projects")
      .then((res) => {
        if (res.data?.data?.length > 0) {
          setProjects(res.data.data);
        } else {
          setProjects(fallbackProjects);
        }
      })
      .catch(() => setProjects(fallbackProjects))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="py-20 text-center text-xl font-bold">
        جارٍ تحميل المشاريع...
      </div>
    );

  return (
    <div className={styles["projects-container"]}>
      <h2 className={styles["projects-title"]}>مشاريعنا الخيرية</h2>
      <p className={styles["projects-subtitle"]}>
        ساهم في دعم المشاريع التي تحدث فرقًا حقيقيًا في حياة المحتاجين. اختر المشروع الذي يلامس قلبك وابدأ بالعطاء.
      </p>

      <div className={styles["projects-grid"]}>
        {projects.slice(0, 5).map((project) => (
          <Card key={project.id} project={project} />
        ))}
      </div>

      <div className={styles["projects-grid"]}>
        {projects.slice(5, 10).map((project) => (
          <Card key={project.id} project={project} />
        ))}
      </div>

      <Footer />
    </div>
  );
  
}

function Card({ project }) {
  const descriptionLines = project.description.split("،").map(line => line.trim());

  const targetAmount = 1500;
  const currentAmount = 1200;
  const progressPercent = Math.min((currentAmount / targetAmount) * 100, 100);

  return (
    <div className={styles.card}>
      <img src={project.image} alt={project.title} />

      <h3 className={styles["card-title"]}>{project.title}</h3>

      <div className={styles["card-description"]}>
        {descriptionLines.map((line, idx) => (
          <p key={idx}>{line}</p>
        ))}
      </div>

      <p className={styles["card-amount"]}>المبلغ المطلوب: ${targetAmount}</p>

      <div className={styles["progress-bar-bg"]}>
        <div
          className={styles["progress-bar-fill"]}
          style={{ width: `${progressPercent}%` }}
        ></div>
      </div>

      <div className={styles["buttons-container"]}>
        <button className={styles["button-donate"]}>تبرع</button>
        <button className={styles["button-view"]}>عرض</button>
      </div>
      
    </div>
 
  );
  
}
