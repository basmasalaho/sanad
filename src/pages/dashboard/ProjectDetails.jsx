import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { getProjectById, deleteProject } from '../../api/projects';
import { getDonations } from '../../api/donations';
import { getAdminPendingDonations } from '../../api/pendingDonations';
import { getPayments } from '../../api/payments';
import styles from '../../styles/ProjectDetails.module.css';

export default function ProjectDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const resolveImage = (p) => {
    const path = p?.image_path || '';
    if (!path) return '';
    if (path.startsWith('http')) return path;
    const normalized = path.startsWith('projects') ? `/storage/${path}` : path;
    const base = window.location.origin;
    return `${base}${normalized.startsWith('/') ? '' : '/'}${normalized}`;
  };

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        let projectValue = null;
        if (id) {
          const projectData = await getProjectById(id);
          projectValue = projectData.data || projectData;
        } else if (location.state?.project) {
          projectValue = location.state.project;
        }
        if (projectValue) {
          setProject(projectValue);
        }

        const [donationsData, pendingData, paymentsData] = await Promise.all([
          getDonations().catch(() => ({ data: [] })),
          getAdminPendingDonations().catch(() => []),
          getPayments({ project_id: id, per_page: 100 }).catch(() => ({ data: [] })),
        ]);
        const allDonations = donationsData.data || donationsData || [];
        const approvedPendings = Array.isArray(pendingData)
          ? pendingData.filter(p => String(p.status || '').toLowerCase() === 'approved')
          : [];
        const projectApprovedPendings = approvedPendings.filter(p => {
          const pid = Number(id);
          return p.project_id === pid;
        });
        const mappedPendings = projectApprovedPendings.map(p => ({
          id: `P${p.id}`,
          created_at: p.updated_at || p.created_at,
          amount: p.amount,
          donor_name: p.payer_name || p.user?.name,
          user: p.user,
          phone: p.phone,
          method: 'shamcash',
        }));
        const paymentsList = (paymentsData.data?.data || paymentsData.data || paymentsData || [])
          .map(pay => ({
            id: `PAY${pay.id}`,
            created_at: pay.created_at,
            amount: Number(pay.amount || 0),
            donor_name: pay.user?.name,
            user: pay.user,
            method: pay.method || 'other',
            project_id: pay.project_id,
            status: pay.status || 'pending'
          }))
          .filter(p => Number(p.project_id) === Number(id));
        setDonations([...mappedPendings, ...paymentsList, ...allDonations.filter(d => d.project_id === Number(id))]);
      } catch (error) {
        console.error('Error fetching project data:', error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id, location.state]);

  // حساب الإحصائيات
  const stats = {
    totalProgress: project ? Math.min(100, Math.round(((project.raised_amount || 0) / (project.goal_amount || 1)) * 100)) : 0,
    totalAmount: project?.goal_amount || 0,
    collectedAmount: project?.raised_amount || 0,
    dueAmount: ((project?.goal_amount || 0) - (project?.raised_amount || 0))
  };

  // Pagination
  const totalPages = Math.ceil(donations.length / itemsPerPage);
  const paginatedDonations = donations.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <div className={styles.loading}>جاري تحميل تفاصيل المشروع...</div>;
  }

  if (!project) {
    return <div className={styles.loading}>المشروع غير موجود</div>;
  }

  const progressPercentage = stats.totalProgress;

  const formatKey = (d) => {
    const yr = d.getFullYear();
    const mo = `${d.getMonth() + 1}`.padStart(2, '0');
    const da = `${d.getDate()}`.padStart(2, '0');
    return `${yr}-${mo}-${da}`;
  };

  const lastDays = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    return formatKey(d);
  });

  const dailyTotals = lastDays.map(day => {
    let sum = 0;
    for (let i = 0; i < donations.length; i++) {
      const dt = new Date(donations[i].created_at);
      if (formatKey(dt) === day) {
        sum += Number(donations[i].amount || 0);
      }
    }
    return sum;
  });

  const chartWidth = 520;
  const chartHeight = 240;
  const padding = 20;
  const innerW = chartWidth - padding * 2;
  const innerH = chartHeight - padding * 2;
  const maxVal = Math.max(1, ...dailyTotals);

  const points = dailyTotals
    .map((v, i) => {
      const x = padding + (i * innerW) / (dailyTotals.length - 1);
      const y = chartHeight - padding - (v / maxVal) * innerH;
      return `${x},${y}`;
    })
    .join(' ');

  const handleDelete = async () => {
    if (!project?.id) return;
    const ok = window.confirm(`تأكيد حذف المشروع "${project.title || project.name}"؟`);
    if (!ok) return;
    try {
      await deleteProject(project.id);
      alert('تم حذف المشروع بنجاح');
      navigate('/dashboard/projects', { state: { refresh: true } });
    } catch (e) {
      alert(e.response?.data?.message || 'فشل حذف المشروع (يحتاج صلاحيات الأدمن)');
    }
  };

  return (
    <div className={styles.projectDetails}>
      <div className={styles.header}>
        <div className={styles.headerTop}>
          <h1 className={styles.pageTitle}>تفاصيل مشروع: {project.title || project.name || 'غير محدد'}</h1>
        </div>
        {project.image_path && (
          <img
            src={resolveImage(project)}
            alt={project.title || 'صورة المشروع'}
            style={{ width: 96, height: 64, objectFit: 'cover', borderRadius: 6, border: '1px solid rgba(255,255,255,0.5)' }}
          />
        )}
        <button 
          className={styles.addProjectBtn}
          onClick={() => navigate('/dashboard/projects/create')}
        >
          <span className={styles.folderIcon}>📁</span>
          إضافة مشروع
        </button>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>الإجمالي</div>
          <div className={styles.statValue}>{progressPercentage}%</div>
          <div className={styles.progressBar}>
            <div 
              className={styles.progressFill}
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statLabel}>المبلغ الكلي</div>
          <div className={styles.statValue}>{stats.totalAmount.toLocaleString()}</div>
          <span className={styles.trendIcon}>📈</span>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statLabel}>المبلغ المجمع</div>
          <div className={styles.statValue}>{stats.collectedAmount.toLocaleString()}</div>
          <span className={styles.trendIcon}>📈</span>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statLabel}>المبلغ المستحق</div>
          <div className={styles.statValue}>{stats.dueAmount.toLocaleString()}</div>
          <span className={styles.trendIcon}>📈</span>
        </div>
      </div>

      <div className={styles.mainContent}>
        <div className={styles.leftPanel}>
          <div className={styles.panel}>
            <h2 className={styles.panelTitle}>{project.title || project.name || 'بدون عنوان'}</h2>
            
            <div className={styles.progressSection}>
              <div className={styles.progressLabel}>نسبة الإنجاز</div>
              <div className={styles.progressBarLarge}>
                <div 
                  className={styles.progressFillLarge}
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
              <div className={styles.progressPercentage}>{progressPercentage}%</div>
            </div>

            <div className={styles.detailsForm}>
              <div className={styles.formGroup}>
                <label>تفاصيل سريعة</label>
                <input 
                  type="text" 
                  value={project.quick_details || project.description?.substring(0, 50) || ''} 
                  readOnly
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label>مدير المشروع</label>
                <input 
                  type="text" 
                  value={project.manager_name || 'غير محدد'} 
                  readOnly
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label>الحالة</label>
                <input 
                  type="text" 
                  value={project.status === 'published' ? 'منشور' : 
                        project.status === 'active' ? 'نشط' : 
                        project.status || 'غير محدد'} 
                  readOnly
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label>النوع</label>
                <input 
                  type="text" 
                  value={project.category || project.category_name || 'عام'} 
                  readOnly
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label>تاريخ البدء</label>
                <input 
                  type="text" 
                  value={formatDate(project.start_date || project.created_at)} 
                  readOnly
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label>المستفيد</label>
                <input 
                  type="text" 
                  value={project.beneficiary || 'غير محدد'} 
                  readOnly
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label>مدير المشروع</label>
                <div className={styles.managerInput}>
                  <input 
                    type="text" 
                    value={project.manager_name || project.manager || 'غير محدد'} 
                    readOnly
                    className={styles.input}
                  />
                  <span className={styles.managerAvatar}>👤</span>
                </div>
              </div>
            </div>

            <div className={styles.actionButtons}>
              <button className={styles.actionsBtn}>إجراءات</button>
              <button 
                className={styles.editBtn}
          onClick={() => navigate('/dashboard/projects/create', { state: { project, editMode: true } })}
        >
          تعديل
        </button>
        <button className={styles.deleteBtn} onClick={handleDelete}>حذف</button>
      </div>
          </div>
        </div>

        <div className={styles.rightPanel}>
          <div className={styles.panel}>
            <h3 className={styles.chartTitle}>حركة التبرع (آخر 30 يوم)</h3>
            <div className={styles.chartContainer}>
              <svg className={styles.lineChart} viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none">
                <polyline className={styles.linePath} points={points} />
              </svg>
              <div className={styles.chartLegend}>
                <span className={styles.legendDot}></span>
                مجموع التبرعات اليومية
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.donorsSection}>
        <div className={styles.donorsHeader}>
          <h3 className={styles.donorsTitle}>المتبرعين</h3>
          <div className={styles.paginationInfo}>
            عرض {paginatedDonations.length} من {donations.length} صفحة
          </div>
        </div>

        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>#</th>
                <th>التاريخ</th>
                <th>القيمة</th>
                <th>المان</th>
                <th>رقم التواصل</th>
                <th>الوسيلة</th>
              </tr>
            </thead>
            <tbody>
              {paginatedDonations.length > 0 ? (
                paginatedDonations.map((donation, index) => (
                  <tr key={donation.id}>
                    <td>#{(currentPage - 1) * itemsPerPage + index + 1}</td>
                    <td>{formatDateTime(donation.created_at)}</td>
                    <td className={styles.amount}>{donation.amount}</td>
                    <td>
                      <div className={styles.donorCell}>
                        <span className={styles.donorAvatar}>👤</span>
                        <span>{donation.donor_name || donation.user?.name || 'غير محدد'}</span>
                      </div>
                    </td>
                    <td>{donation.contact_number || donation.phone || '+963 XXX XXX XXX'}</td>
                    <td>{donation.method || donation.payment_method || 'غير محدد'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className={styles.noData}>لا توجد تبرعات</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className={styles.pagination}>
            <button 
              className={styles.paginationBtn}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              السابق
            </button>
            <div className={styles.paginationNumbers}>
              {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => {
                let pageNum;
                if (totalPages <= 10) {
                  pageNum = i + 1;
                } else if (currentPage <= 5) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 4) {
                  pageNum = totalPages - 9 + i;
                } else {
                  pageNum = currentPage - 5 + i;
                }
                return (
                  <button
                    key={pageNum}
                    className={`${styles.pageNumber} ${currentPage === pageNum ? styles.active : ''}`}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                );
              })}
              {totalPages > 10 && currentPage < totalPages - 4 && (
                <>
                  <span className={styles.paginationDots}>...</span>
                  <button
                    className={styles.pageNumber}
                    onClick={() => setCurrentPage(totalPages)}
                  >
                    {totalPages}
                  </button>
                </>
              )}
            </div>
            <button 
              className={styles.paginationBtn}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              التالي
            </button>
          </div>
        )}
      </div>

      {/* Project Information Form */}
      <div className={styles.projectInfoSection}>
        <h3 className={styles.infoTitle}>
          <span className={styles.infoIcon}>ℹ️</span>
          معلومات المشروع
        </h3>
        <div className={styles.infoForm}>
          <div className={styles.infoFormGroup}>
            <label>اسم المشروع</label>
            <input 
              type="text" 
              value={project.title || project.name || ''} 
              readOnly
              className={styles.infoInput}
            />
          </div>

          <div className={styles.infoFormGroup}>
            <label>بداية المشروع</label>
            <input 
              type="text" 
              value={formatDate(project.start_date || project.created_at)} 
              readOnly
              className={styles.infoInput}
            />
          </div>

          <div className={styles.infoFormGroup}>
            <label>نهاية المشروع</label>
            <input 
              type="text" 
              value={formatDate(project.end_date || project.target_date)} 
              readOnly
              className={styles.infoInput}
            />
          </div>

          <div className={styles.infoFormGroupFull}>
            <label>الوصف</label>
            <textarea 
              value={project.description || 'هذا النص هو مثال لنص يمكن أن يستبدل في نفس المساحة'} 
              readOnly
              className={styles.infoTextarea}
              rows="4"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
