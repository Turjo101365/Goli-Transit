import { formatDateTime } from '../../utils/format.js';

/** The timeline of what a user did in the app. */
export function UserActivityTimeline({ lang, viewingUserDetails }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontSize: 13, color: 'var(--c70)' }}>
        {lang === 'bn'
          ? `ব্যবহারকারীর সাম্প্রতিক সকল কার্যক্রম ও কর্মকাণ্ডের বিবরণী:`
          : `Chronological activity stream of everything this user did:`}
      </div>

      {(!viewingUserDetails.activities || viewingUserDetails.activities.length === 0) ? (
        <div style={{ padding: '30px 14px', textAlign: 'center', background: 'var(--ground)', borderRadius: 6, color: 'var(--c70)' }}>
          {lang === 'bn' ? 'কোনো সাম্প্রতিক কার্যক্রম পাওয়া যায়নি।' : 'No recorded activity found for this user.'}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {viewingUserDetails.activities.map((act) => {
            let icon = '⚡';
            let tagColor = 'var(--cream)';
            if (act.type.includes('login') || act.type.includes('auth')) {
              icon = '🔑';
              tagColor = 'var(--metro)';
            } else if (act.type.includes('route')) {
              icon = '🧭';
              tagColor = '#38bdf8';
            } else if (act.type.includes('trip')) {
              icon = '🚗';
              tagColor = 'var(--sev-3)';
            } else if (act.type.includes('stop')) {
              icon = '📍';
              tagColor = '#f59e0b';
            } else if (act.type.includes('incident')) {
              icon = '📢';
              tagColor = 'var(--stamp)';
            } else if (act.type.includes('profile')) {
              icon = '✏️';
              tagColor = '#a855f7';
            }

            return (
              <div
                key={act.id}
                style={{
                  background: 'var(--ground)',
                  padding: '12px 14px',
                  borderRadius: 6,
                  border: '1px solid var(--line)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12
                }}
              >
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: 4,
                  background: 'var(--ground2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 16,
                  flexShrink: 0
                }}>
                  {icon}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                    <div style={{ fontWeight: 600, color: 'var(--cream)', fontSize: 13.5 }}>
                      {act.title}
                    </div>
                    <span style={{ fontSize: 11.5, color: 'var(--c70)' }}>
                      🕒 {formatDateTime(act.createdAt, lang)}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                    <span style={{
                      padding: '1px 6px',
                      borderRadius: 3,
                      fontSize: 10.5,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      background: 'var(--ground2)',
                      color: tagColor
                    }}>
                      {act.type}
                    </span>

                    {act.details && Object.keys(act.details).length > 0 && (
                      <span style={{ fontSize: 12, color: 'var(--c70)' }}>
                        {act.details.from && act.details.to
                          ? `(📍 ${act.details.from} ➔ 🏁 ${act.details.to} • ${act.details.mode || ''})`
                          : (act.details.name ? `"${act.details.name}"` : '')
                        }
                      </span>
                    )}

                    {act.ipAddress && (
                      <span style={{ fontSize: 11, color: 'var(--c45)', marginLeft: 'auto' }}>
                        IP: {act.ipAddress}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
