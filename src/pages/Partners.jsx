import React, { useEffect, useState } from 'react';
import styles from '../styles/Partners.module.css';
import usersicon from '../imgs/users-icon.svg';
import { API_BASE } from '../config/api';

export default function Partners() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const resolveOrgImage = (org) => {
    const base = window.location.origin;
    if (org?.image) {
      const p = String(org.image);
      if (p.startsWith('http')) return p;
      return `${base}${p.startsWith('/') ? '' : '/'}${p}`;
    }
    const p2 = org?.logo_path || org?.image_path;
    if (p2) {
      const normalized = String(p2).startsWith('organizations') ? `/storage/${p2}` : p2;
      return `${base}${normalized.startsWith('/') ? '' : '/'}${normalized}`;
    }
    if (Array.isArray(org?.documents)) {
      const imgDoc = org.documents.find(d => typeof d.path === 'string' && /\.(png|jpe?g|gif|webp)$/i.test(d.path));
      if (imgDoc?.path) {
        const p3 = imgDoc.path;
        const normalized = String(p3).startsWith('organizations') ? `/storage/${p3}` : p3;
        return `${base}${normalized.startsWith('/') ? '' : '/'}${normalized}`;
      }
    }
    return '';
  };

  useEffect(() => {
    fetch(`${API_BASE}/organizations?status=approved`, {
      headers: { Accept: 'application/json' },
      credentials: import.meta.env.DEV ? 'same-origin' : 'include',
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (data && Array.isArray(data.data)) {
          setPartners(
            data.data.length
              ? data.data
              : [
                {
                  id: 1,
                  name: 'جمعية الأمل الخيرية',
                  image: usersicon,
                },
                {
                  id: 2,
                  name: 'شركة الخير للتبرعات',
                  image: usersicon,
                },
                {
                  id: 3,
                  name: 'جمعية بسمة الإنسانية',
                  image: usersicon,
                },
                {
                  id: 4,
                  name: 'مؤسسة الوفاء',
                  image: usersicon,
                },
              ]
          );
        } else {
          console.error('Unexpected data format:', data);
          setPartners([]);
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching partners:', error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className={styles.loading}>جاري تحميل الشركاء...</div>;
  }

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>شركاؤنا في الخير</h2>
        <p className={styles.subtitle}>
          نفتخر بدعم الجمعيات والشركات التي ساهمت بسخاء في تحقيق الأثر
        </p>
      </div>

      <div className={styles.cards}>
        {partners.map((partner) => (
          <div key={partner.id} className={styles.card}>
            <div className={styles.imageContainer}>
              <img
                src={resolveOrgImage(partner) || usersicon}
                alt={partner.name}
                className={styles.image}
              />
            </div>
            <div className={styles.name}>{partner.name}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
