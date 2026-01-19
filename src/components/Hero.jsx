import { useState } from 'react';
import styles from '../styles/Hero.module.css';
import DonationRequestModal from './DonationRequestModal';
import QuickDonateModal from './QuickDonateModal';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

export default function Hero() {
  const [showDonationModal, setShowDonationModal] = useState(false);
  const [showQuickDonate, setShowQuickDonate] = useState(false);
  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();

  return (
    <>
      <section className={styles.hero}>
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
