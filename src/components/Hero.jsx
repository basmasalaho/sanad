import { useEffect, useState } from 'react';
import styles from '../styles/Hero.module.css';
import DonationRequestModal from './DonationRequestModal';
import QuickDonateModal from './QuickDonateModal';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Hero() {
  const [showDonationModal, setShowDonationModal] = useState(false);
  const [showQuickDonate, setShowQuickDonate] = useState(false);
  const [bgImage, setBgImage] = useState('');
  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();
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
    let active = true;
    const load = async () => {
      try {
        const res = await api.get('/organizations?status=approved&per_page=5');
        const list = Array.isArray(res.data?.data) ? res.data.data : Array.isArray(res.data) ? res.data : [];
        const orgWithImage = list.find(o => resolveOrgImage(o));
        const img = orgWithImage ? resolveOrgImage(orgWithImage) : '';
        if (active) setBgImage(img);
      } catch {
        if (active) setBgImage('');
      }
    };
    load();
    return () => { active = false; };
  }, []);

  return (
    <>
      <section className={styles.hero} style={bgImage ? { backgroundImage: `url(${bgImage})` } : undefined}>
        <div className={styles.overlay}>
          <h1>ساهم في الخير</h1>
          <p>
          تبرّعك اليوم قد يغيّر حياة شخص غدًا. اختر مشروعك وابدأ بصنع الأثر الآن. </p>
          <div className={styles.buttons}>
            <button 
              className={styles.btnPrimary}
              onClick={() => setShowDonationModal(true)}
            >
              طلب تبرع
            </button>
            <button 
              className={styles.btnSecondary}
              onClick={() => {
                if (!user) {
                  navigate('/auth');
                } else {
                  setShowQuickDonate(true);
                }
              }}
            >
              تبرع الآن
            </button>
          </div>
        </div>
      </section>

      {showDonationModal && (
        <DonationRequestModal onClose={() => setShowDonationModal(false)} />
      )}
      {showQuickDonate && (
        <QuickDonateModal onClose={() => setShowQuickDonate(false)} />
      )}
    </>
  );
}
