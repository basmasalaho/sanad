import React, { useEffect, useState } from 'react';
import styles from '../styles/Profile.module.css';
import api from '../api/axios';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logoutUser, setUser } from '../features/auth/authSlice';
import QuickDonateModal from '../components/QuickDonateModal';

function resolveUserPhoto(u) {
  const p = u?.photo_path || '';
  if (!p) return '';
  if (p.startsWith('http')) return p;
  const base = `${window.location.origin}/storage/`;
  return `${base}${p}`;
}

function resolveSavedImage(path) {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  const base = `${window.location.origin}/storage/`;
  return `${base}${path}`;
}

export default function Profile() {
  const userState = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('summary');
  const [donations, setDonations] = useState([]);
  const [donationsView, setDonationsView] = useState('list');
  const [donationsFilters, setDonationsFilters] = useState({ q: '', status: 'all' });
  const [saved, setSaved] = useState([]);
  const [pwForm, setPwForm] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
    photo: null,
    cover_image: null,
  });
  const [quickDonateTarget, setQuickDonateTarget] = useState(null);

  useEffect(() => {
    if (!userState) {
      navigate('/auth', { replace: true });
      return;
    }
    const load = async () => {
      try {
        const res = await api.get('/profile');
        setProfile(res.data);
        const u0 = res.data?.user || {};
        setEditForm(prev => ({
          ...prev,
          name: u0.name || '',
          email: u0.email || '',
          phone: u0.phone || '',
          bio: u0.bio || '',
        }));
        try {
          const [dRes, myPendRes, payRes] = await Promise.all([
            api.get('/donations').catch(() => ({ data: { data: [] } })),
            api.get('/donations/pending/my').catch(() => ({ data: [] })),
            api.get('/payments').catch(() => ({ data: { data: [] } })),
          ]);
          const list = dRes.data?.data || dRes.data || [];
          const myPend = Array.isArray(myPendRes.data) ? myPendRes.data : [];
          const payments = payRes.data?.data || payRes.data || [];
          
          // Show all pending donations (pending, approved, rejected)
          // But avoid duplicates if approved ones are already in 'donations' table (list)
          // Since we just added logic to save approved to donations table, we might have duplicates for new ones.
          // For now, let's show all from pending list that are NOT in the main list, or just show them as "Request".
          
          // Strategy: Show 'pending' and 'rejected' from myPend. 
          // 'approved' from myPend might be in 'list' now (for new ones) or not (for old ones).
          // Safest: Show 'pending'/'rejected' from myPend. 'approved' ones rely on 'list'. 
          // If 'approved' is missing from 'list' (old data), we can add it.
          
          const pendingAndRejected = myPend.filter(p => {
             const s = String(p.status || '').toLowerCase();
             return s === 'pending' || s === 'rejected';
          });
          
          const oldApprovedPendings = myPend.filter(p => {
             const s = String(p.status || '').toLowerCase();
             // Only include if NOT in main list (simple check by amount/date/project? Hard to match perfectly)
             // Let's assume for now we only care about showing Pending/Rejected here to fix the user issue.
             // If we exclude Approved, the user won't see duplicates.
             // But they might miss old approved ones. 
             // Let's keep the old logic for approved, but ADD pending/rejected.
             return s === 'approved';
          });

          const mappedPendings = [...pendingAndRejected, ...oldApprovedPendings].map(p => ({
            id: `P${p.id}`,
            amount: p.amount,
            method: 'shamcash',
            status: p.status,
            project_name: p.project?.title || p.case?.title || 'طلب تبرع',
            created_at: p.updated_at || p.created_at,
          }));
          const mappedPayments = Array.isArray(payments) ? payments.map(p => ({
            id: `PAY${p.id}`,
            created_at: p.created_at,
            amount: Number(p.amount || 0),
            project_name: p.project?.title || (p.meta?.project_name) || '',
            status: p.status || 'pending',
            receipt_url: null
          })) : [];
          setDonations([...(Array.isArray(list) ? list : []), ...mappedPendings, ...mappedPayments]);
          try {
            const savedList = JSON.parse(localStorage.getItem('savedProjects') || '[]');
            setSaved(Array.isArray(savedList) ? savedList : []);
          } catch { void 0; }
        } catch (err) {
          console.warn('Failed to load donations', err);
        }
      } catch (e) {
        console.error('Failed to load profile', e);
        if (e.response && e.response.status === 401) {
          // Token expired or invalid, force logout locally first to update UI immediately
          localStorage.removeItem('token');
          dispatch(logoutUser()); 
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [userState, navigate, dispatch]);

  const handlePwChange = (e) => {
    const { name, value } = e.target;
    setPwForm((p) => ({ ...p, [name]: value }));
  };

  const submitPassword = async (e) => {
    e.preventDefault();
    try {
      await api.post('/profile/update-password', {
        current_password: pwForm.current_password,
        new_password: pwForm.new_password,
        new_password_confirmation: pwForm.new_password_confirmation,
      });
      alert('تم تحديث كلمة المرور بنجاح');
      setPwForm({
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
      });
      setActiveTab('summary');
    } catch (err) {
      alert(err.response?.data?.message || 'فشل تحديث كلمة المرور');
    }
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(p => ({ ...p, [name]: value }));
  };

  const handlePhoto = (e) => {
    setEditForm(p => ({ ...p, photo: e.target.files[0] || null }));
  };

  const handleCover = (e) => {
    setEditForm(p => ({ ...p, cover_image: e.target.files[0] || null }));
  };

  const submitProfile = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(editForm).forEach(([k, v]) => {
        if (v === null || v === undefined || v === '') return;
        fd.append(k, v);
      });
      const res = await api.post('/profile/update', fd);
      alert('تم تحديث الملف الشخصي بنجاح');
      setProfile(prev => ({ ...(prev || {}), user: res.data?.user || prev?.user }));
      if (res.data?.user) {
        dispatch(setUser(res.data.user));
      }
      setShowEditModal(false);
    } catch (err) {
      alert(err.response?.data?.message || 'فشل تحديث الملف الشخصي');
    }
  };

  if (loading) {
    return <div className={styles.loading}>جاري تحميل الملف الشخصي...</div>;
  }

  const u = profile?.user || {};
  const stats = profile?.stats || { donations: 0, projects: 0, cases: 0 };
  const activity = profile?.recent_activity || { donations: [], projects: [] };
  const donationsStats = {
    count: donations.length,
    total: donations.reduce((sum, d) => sum + (Number(d.amount) || 0), 0),
    receipts: donations.filter(d => d.receipt_url || d.receipt_path).length,
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/', { replace: true });
  };

  return (
    <>
      <header className={styles.pageHeader}>
        <div className={styles.pageHeaderCard}>
          <h1 className={styles.pageTitle}>الملف الشخصي</h1>
          <p className={styles.pageSubtitle}>معلوماتك الأساسية ونشاطاتك داخل منصة سند</p>
        </div>
      </header>
      <div className={styles.profilePage}>
      <aside className={styles.sidebar}>
        <h3 className={styles.sidebarTitle}>الحساب</h3>
        <nav className={styles.menu}>
          <button className={`${styles.menuItem} ${activeTab === 'summary' ? styles.active : ''}`} onClick={() => setActiveTab('summary')}>
            الملف الشخصي
            <span className={styles.menuIcon}>📄</span>
          </button>
          <button className={`${styles.menuItem} ${activeTab === 'password' ? styles.active : ''}`} onClick={() => setActiveTab('password')}>
            كلمة المرور
            <span className={styles.menuIcon}>🔒</span>
          </button>
          <button className={`${styles.menuItem} ${activeTab === 'donations' ? styles.active : ''}`} onClick={() => setActiveTab('donations')}>
            سجل التبرعات
            <span className={styles.menuIcon}>🧾</span>
          </button>
          <button className={`${styles.menuItem} ${activeTab === 'saved' ? styles.active : ''}`} onClick={() => setActiveTab('saved')}>
            المحفوظات
            <span className={styles.menuIcon}>🔖</span>
          </button>
        </nav>
        <button className={styles.primaryBtn} onClick={() => setShowEditModal(true)} style={{ width: '100%', marginTop: '.75rem' }}>
          تعديل الملف الشخصي
        </button>
        <button className={styles.logoutBtn} onClick={handleLogout}>
          <span>تسجيل الخروج</span>
          <span>🚪</span>
        </button>
      </aside>

      <main className={styles.content}>
        {activeTab === 'summary' && (
          <section className={styles.summary}>
            <div className={styles.headerCard}>
              {u.cover_image ? (
                 <div className={styles.coverImage} style={{ backgroundImage: `url(${resolveSavedImage(u.cover_image)})` }}></div>
              ) : null}
              <div className={styles.headerContent}>
                {u.photo_path ? (
                  <img src={resolveUserPhoto(u)} alt="Avatar" className={styles.avatar} style={{ objectFit: 'cover' }} />
                ) : (
                  <div className={styles.avatar}>👤</div>
                )}
                <div className={styles.headerInfo}>
                  <h2 className={styles.name}>{u.name || u.email} <span className={styles.roleBadge}>
                    {u.user_type === 'admin' ? 'مدير' : 
                     u.user_type === 'donor' ? 'متبرع' : 
                     u.user_type === 'organization' ? 'منظمة' : 
                     u.user_type === 'beneficiary' ? 'مستفيد' : 'مستخدم'}
                  </span></h2>
                  <p className={styles.meta}>
                    انضم: {u.created_at ? new Date(u.created_at).toLocaleDateString('ar-SA') : 'غير متاح'} • آخر دخول: {activity.last_login ? new Date(activity.last_login).toLocaleDateString('ar-SA') : 'غير متاح'}
                  </p>
                </div>
              </div>
            </div>

            <div className={styles.infoGrid}>
               <div className={styles.infoCard}>
                  <h3 className={styles.cardTitle}>المعلومات الشخصية</h3>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>البريد الإلكتروني:</span>
                    <span className={styles.infoValue}>{u.email}</span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>رقم الهاتف:</span>
                    <span className={styles.infoValue}>{u.phone || 'غير محدد'}</span>
                  </div>
                  <div className={styles.infoRow}>
                     <span className={styles.infoLabel}>النبذة:</span>
                     <span className={styles.infoValue}>{u.bio || 'لا توجد نبذة'}</span>
                   </div>
                </div>

                {profile?.organization && (
                  <div className={styles.infoCard}>
                    <h3 className={styles.cardTitle}>بيانات المنظمة</h3>
                    <div className={styles.infoRow}>
                      <span className={styles.infoLabel}>الاسم:</span>
                      <span className={styles.infoValue}>{profile.organization.name}</span>
                    </div>
                    <div className={styles.infoRow}>
                      <span className={styles.infoLabel}>الحالة:</span>
                      <span className={styles.infoValue}>
                        {profile.organization.status === 'approved' ? 'معتمد' : 
                         profile.organization.status === 'pending' ? 'قيد المراجعة' : 'مرفوض'}
                      </span>
                    </div>
                    <div className={styles.infoRow}>
                      <span className={styles.infoLabel}>الموقع:</span>
                      <span className={styles.infoValue}>{profile.organization.website || '-'}</span>
                    </div>
                  </div>
                )}
                
                <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                  <div className={styles.statLabel}>نقاطي</div>
                  <div className={styles.statValue}>{u.points_balance || 0}</div>
                </div>
                <div className={styles.statCard}>
                  <div className={styles.statLabel}>التبرعات</div>
                  <div className={styles.statValue}>{stats.donations}</div>
                </div>
                <div className={styles.statCard}>
                  <div className={styles.statLabel}>المشاريع</div>
                  <div className={styles.statValue}>{stats.projects}</div>
                </div>
                <div className={styles.statCard}>
                  <div className={styles.statLabel}>الحالات</div>
                  <div className={styles.statValue}>{stats.cases}</div>
                </div>
              </div>
            </div>

            <div className={styles.activitySection}>
              <h3 className={styles.sectionTitle}>آخر النشاطات</h3>
              <div className={styles.activityGrid}>
                <div className={styles.activityCard}>
                  <h4 className={styles.activityTitle}>تبرعات حديثة</h4>
                  <ul className={styles.list}>
                    {activity.donations?.length ? activity.donations.map((d) => (
                      <li key={d.id} className={styles.listItem}>
                        <span>{new Date(d.created_at).toLocaleDateString('ar-SA')}</span>
                        <span>{d.amount} دولار</span>
                        <span className={`${styles.badge} ${styles[d.status || 'pending']}`}>{d.status || 'pending'}</span>
                      </li>
                    )) : <li className={styles.empty}>لا توجد تبرعات حديثة</li>}
                  </ul>
                  <div className={styles.formActions}>
                    <button className={styles.secondaryBtn} onClick={() => setActiveTab('donations')}>عرض السجل</button>
                  </div>
                </div>
                <div className={styles.activityCard}>
                  <h4 className={styles.activityTitle}>مشاريع حديثة</h4>
                  <ul className={styles.list}>
                    {(() => {
                      const pendings = Array.isArray(activity.pending_donations)
                        ? activity.pending_donations.map(pd => ({
                            id: `PD${pd.id}`,
                            created_at: pd.created_at,
                            title: `طلب تبرع`,
                            status: pd.status || 'pending',
                            __type: 'pending_donation'
                          }))
                        : [];
                      const items = [...(activity.projects || []), ...pendings];
                      return items.length ? items.map((p) => (
                        <li key={p.id} className={styles.listItem}>
                          <span>{new Date(p.created_at).toLocaleDateString('ar-SA')}</span>
                          <span>{p.title}</span>
                          <span className={`${styles.badge} ${styles[p.status || 'pending']}`}>{p.status || 'pending'}</span>
                        </li>
                      )) : <li className={styles.empty}>لا توجد مشاريع حديثة</li>;
                    })()}
                  </ul>
                </div>
              </div>
            </div>

            {/* أزلنا نموذج التعديل الداخلي لضمان تناسق الصفحة والاكتفاء بالمودال */}
          </section>
        )}

        {activeTab === 'donations' && (
          <section className={styles.donationsSection}>
            <div className={styles.headerRow}>
              <h3 className={styles.sectionTitle}>سجل التبرعات</h3>
              <div className={styles.viewToggle}>
                <button
                  className={`${styles.toggleBtn} ${donationsView === 'list' ? styles.toggleActive : ''}`}
                  onClick={() => setDonationsView('list')}
                >
                  جدول
                </button>
                <button
                  className={`${styles.toggleBtn} ${donationsView === 'grid' ? styles.toggleActive : ''}`}
                  onClick={() => setDonationsView('grid')}
                >
                  بطاقات
                </button>
              </div>
            </div>

            <div className={styles.donationsStats}>
              <div className={styles.statBox}>
                <div className={styles.statLabel}>إجمالي التبرعات</div>
                <div className={styles.statValue}>{donationsStats.total.toLocaleString()} دولار</div>
              </div>
              <div className={styles.statBox}>
                <div className={styles.statLabel}>عدد التبرعات</div>
                <div className={styles.statValue}>{donationsStats.count}</div>
              </div>
              <div className={styles.statBox}>
                <div className={styles.statLabel}>إيصالات صادرة</div>
                <div className={styles.statValue}>{donationsStats.receipts}</div>
              </div>
            </div>

            <div className={styles.filtersRow}>
              <input
                type="text"
                className={styles.searchInput}
                placeholder="ابحث ضمن التبرعات"
                value={donationsFilters.q}
                onChange={(e) => setDonationsFilters(prev => ({ ...prev, q: e.target.value }))}
              />
              <select
                className={styles.filterSelect}
                value={donationsFilters.status}
                onChange={(e) => setDonationsFilters(prev => ({ ...prev, status: e.target.value }))}
              >
                <option value="all">الكل</option>
                <option value="pending">قيد الانتظار</option>
                <option value="confirmed">مؤكد</option>
                <option value="completed">مكتمل</option>
                <option value="rejected">مرفوض</option>
              </select>
              <button
                className={styles.refreshBtn}
                onClick={async () => {
                  const [donRes, payRes] = await Promise.all([
                    api.get('/donations'),
                    api.get('/payments')
                  ]);
                  const list1 = donRes.data?.data || donRes.data || [];
                  const list2 = payRes.data?.data || payRes.data || [];
                  const mappedPayments = Array.isArray(list2) ? list2.map(p => ({
                    id: `PAY${p.id}`,
                    created_at: p.created_at,
                    amount: Number(p.amount || 0),
                    project_name: p.project?.title || (p.meta?.project_name) || '',
                    status: p.status || 'pending',
                    receipt_url: null
                  })) : [];
                  setDonations([...(Array.isArray(list1) ? list1 : []), ...mappedPayments]);
                }}
              >
                تحديث
              </button>
            </div>

            {donationsView === 'list' ? (
              <div className={styles.tableContainer}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>التاريخ</th>
                      <th>المبلغ</th>
                      <th>المشروع</th>
                      <th>الحالة</th>
                      <th>إيصال</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donations
                      .filter(d => {
                        const q = donationsFilters.q.trim().toLowerCase();
                        const matchesQ = !q || (String(d.project_name || d.project?.title || '').toLowerCase().includes(q));
                        const st = String(d.status || '').toLowerCase();
                        const matchesSt = donationsFilters.status === 'all' || st === donationsFilters.status;
                        return matchesQ && matchesSt;
                      })
                      .map((d, i) => (
                        <tr key={d.id || i}>
                          <td>{i + 1}</td>
                          <td>{d.created_at ? new Date(d.created_at).toLocaleDateString('ar-SA') : '-'}</td>
                          <td>{d.amount} دولار</td>
                          <td>{d.project_name || d.project?.title || 'عام'}</td>
                          <td>
                            <span className={`${styles.badge} ${styles[String(d.status || 'pending')]}`}>
                              {d.status || 'pending'}
                            </span>
                          </td>
                          <td>{d.receipt_url || d.receipt_path ? 'متاح' : 'غير متاح'}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className={styles.cardsGrid}>
                {donations
                  .filter(d => {
                    const q = donationsFilters.q.trim().toLowerCase();
                    const matchesQ = !q || (String(d.project_name || d.project?.title || '').toLowerCase().includes(q));
                    const st = String(d.status || '').toLowerCase();
                    const matchesSt = donationsFilters.status === 'all' || st === donationsFilters.status;
                    return matchesQ && matchesSt;
                  })
                  .map((d, i) => (
                    <div key={d.id || i} className={styles.card}>
                      <div className={styles.cardImage}></div>
                          <div className={styles.cardBody}>
                            <div className={styles.cardTitle}>{d.project_name || d.project?.title || 'تبرع عام'}</div>
                            <div className={styles.cardMeta}>
                          <span>{d.amount} دولار</span>
                          <span className={`${styles.badge} ${styles[String(d.status || 'pending')]}`}>{d.status || 'pending'}</span>
                            </div>
                            <div className={styles.cardActions}>
                              <button className={styles.secondaryBtn}>عرض</button>
                            </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'saved' && (
          <section className={styles.donationsSection}>
            <div className={styles.headerRow}>
              <h3 className={styles.sectionTitle}>الحملات و المشاريع المحفوظة</h3>
            </div>
            <div className={styles.cardsGrid}>
              {saved.length ? saved.map((p) => (
                <div key={p.id} className={styles.card}>
                  <div className={styles.cardImage} style={{ backgroundImage: `url(${resolveSavedImage(p.image_path)})`, backgroundSize: 'cover', backgroundPosition: 'center' }}></div>
                  <div className={styles.cardBody}>
                    <div className={styles.cardTitle}>{p.title}</div>
                    <div className={styles.cardMeta}>
                      <span>—</span>
                      <span className={`${styles.badge} ${styles['pending']}`}>محفوظ</span>
                    </div>
                    <div className={styles.cardActions}>
                      <button className={styles.secondaryBtn} onClick={() => {
                        const next = saved.filter(x => x.id !== p.id);
                        setSaved(next);
                        localStorage.setItem('savedProjects', JSON.stringify(next));
                      }}>إلغاء</button>
                      <button className={styles.primaryBtn} onClick={() => setQuickDonateTarget(p)}>تبرع</button>
                    </div>
                  </div>
                </div>
              )) : <div className={styles.empty}>لا توجد عناصر محفوظة</div>}
            </div>
          </section>
        )}

        {activeTab === 'password' && (
          <section className={styles.passwordSection}>
            <h3 className={styles.sectionTitle}>تغيير كلمة المرور</h3>
            <form className={styles.form} onSubmit={submitPassword}>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>كلمة المرور الحالية</label>
                  <input type="password" name="current_password" value={pwForm.current_password} onChange={handlePwChange} className={styles.input} required />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>كلمة المرور الجديدة</label>
                  <input type="password" name="new_password" value={pwForm.new_password} onChange={handlePwChange} className={styles.input} required />
                </div>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>تأكيد كلمة المرور الجديدة</label>
                <input type="password" name="new_password_confirmation" value={pwForm.new_password_confirmation} onChange={handlePwChange} className={styles.input} required />
              </div>
              <div className={styles.formActions}>
                <button type="submit" className={styles.submitButton}>تحديث كلمة المرور</button>
              </div>
            </form>
          </section>
        )}
      </main>
      
    </div>
    {showEditModal && (
      <div className={styles.modalOverlay} onClick={() => setShowEditModal(false)}>
        <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
          <div className={styles.modalHeader}>
            <div className={styles.modalTitle}>تعديل الملف الشخصي</div>
            <button className={styles.modalClose} onClick={() => setShowEditModal(false)}>✕</button>
          </div>
          <form className={styles.form} onSubmit={submitProfile}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.label}>الاسم</label>
                <input className={styles.input} type="text" name="name" value={editForm.name} onChange={handleEditChange} required />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>الإيميل</label>
                <input className={styles.input} type="email" name="email" value={editForm.email} onChange={handleEditChange} required />
              </div>
            </div>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.label}>رقم الهاتف</label>
                <input className={styles.input} type="text" name="phone" value={editForm.phone} onChange={handleEditChange} />
              </div>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>النبذة</label>
              <textarea className={styles.input} name="bio" value={editForm.bio} onChange={handleEditChange} rows="3" />
            </div>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.label}>صورة الملف</label>
                <input className={styles.input} type="file" accept="image/*" onChange={handlePhoto} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>صورة الغلاف</label>
                <input className={styles.input} type="file" accept="image/*" onChange={handleCover} />
              </div>
            </div>
            <div className={styles.modalActions}>
              <button type="button" className={styles.cancelBtn} onClick={() => setShowEditModal(false)}>إلغاء</button>
              <button type="submit" className={styles.submitButton}>حفظ</button>
            </div>
          </form>
        </div>
      </div>
    )}
    {quickDonateTarget && (
      <QuickDonateModal
        onClose={() => setQuickDonateTarget(null)}
        projectId={quickDonateTarget.__type === 'project' ? quickDonateTarget.id : undefined}
        caseId={quickDonateTarget.__type === 'case' ? quickDonateTarget.id : undefined}
      />
    )}
    </>
  );
}
