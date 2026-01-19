import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getProjects } from "../api/projects";
import styles from "../styles/Projects.module.css";
import Footer from "../components/Footer";
import QuickDonateModal from "../components/QuickDonateModal";

function resolveImage(project) {
  if (project.image_path) {
    const path = project.image_path.startsWith('projects') ? `/storage/${project.image_path}` : project.image_path;
    return `${window.location.origin}${path.startsWith('/') ? '' : '/'}${path}`;
  }
  return project.image || '';
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [donateForProject, setDonateForProject] = useState(null);
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    getProjects()
      .then((data) => {
        const list = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
        setProjects(list);
      })
      .catch(() => setProjects([]))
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
        {(projects || []).slice(0, 5).map((project) => (
          <Card
            key={project.id}
            project={project}
            disabled={!user}
            onDonate={(p) => {
              if (!user) {
                navigate('/auth');
              } else {
                setDonateForProject(p);
              }
            }}
            onView={(p) => {
              if (!user) {
                navigate('/auth');
              } else {
                navigate(`/projects/${p.id}`);
              }
            }}
          />
        ))}
      </div>

      <div className={styles["projects-grid"]}>
        {(projects || []).slice(5, 10).map((project) => (
          <Card
            key={project.id}
            project={project}
            disabled={!user}
            onDonate={(p) => {
              if (!user) {
                navigate('/auth');
              } else {
                setDonateForProject(p);
              }
            }}
            onView={(p) => {
              if (!user) {
                navigate('/auth');
              } else {
                navigate(`/projects/${p.id}`);
              }
            }}
          />
        ))}
      </div>

      <Footer />
      {donateForProject && (
        <QuickDonateModal
          onClose={() => setDonateForProject(null)}
          projectId={donateForProject.id}
        />
      )}
    </div>
  );
  
}

function Card({ project, onDonate, onView, disabled }) {
  const descriptionLines = String(project.description || '').split("،").map(line => line.trim()).filter(Boolean);
  const targetAmount = Number(project.goal_amount || 0);
  const currentAmount = Number(project.raised_amount || project.collected_amount || 0);
  const progressPercent = targetAmount > 0 ? Math.min((currentAmount / targetAmount) * 100, 100) : 0;
  const saveProject = () => {
    try {
      const key = 'savedProjects';
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      const exists = saved.some(p => p.id === project.id);
      const payload = {
        id: project.id,
        title: project.title,
        image_path: project.image_path,
        description: project.description,
      };
      const next = exists ? saved.filter(p => p.id !== project.id) : [payload, ...saved];
      localStorage.setItem(key, JSON.stringify(next));
      alert(exists ? 'تمت الإزالة من المحفوظات' : 'تمت الإضافة إلى المحفوظات');
    } catch { void 0; }
  };

  return (
    <div className={styles.card}>
      <img src={resolveImage(project)} alt={project.title} />

      <h3 className={styles["card-title"]}>{project.title}</h3>

      <div className={styles["card-description"]}>
        {descriptionLines.map((line, idx) => (
          <p key={idx}>{line}</p>
        ))}
      </div>

      {targetAmount > 0 && (
        <p className={styles["card-amount"]}>المبلغ المطلوب: ${targetAmount}</p>
      )}

      <div className={styles["progress-bg"]}>
        <div
          className={styles["progress-fill"]}
          style={{ width: `${progressPercent}%` }}
        ></div>
      </div>

      <div className={styles["buttons"]}>
        <button className={`${styles["btn"]} ${styles["button-donate"]}`} onClick={() => onDonate?.(project)} disabled={disabled}>تبرع</button>
        <button className={`${styles["btn"]} ${styles["button-view"]}`} onClick={() => onView?.(project)} disabled={disabled}>عرض</button>
        <button className={`${styles["btn"]}`} onClick={saveProject} disabled={false}>حفظ</button>
      </div>
      
    </div>
  );
  
}
