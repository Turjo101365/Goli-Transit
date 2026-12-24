import { formatDateTime, localNumber } from '../../utils/format.js';

/** The table of a user's trips. */
export function UserTrips({ lang, viewingUserDetails }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontSize: 13, color: 'var(--c70)' }}>
        {lang === 'bn'
          ? `এই ব্যবহারকারীর দ্বারা সম্পন্ন মোট ${localNumber(viewingUserDetails.trips?.length || 0, lang)} টি ট্রিপ:`
          : `Total ${viewingUserDetails.trips?.length || 0} trips logged by this commuter:`}
      </div>

      {(!viewingUserDetails.trips || viewingUserDetails.trips.length === 0) ? (
        <div style={{ padding: '30px 14px', textAlign: 'center', background: 'var(--ground)', borderRadius: 6, color: 'var(--c70)' }}>
          {lang === 'bn' ? 'এই ব্যবহারকারী এখনও কোনো ট্রিপ সম্পন্ন করেননি।' : 'No trips logged by this commuter yet.'}
        </div>
      ) : (
        <div style={{ overflowX: 'auto', background: 'var(--ground)', borderRadius: 6, border: '1px solid var(--line)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, fontFamily: 'var(--data)' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--line)', color: 'var(--c70)', textAlign: 'left' }}>
                <th style={{ padding: '8px 10px' }}>ID</th>
                <th style={{ padding: '8px 10px' }}>{lang === 'bn' ? 'যাত্রা শুরু (From)' : 'Origin'}</th>
                <th style={{ padding: '8px 10px' }}>{lang === 'bn' ? 'গন্তব্য (To)' : 'Destination'}</th>
                <th style={{ padding: '8px 10px' }}>{lang === 'bn' ? 'মোড' : 'Mode'}</th>
                <th style={{ padding: '8px 10px' }}>{lang === 'bn' ? 'দূরত্ব' : 'Distance'}</th>
                <th style={{ padding: '8px 10px' }}>{lang === 'bn' ? 'সময়' : 'Duration'}</th>
                <th style={{ padding: '8px 10px' }}>{lang === 'bn' ? 'তারিখ' : 'Date'}</th>
              </tr>
            </thead>
            <tbody>
              {viewingUserDetails.trips.map((t) => (
                <tr key={t.id} style={{ borderBottom: '1px solid var(--line)' }}>
                  <td style={{ padding: '8px 10px', color: 'var(--c70)' }}>#{t.id}</td>
                  <td style={{ padding: '8px 10px', color: 'var(--cream)', fontWeight: 600 }}>📍 {t.fromLocation}</td>
                  <td style={{ padding: '8px 10px', color: 'var(--cream)', fontWeight: 600 }}>🏁 {t.toLocation}</td>
                  <td style={{ padding: '8px 10px' }}>
                    <span style={{ padding: '2px 6px', borderRadius: 3, fontSize: 11, background: 'var(--ground2)', color: 'var(--cream)', textTransform: 'uppercase' }}>
                      {t.mode}
                    </span>
                  </td>
                  <td style={{ padding: '8px 10px', color: 'var(--metro)', fontWeight: 600 }}>
                    {t.distanceKm ? `${localNumber(t.distanceKm, lang)} km` : '—'}
                  </td>
                  <td style={{ padding: '8px 10px', color: 'var(--cream)' }}>
                    {t.durationMinutes ? `${localNumber(t.durationMinutes, lang)} min` : '—'}
                  </td>
                  <td style={{ padding: '8px 10px', color: 'var(--c70)', fontSize: 12 }}>
                    {formatDateTime(t.createdAt, lang)}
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
