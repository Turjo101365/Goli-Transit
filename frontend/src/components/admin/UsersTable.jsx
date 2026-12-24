import { formatDateTime, localNumber } from '../../utils/format.js';

/** The table of registered users. */
export function UsersTable({
  authUser,
  handleDeleteUser,
  handleViewUserDetails,
  lang,
  setEditingUser,
  setEditUserForm,
  users,
}) {
  return (
    <div className="profile-card" style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5, fontFamily: 'var(--data)' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--line)', color: 'var(--c70)', textAlign: 'left' }}>
            <th style={{ padding: '10px 12px' }}>ID</th>
            <th style={{ padding: '10px 12px' }}>{lang === 'bn' ? 'ব্যবহারকারী' : 'User'}</th>
            <th style={{ padding: '10px 12px' }}>{lang === 'bn' ? 'রোল' : 'Role'}</th>
            <th style={{ padding: '10px 12px' }}>{lang === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
            <th style={{ padding: '10px 12px' }}>{lang === 'bn' ? 'ট্রিপ' : 'Trips'}</th>
            <th style={{ padding: '10px 12px' }}>{lang === 'bn' ? 'সংরক্ষিত রুট' : 'Saved Routes'}</th>
            <th style={{ padding: '10px 12px' }}>{lang === 'bn' ? 'যোগদানের তারিখ' : 'Joined'}</th>
            <th style={{ padding: '10px 12px', textAlign: 'right' }}>{lang === 'bn' ? 'অ্যাকশন' : 'Actions'}</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 ? (
            <tr>
              <td colSpan={8} style={{ padding: '24px 12px', textAlign: 'center', color: 'var(--c70)' }}>
                {lang === 'bn' ? 'কোনো ব্যবহারকারী পাওয়া যায়নি।' : 'No users found matching query.'}
              </td>
            </tr>
          ) : (
            users.map((u) => (
              <tr key={u.id} style={{ borderBottom: '1px solid var(--line)' }}>
                <td style={{ padding: '10px 12px', color: 'var(--c70)' }}>#{u.id}</td>
                <td style={{ padding: '10px 12px' }}>
                  <div style={{ fontWeight: 600, color: 'var(--cream)' }}>
                    {u.name}
                    {u.role === 'admin' && (
                      <span style={{ marginLeft: 6, fontSize: 10.5, background: 'var(--metro)', color: '#fff', padding: '1px 6px', borderRadius: 3, fontWeight: 700 }}>
                        {u.id === 1 ? 'SUPER ADMIN' : 'ADMIN'}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--c70)' }}>{u.email}</div>
                </td>
                <td style={{ padding: '10px 12px' }}>
                  <span style={{
                    padding: '3px 8px',
                    borderRadius: 3,
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    background: u.role === 'admin' ? 'rgba(39, 185, 122, 0.2)' : (u.role === 'moderator' ? 'rgba(217, 114, 64, 0.2)' : 'var(--ground2)'),
                    color: u.role === 'admin' ? 'var(--metro)' : (u.role === 'moderator' ? 'var(--sev-3)' : 'var(--cream)')
                  }}>
                    {u.role}
                  </span>
                </td>
                <td style={{ padding: '10px 12px' }}>
                  <span style={{
                    padding: '3px 8px',
                    borderRadius: 3,
                    fontSize: 11,
                    fontWeight: 600,
                    background: u.status === 'active' ? 'rgba(39, 185, 122, 0.15)' : 'rgba(224, 90, 58, 0.15)',
                    color: u.status === 'active' ? 'var(--metro)' : 'var(--stamp)'
                  }}>
                    {u.status}
                  </span>
                </td>
                <td style={{ padding: '10px 12px', color: 'var(--cream)' }}>
                  {localNumber(u.tripCount, lang)}
                </td>
                <td style={{ padding: '10px 12px', color: 'var(--metro)', fontWeight: 600 }}>
                  {localNumber(u.savedRoutesCount, lang)}
                </td>
                <td style={{ padding: '10px 12px', color: 'var(--c70)', fontSize: 12.5 }}>
                  {formatDateTime(u.createdAt, lang)}
                </td>
                <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', gap: 6 }}>
                    <button
                      type="button"
                      className="action-chip"
                      onClick={() => handleViewUserDetails(u.id)}
                      title={lang === 'bn' ? 'ইউজার প্রোফাইল ও অ্যাক্টিভিটি দেখুন' : 'View User Profile & Activity'}
                      style={{ padding: '4px 8px', fontSize: 12 }}
                    >
                      👁️
                    </button>
                    <button
                      type="button"
                      className="action-chip"
                      onClick={() => {
                        setEditingUser(u);
                        setEditUserForm({
                          name: u.name,
                          role: u.role,
                          status: u.status,
                          phone: u.phone || ''
                        });
                      }}
                      style={{ padding: '4px 8px', fontSize: 12 }}
                    >
                      ✏️ {lang === 'bn' ? 'এডিট' : 'Edit'}
                    </button>
                    {authUser?.id !== u.id && authUser?.role === 'admin' && (
                      <button
                        type="button"
                        className="action-chip action-chip--logout"
                        onClick={() => handleDeleteUser(u.id, u.name)}
                        style={{ padding: '4px 8px', fontSize: 12 }}
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
