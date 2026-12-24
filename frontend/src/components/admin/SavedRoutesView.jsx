import { formatDateTime, localNumber } from '../../utils/format.js';

/** The view of all saved routes. */
export function SavedRoutesView({
  handleDeleteSavedRoute,
  handleViewUserDetails,
  lang,
  savedRouteModeFilter,
  savedRoutes,
  savedRouteSearch,
  setSavedRouteModeFilter,
  setSavedRouteSearch,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="profile-card" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 220 }}>
          <input
            type="text"
            className="profile-form-input"
            placeholder={lang === 'bn' ? '🔍 রুট নাম, যাত্রী, শুরু বা গন্তব্য দিয়ে খুঁজুন...' : '🔍 Search route, commuter, origin, destination...'}
            value={savedRouteSearch}
            onChange={(e) => setSavedRouteSearch(e.target.value)}
          />
        </div>

        <select
          className="profile-form-input"
          style={{ width: 'auto', minWidth: 150 }}
          value={savedRouteModeFilter}
          onChange={(e) => setSavedRouteModeFilter(e.target.value)}
        >
          <option value="">{lang === 'bn' ? 'সকল মোড' : 'All Modes'}</option>
          <option value="metro">Metro</option>
          <option value="bus">Bus</option>
          <option value="cng">CNG</option>
          <option value="rickshaw">Rickshaw</option>
          <option value="walk">Walk</option>
        </select>
      </div>

      <div className="profile-card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5, fontFamily: 'var(--data)' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--line)', color: 'var(--c70)', textAlign: 'left' }}>
              <th style={{ padding: '10px 12px' }}>ID</th>
              <th style={{ padding: '10px 12px' }}>{lang === 'bn' ? 'রুটের নাম' : 'Route Name'}</th>
              <th style={{ padding: '10px 12px' }}>{lang === 'bn' ? 'সংরক্ষণকারী যাত্রী' : 'Saved By (Commuter)'}</th>
              <th style={{ padding: '10px 12px' }}>{lang === 'bn' ? 'শুরু (Origin)' : 'Origin'}</th>
              <th style={{ padding: '10px 12px' }}>{lang === 'bn' ? 'গন্তব্য (Destination)' : 'Destination'}</th>
              <th style={{ padding: '10px 12px' }}>{lang === 'bn' ? 'মোড' : 'Mode'}</th>
              <th style={{ padding: '10px 12px' }}>{lang === 'bn' ? 'সময়' : 'Duration'}</th>
              <th style={{ padding: '10px 12px' }}>{lang === 'bn' ? 'সংরক্ষণ তারিখ' : 'Saved On'}</th>
              <th style={{ padding: '10px 12px', textAlign: 'right' }}>{lang === 'bn' ? 'অ্যাকশন' : 'Action'}</th>
            </tr>
          </thead>
          <tbody>
            {savedRoutes.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ padding: '24px 12px', textAlign: 'center', color: 'var(--c70)' }}>
                  {lang === 'bn' ? 'কোনো সংরক্ষিত রুট পাওয়া যায়নি।' : 'No saved commuter routes found.'}
                </td>
              </tr>
            ) : (
              savedRoutes.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--line)' }}>
                  <td style={{ padding: '10px 12px', color: 'var(--c70)' }}>#{r.id}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--cream)' }}>
                    🧭 {r.name}
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--cream)' }}>
                          {r.userName || `User #${r.userId}`}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--c70)' }}>{r.userEmail}</div>
                      </div>
                      {r.userId && (
                        <button
                          type="button"
                          className="action-chip"
                          onClick={() => handleViewUserDetails(r.userId)}
                          title={lang === 'bn' ? 'এই যাত্রীর সম্পূর্ণ প্রোফাইল ও অ্যাক্টিভিটি দেখুন' : 'View this commuter profile & activity'}
                          style={{ padding: '2px 6px', fontSize: 11, marginLeft: 4 }}
                        >
                          👁️
                        </button>
                      )}
                    </div>
                  </td>
                  <td style={{ padding: '10px 12px', color: 'var(--cream)' }}>
                    📍 {r.fromLocation}
                  </td>
                  <td style={{ padding: '10px 12px', color: 'var(--cream)' }}>
                    🏁 {r.toLocation}
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ padding: '2px 6px', borderRadius: 3, fontSize: 11, background: 'var(--ground2)', color: 'var(--cream)', textTransform: 'uppercase' }}>
                      {r.mode}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', color: 'var(--metro)', fontWeight: 600 }}>
                    {r.durationMinutes ? `${localNumber(r.durationMinutes, lang)} ${lang === 'bn' ? 'মি.' : 'min'}` : '—'}
                  </td>
                  <td style={{ padding: '10px 12px', color: 'var(--c70)', fontSize: 12 }}>
                    {formatDateTime(r.createdAt, lang)}
                  </td>
                  <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button
                        type="button"
                        className="action-chip action-chip--logout"
                        onClick={() => handleDeleteSavedRoute(r.id, r.name)}
                        title={lang === 'bn' ? 'সংরক্ষিত রুট মুছুন' : 'Delete Saved Route'}
                        style={{ padding: '3px 8px', fontSize: 12 }}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
