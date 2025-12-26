import React from 'react';
import usersicon from '../imgs/users-icon.svg';
import donationsicon from '../imgs/donations-icon.svg';
import individualicon from '../imgs/individual-icon.svg';
import companyicon from '../imgs/company-icon.svg';
import styles from '../styles/Stats.module.css';


export default function Stats() {
  // Dummy data to display while API is not working
  const stats = {
    totalUsers: 88,
    totalDonations: '3,022,000',
    individualDonations: '2,216,000',
    companyDonations: '806,000',
  };

  return (
    <div className={styles.container}>
      <div className={styles.box}>
        <img src={companyicon} alt="Users Icon" className={styles.icon} />
        <div className={styles.boxp}>
            <div>تبرعات الشركات</div>
            <div className={styles.value}>{stats.companyDonations} ل.س</div>
        </div>
       
      </div>
      <div className={styles.box}>
        <img src={individualicon} alt="Donations Icon" className={styles.icon} />
        <div className={styles.boxp}>
            <div>تبرعات الأفراد</div>
            <div className={styles.value}>{stats.individualDonations} ل.س</div>
        </div>
       
      </div>
      <div className={styles.box}>
        <img src={donationsicon} alt="Individual Donations Icon" className={styles.icon} />
        <div className={styles.boxp}>
            <div>إجمالي التبرعات</div>
            <div className={styles.value}>{stats.totalDonations} ل.س</div>
        </div>
        </div>
      <div className={styles.box}>
        <img src={usersicon} alt="Company Donations Icon" className={styles.icon} />
        <div className={styles.boxp}>
            <div>إجمالي المستخدمين</div>
            <div className={styles.value}>{stats.totalUsers}</div>
        </div>
        </div>
    </div>
  );
}