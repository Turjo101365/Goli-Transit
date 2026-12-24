import { formatDateTime, localNumber } from '../../utils/format.js';

/** The table of a user's saved routes. */
export function UserSavedRoutes({ handleDeleteSavedRoute, lang, viewingUserDetails }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontSize: 13, color: 'var(--c70)' }}>
        {lang === 'bn'
          ? `এই ব্যবহারকারীর দ্বারা সংরক্ষিত মোট ${localNumber(viewingUserDetails.savedRoutes?.length || 0, lang)} টি রুট:`
          : `Total ${viewingUserDetails.savedRoutes?.length || 0} routes saved by this commuter:`}
      </div>

      {(!viewingUserDetails.savedRoutes || viewingUserDetails.savedRoutes.length === 0) ? (
        <div style={{ padding: '30px 14px', textAlign: 'center', background: 'var(--ground)', borderRadius: 6, color: 'var(--c70)' }}>
          {lang === 'bn' ? 'এই ব্যবহারকারী এখনও কোনো রুট সংরক্ষণ করেননি।' : 'This commuter has not saved any routes yet.'}
        </div>
      ) : (
        <div style={{ overflowX: 'auto', background: 'var(--ground)', borderRadius: 6, border: '1px solid var(--line)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, fontFamily: 'var(--data)' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--line)', color: 'var(--c70)', textAlign: 'left' }}>
                <th style={{ padding: '8px 10px' }}>ID</th>
                <th style={{ padding: '8px 10px' }}>{lang === 'bn' ? 'রুটের নাম' : 'Route Name'}</th>
                <th style={{ padding: '8px 10px' }}>{lang === 'bn' ? 'শুরু (Origin)' : 'Origin'}</th>
                <th style={{ padding: '8px 10px' }}>{lang === 'bn' ? 'গন্তব্য (Destination)' : 'Destination'}</th>
                <th style={{ padding: '8px 10px' }}>{lang === 'bn' ? 'মোড' : 'Mode'}</th>
                <th style={{ padding: '8px 10px' }}>{lang === 'bn' ? 'সময়' : 'Duration'}</th>
                <th style={{ padding: '8px 10px' }}>{lang === 'bn' ? 'তারিখ' : 'Saved On'}</th>
                <th style={{ padding: '8px 10px', textAlign: 'right' }}>{lang === 'bn' ? 'অ্যাকশন' : 'Action'}</th>
              </tr>
            </thead>
            <tbody>
              {viewingUserDetails.savedRoutes.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--line)' }}>
                  <td style={{ padding: '8px 10px', color: 'var(--c70)' }}>#{r.id}</td>
                  <td style={{ padding: '8px 10px', fontWeight: 600, color: 'var(--cream)' }}>
                    🧭 {r.name}
                  </td>
                  <td style={{ padding: '8px 10px', color: 'var(--cream)' }}>📍 {r.fromLocation}</td>
                  <td style={{ padding: '8px 10px', color: 'var(--cream)' }}>🏁 {r.toLocation}</td>
                  <td style={{ padding: '8px 10px' }}>
                    <span style={{ padding: '2px 6px', borderRadius: 3, fontSize: 11, background: 'var(--ground2)', color: 'var(--cream)', textTransform: 'uppercase' }}>
                      {r.mode}
                    </span>
                  </td>
                  <td style={{ padding: '8px 10px', color: 'var(--metro)', fontWeight: 600 }}>
                    {r.durationMinutes ? `${localNumber(r.durationMinutes, lang)} min` : '—'}
                  </td>
                  <td style={{ padding: '8px 10px', color: 'var(--c70)', fontSize: 12 }}>
                    {formatDateTime(r.createdAt, lang)}
                  </td>
                  <td style={{ padding: '8px 10px', textAlign: 'right' }}>
                    <button
                      type="button"
                      className="action-chip action-chip--logout"
                      onClick={() => handleDeleteSavedRoute(r.id, r.name)}
                      title={lang === 'bn' ? 'রুট মুছে ফেলুন' : 'Delete Route'}
                      style={{ padding: '3px 8px', fontSize: 11 }}
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
