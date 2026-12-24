import { localNumber } from '../../utils/format.js';

/** The header card of the admin page. */
export function AdminHero({ authUser, lang, loadDashboardData, refreshing, setShowInviteModal, userTotal }) {
  return (
    <div className="profile-hero-card" style={{ borderLeft: '5px solid var(--metro)', background: 'linear-gradient(135deg, var(--ground2) 0%, rgba(0, 103, 71, 0.06) 100%)' }}>
      <div className="profile-hero-left">
        <div className="profile-avatar-wrap">
          <div
            className="profile-avatar"
            style={{
              fontSize: 28,
              background: 'linear-gradient(135deg, #006747 0%, #004d34 100%)',
              color: '#FFFFFF',
              border: '3px solid var(--ground)',
              boxShadow: '0 0 0 2px var(--metro)'
            }}
          >
            🛡️
          </div>
          <span className="profile-avatar-online-dot" title="Live System Active" />
        </div>

        <div className="profile-hero-info">
          <div className="profile-hero-name-row">
            <h1 className="profile-hero-name" style={{ fontSize: 23, letterSpacing: '-0.01em' }}>
              {lang === 'bn' ? 'অ্যাডমিন কমান্ড সেন্টার' : 'Transit Admin Command Center'}
            </h1>
            <span className="profile-tag profile-tag--verified" style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8 }}>
              🛡️ {authUser?.role === 'admin' ? 'SUPER ADMIN' : 'MODERATOR'}
            </span>
            <span style={{
              fontSize: 11,
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: 12,
              background: 'rgba(16, 185, 129, 0.12)',
              color: '#10B981',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4
            }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981', display: 'inline-block' }} />
              {lang === 'bn' ? 'লাইভ সিস্টেম সচল' : 'Live System Active'}
            </span>
          </div>

          <p className="profile-hero-email" style={{ fontSize: 13.5, color: 'var(--c70)', marginTop: 3 }}>
            {lang === 'bn' ? 'সুপার অ্যাডমিন অধিবেশন • সম্পূর্ণ ডেটাবেজ ও ট্রানজিট নেটওয়ার্ক নিয়ন্ত্রণ' : 'Super Admin Session • Full database and transit network control'}
          </p>

          <div className="profile-meta-row" style={{ marginTop: 6 }}>
            <span className="profile-id-chip" title="Active Admin Account">
              <span>👤</span>
              <span>{authUser?.name || 'Administrator'} ({authUser?.email || 'admin@golitransit.com'})</span>
            </span>
            <span style={{ color: 'var(--c45)', fontSize: 12 }}>•</span>
            <span style={{ color: 'var(--c70)', fontSize: 12.5, fontFamily: 'var(--data)' }}>
              {lang === 'bn' ? `মোট রেজিস্টার্ড ইউজার: ${localNumber(userTotal, lang)}` : `Total Users: ${userTotal}`}
            </span>
          </div>
        </div>
      </div>

      <div className="profile-hero-actions">
        <button
          type="button"
          className="action-chip"
          onClick={() => loadDashboardData(true)}
          disabled={refreshing}
          style={{ fontWeight: 600, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <span>{refreshing ? '⟳' : '🔄'}</span>
          <span>{refreshing ? (lang === 'bn' ? 'রিফ্রেশ হচ্ছে...' : 'Refreshing...') : (lang === 'bn' ? 'রিফ্রেশ' : 'Refresh Data')}</span>
        </button>
        <button
          type="button"
          className="hero-btn-primary"
          onClick={() => setShowInviteModal(true)}
          style={{ padding: '8px 16px', fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
        >
          <span>✉️</span>
          <span>{lang === 'bn' ? 'অ্যাডমিন ইনভাইট' : 'Invite Admin'}</span>
        </button>
      </div>
    </div>
  );
}
