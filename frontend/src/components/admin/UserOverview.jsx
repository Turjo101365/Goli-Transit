import { formatDateTime, localNumber } from '../../utils/format.js';

/** The overview of one user with their figures. */
export function UserOverview({ lang, setEditingUser, setEditUserForm, viewingUserDetails }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Key Stats Counter Tiles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
        <div style={{ background: 'var(--ground)', padding: '12px 14px', borderRadius: 6, border: '1px solid var(--line)' }}>
          <div style={{ fontSize: 11.5, color: 'var(--c70)' }}>{lang === 'bn' ? 'মোট ট্রিপ' : 'Total Trips'}</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--cream)', marginTop: 4 }}>
            {localNumber(viewingUserDetails.stats?.totalTrips || 0, lang)}
          </div>
        </div>
        <div style={{ background: 'var(--ground)', padding: '12px 14px', borderRadius: 6, border: '1px solid var(--line)' }}>
          <div style={{ fontSize: 11.5, color: 'var(--c70)' }}>{lang === 'bn' ? 'মোট দূরত্ব' : 'Total Distance'}</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--metro)', marginTop: 4 }}>
            {localNumber(viewingUserDetails.stats?.totalDistanceKm || 0, lang)} km
          </div>
        </div>
        <div style={{ background: 'var(--ground)', padding: '12px 14px', borderRadius: 6, border: '1px solid var(--line)' }}>
          <div style={{ fontSize: 11.5, color: 'var(--c70)' }}>{lang === 'bn' ? 'সংরক্ষিত রুট' : 'Saved Routes'}</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--cream)', marginTop: 4 }}>
            {localNumber(viewingUserDetails.stats?.totalSavedRoutes || 0, lang)}
          </div>
        </div>
        <div style={{ background: 'var(--ground)', padding: '12px 14px', borderRadius: 6, border: '1px solid var(--line)' }}>
          <div style={{ fontSize: 11.5, color: 'var(--c70)' }}>{lang === 'bn' ? 'প্রিয় স্টেশন' : 'Favorite Stops'}</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--cream)', marginTop: 4 }}>
            {localNumber(viewingUserDetails.stats?.totalFavoriteStops || 0, lang)}
          </div>
        </div>
        <div style={{ background: 'var(--ground)', padding: '12px 14px', borderRadius: 6, border: '1px solid var(--line)' }}>
          <div style={{ fontSize: 11.5, color: 'var(--c70)' }}>{lang === 'bn' ? 'যাত্রী রিপোর্ট' : 'Reports Filed'}</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--cream)', marginTop: 4 }}>
            {localNumber(viewingUserDetails.stats?.totalIncidentReports || 0, lang)}
          </div>
        </div>
      </div>

      {/* Detailed User Attributes */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12, fontSize: 13.5, fontFamily: 'var(--data)' }}>
        <div style={{ background: 'var(--ground)', padding: 14, borderRadius: 6, border: '1px solid var(--line)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--line)', paddingBottom: 6, marginBottom: 6 }}>
            <span style={{ color: 'var(--c70)' }}>{lang === 'bn' ? 'ডাটাবেজ ইউজার আইডি:' : 'Database User ID:'}</span>
            <strong>#{viewingUserDetails.user.id}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--line)', paddingBottom: 6, marginBottom: 6 }}>
            <span style={{ color: 'var(--c70)' }}>{lang === 'bn' ? 'পুরো নাম:' : 'Full Name:'}</span>
            <strong>{viewingUserDetails.user.name}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--line)', paddingBottom: 6, marginBottom: 6 }}>
            <span style={{ color: 'var(--c70)' }}>{lang === 'bn' ? 'ইমেইল অ্যাড্রেস:' : 'Email Address:'}</span>
            <code>{viewingUserDetails.user.email}</code>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--line)', paddingBottom: 6, marginBottom: 6 }}>
            <span style={{ color: 'var(--c70)' }}>{lang === 'bn' ? 'ফোন নম্বর:' : 'Phone Number:'}</span>
            <span>{viewingUserDetails.user.phone || 'N/A'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--c70)' }}>{lang === 'bn' ? 'বায়ো / বিবরণ:' : 'Bio:'}</span>
            <span>{viewingUserDetails.user.bio || '—'}</span>
          </div>
        </div>

        <div style={{ background: 'var(--ground)', padding: 14, borderRadius: 6, border: '1px solid var(--line)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--line)', paddingBottom: 6, marginBottom: 6 }}>
            <span style={{ color: 'var(--c70)' }}>{lang === 'bn' ? 'সিস্টেম রোল:' : 'System Role:'}</span>
            <span style={{ textTransform: 'uppercase', fontWeight: 700, color: 'var(--metro)' }}>{viewingUserDetails.user.role}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--line)', paddingBottom: 6, marginBottom: 6 }}>
            <span style={{ color: 'var(--c70)' }}>{lang === 'bn' ? 'অ্যাকাউন্ট স্ট্যাটাস:' : 'Account Status:'}</span>
            <span style={{ fontWeight: 600, color: viewingUserDetails.user.status === 'active' ? 'var(--metro)' : 'var(--stamp)' }}>{viewingUserDetails.user.status}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--line)', paddingBottom: 6, marginBottom: 6 }}>
            <span style={{ color: 'var(--c70)' }}>{lang === 'bn' ? 'রেজিস্ট্রেশন তারিখ:' : 'Registered On:'}</span>
            <span>{formatDateTime(viewingUserDetails.user.createdAt, lang)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--line)', paddingBottom: 6, marginBottom: 6 }}>
            <span style={{ color: 'var(--c70)' }}>{lang === 'bn' ? 'সর্বশেষ লগইন:' : 'Last Login:'}</span>
            <span>{viewingUserDetails.user.lastLoginAt ? formatDateTime(viewingUserDetails.user.lastLoginAt, lang) : (lang === 'bn' ? 'তথ্য নেই' : 'N/A')}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--c70)' }}>{lang === 'bn' ? 'কমিউটার লেভেল:' : 'Commuter Tier:'}</span>
            <span style={{ color: 'var(--sev-3)', fontWeight: 600 }}>{viewingUserDetails.user.role === 'admin' ? 'System Administrator' : 'Dhaka Explorer'}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
        <button
          type="button"
          className="action-chip"
          onClick={() => {
            const u = viewingUserDetails.user;
            setEditingUser(u);
            setEditUserForm({
              name: u.name,
              role: u.role,
              status: u.status,
              phone: u.phone || ''
            });
          }}
        >
          ✏️ {lang === 'bn' ? 'এই ব্যবহারকারী এডিট করুন' : 'Edit User Profile'}
        </button>
      </div>
    </div>
  );
}
