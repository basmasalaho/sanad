import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getProjects } from "../api/projects";
import api from "../api/axios";
import styles from "../styles/Projects.module.css";
import Footer from "../components/Footer";

function resolveImage(item) {
  if (item.image_path) {
    const path = item.image_path.startsWith('projects')
      ? `/storage/${item.image_path}`
      : item.image_path.startsWith('cases_documents')
      ? `/storage/${item.image_path}`
      : item.image_path;
    return `${window.location.origin}${path?.startsWith('/') ? '' : '/'}${path}`;
  }
  return item.image || null;
}

export default function Projects() {
  const [items, setItems] = useState([]); // unified list: projects + cases
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    const load = async () => {
      try {
        const [projRes, caseRes] = await Promise.all([
          getProjects().catch(() => ({ data: [] })),
          api.get('/cases?status=approved&per_page=20').catch(() => ({ data: { data: [] } })),
        ]);
        const projects = Array.isArray(projRes?.data) ? projRes.data : Array.isArray(projRes) ? projRes : (projRes?.data?.data || []);
        const cases = Array.isArray(caseRes?.data?.data) ? caseRes.data.data : (Array.isArray(caseRes?.data) ? caseRes.data : []);
        const normalizedProjects = (projects || []).map(p => ({
          __type: 'project',
          id: p.id,
          title: p.title,
          description: p.description,
          image_path: p.image_path,
          goal_amount: Number(p.goal_amount || 0),
          current_amount: Number(p.raised_amount || 0),
          raw: p,
        }));
        const normalizedCases = (cases || []).map(c => ({
          __type: 'case',
          id: c.id,
          title: c.title,
          description: c.description,
          image_path: c.image_path,
          goal_amount: Number(c.goal_amount || 0),
          current_amount: Number(c.collected_amount || 0),
          raw: c,
        }));
        setItems([...normalizedProjects, ...normalizedCases]);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading)
    return (
      <div className="py-20 text-center text-xl font-bold">
        جارٍ تحميل الحملات...
      </div>
    );

  return (
    <div className={styles["projects-container"]}>
      <h2 className={styles["projects-title"]}>الحملات الخيرية</h2>
      <p className={styles["projects-subtitle"]}>
        ساهم في دعم المشاريع والحالات التي تحدث فرقًا حقيقيًا في حياة المحتاجين. اختر ما يلامس قلبك وابدأ بالعطاء.
      </p>

      <div className={styles["projects-grid"]}>
        {(items || []).slice(0, 8).map((item) => (
          <Card
            key={`${item.__type}-${item.id}`}
            item={item}
            disabled={!user}
            onDonate={(it) => {
              if (!user) {
                navigate('/auth');
              } else {
                if (it.__type === 'project') {
                  navigate(`/projects/${it.id}`, { state: { donate: true } });
                } else {
                  navigate(`/cases/${it.id}`, { state: { donate: true } });
                }
              }
            }}
            onView={(it) => {
              if (!user) {
                navigate('/auth');
              } else {
                if (it.__type === 'project') {
                  navigate(`/projects/${it.id}`);
                } else {
                  navigate(`/cases/${it.id}`);
                }
              }
            }}
          />
        ))}
      </div>

      <div className={styles["projects-grid"]}>
        {(items || []).slice(8, 16).map((item) => (
          <Card
            key={`${item.__type}-${item.id}`}
            item={item}
            disabled={!user}
            onDonate={(it) => {
              if (!user) {
                navigate('/auth');
              } else {
                if (it.__type === 'project') {
                  navigate(`/projects/${it.id}`, { state: { donate: true } });
                } else {
                  navigate(`/cases/${it.id}`, { state: { donate: true } });
                }
              }
            }}
            onView={(it) => {
              if (!user) {
                navigate('/auth');
              } else {
                if (it.__type === 'project') {
                  navigate(`/projects/${it.id}`);
                } else {
                  navigate(`/cases/${it.id}`);
                }
              }
            }}
          />
        ))}
      </div>

      <Footer />
    </div>
  );
  
}

function Card({ item, onDonate, onView, disabled }) {
  const descriptionLines = String(item.description || '').split("،").map(line => line.trim()).filter(Boolean);
  const targetAmount = Number(item.goal_amount || 0);
  const currentAmount = Number(item.current_amount || 0);
  const progressPercent = targetAmount > 0 ? Math.min((currentAmount / targetAmount) * 100, 100) : 0;
  const saveProject = () => {
    try {
      const key = 'savedProjects';
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      const exists = saved.some(p => p.id === item.id && p.__type === item.__type);
      const payload = {
        id: item.id,
        title: item.title,
        image_path: item.image_path,
        description: item.description,
        __type: item.__type,
      };
      const next = exists ? saved.filter(p => !(p.id === item.id && p.__type === item.__type)) : [payload, ...saved];
      localStorage.setItem(key, JSON.stringify(next));
      alert(exists ? 'تمت الإزالة من المحفوظات' : 'تمت الإضافة إلى المحفوظات');
    } catch { void 0; }
  };

  const imgSrc = resolveImage(item);

  return (
    <div className={styles.card}>
      <div className={`${styles.typeBadge} ${item.__type === 'case' ? styles.caseBadge : styles.projectBadge}`}>
        {item.__type === 'case' ? 'حالة' : 'مشروع'}
      </div>
      {imgSrc ? (
        <img src={imgSrc} alt={item.title} />
      ) : (
        <div className={styles["placeholder-image"]}>لا توجد صورة</div>
      )}

      <h3 className={styles["card-title"]}>{item.title}</h3>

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
        <button className={`${styles["btn"]} ${styles["button-donate"]}`} onClick={() => onDonate?.(item)} disabled={disabled}>تبرع</button>
        <button className={`${styles["btn"]} ${styles["button-view"]}`} onClick={() => onView?.(item)} disabled={disabled}>عرض</button>
        <button className={`${styles["btn"]} ${styles["button-save"]}`} onClick={saveProject} disabled={false}>حفظ</button>
      </div>
      
    </div>
  );
  
}
