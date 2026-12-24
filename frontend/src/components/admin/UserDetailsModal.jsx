import { Loader } from '../UI/Loader.jsx';
import { UserActivityTimeline } from './UserActivityTimeline.jsx';
import { UserOverview } from './UserOverview.jsx';
import { UserSavedRoutes } from './UserSavedRoutes.jsx';
import { UserTrips } from './UserTrips.jsx';
import { localNumber } from '../../utils/format.js';

/** The dialog with everything about one user. */
export function UserDetailsModal({
  handleDeleteSavedRoute,
  lang,
  loadingUserDetails,
  setEditingUser,
  setEditUserForm,
  setUserModalTab,
  setViewingUserDetails,
  userModalTab,
  viewingUserDetails,
}) {
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.82)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10000,
      padding: 16
    }}>
      <div className="profile-card" style={{ maxWidth: 840, width: '100%', maxHeight: '92vh', overflowY: 'auto', border: '1px solid var(--metro)', padding: 22 }}>
        {loadingUserDetails && !viewingUserDetails ? (
          <div style={{ padding: '50px 0', textAlign: 'center' }}>
            <Loader />
            <p style={{ marginTop: 14, color: 'var(--c70)', fontFamily: 'var(--data)' }}>
              {lang === 'bn' ? 'ব্যবহারকারীর বিস্তারিত তথ্য ও অ্যাক্টিভিটি লোড হচ্ছে...' : 'Loading commuter profile & activity timeline...'}
            </p>
          </div>
        ) : viewingUserDetails && (
          <div>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, borderBottom: '1px solid var(--line)', paddingBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'var(--ground2)',
                  border: '2px solid var(--metro)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 20
                }}>
                  {viewingUserDetails.user.role === 'admin' ? '🛡️' : (viewingUserDetails.user.role === 'guest' ? '🎟️' : '👤')}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h3 style={{ margin: 0, fontSize: 19, color: 'var(--cream)' }}>
                      {viewingUserDetails.user.name}
                    </h3>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: 3,
                      fontSize: 11,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      background: viewingUserDetails.user.role === 'admin' ? 'rgba(39, 185, 122, 0.2)' : 'var(--ground2)',
                      color: viewingUserDetails.user.role === 'admin' ? 'var(--metro)' : 'var(--cream)'
                    }}>
                      {viewingUserDetails.user.role}
                    </span>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: 3,
                      fontSize: 11,
                      fontWeight: 600,
                      background: viewingUserDetails.user.status === 'active' ? 'rgba(39, 185, 122, 0.15)' : 'rgba(224, 90, 58, 0.15)',
                      color: viewingUserDetails.user.status === 'active' ? 'var(--metro)' : 'var(--stamp)'
                    }}>
                      {viewingUserDetails.user.status}
                    </span>
                  </div>
                  <code style={{ fontSize: 12.5, color: 'var(--metro)' }}>{viewingUserDetails.user.email}</code>
                </div>
              </div>
              <button
                type="button"
                className="action-chip"
                onClick={() => setViewingUserDetails(null)}
                style={{ padding: '6px 12px', fontSize: 13 }}
              >
                ✕ {lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>

            {/* Modal Tabs */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, borderBottom: '1px solid var(--line)', paddingBottom: 8, overflowX: 'auto' }}>
              <button
                type="button"
                className={`action-chip ${userModalTab === 'overview' ? 'action-chip--highlight' : ''}`}
                onClick={() => setUserModalTab('overview')}
                style={{ fontWeight: 600 }}
              >
                📊 {lang === 'bn' ? 'প্রোফাইল বিবরণী' : 'Overview & Stats'}
              </button>
              <button
                type="button"
                className={`action-chip ${userModalTab === 'routes' ? 'action-chip--highlight' : ''}`}
                onClick={() => setUserModalTab('routes')}
                style={{ fontWeight: 600 }}
              >
                🧭 {lang === 'bn' ? 'সংরক্ষিত রুটসমূহ' : 'Saved Routes'} ({localNumber(viewingUserDetails.savedRoutes?.length || 0, lang)})
              </button>
              <button
                type="button"
                className={`action-chip ${userModalTab === 'trips' ? 'action-chip--highlight' : ''}`}
                onClick={() => setUserModalTab('trips')}
                style={{ fontWeight: 600 }}
              >
                🚗 {lang === 'bn' ? 'সম্পন্ন করা ট্রিপ' : 'Completed Trips'} ({localNumber(viewingUserDetails.trips?.length || 0, lang)})
              </button>
              <button
                type="button"
                className={`action-chip ${userModalTab === 'timeline' ? 'action-chip--highlight' : ''}`}
                onClick={() => setUserModalTab('timeline')}
                style={{ fontWeight: 600 }}
              >
                ⚡ {lang === 'bn' ? 'অ্যাক্টিভিটি টাইমলাইন' : 'Activity Timeline'} ({localNumber(viewingUserDetails.activities?.length || 0, lang)})
              </button>
            </div>

            {/* TAB 1: USER OVERVIEW & METRICS */}
            {userModalTab === 'overview' && (
              <UserOverview
                lang={lang}
                setEditingUser={setEditingUser}
                setEditUserForm={setEditUserForm}
                viewingUserDetails={viewingUserDetails}
              />
            )}

            {/* TAB 2: USER'S SAVED ROUTES */}
            {userModalTab === 'routes' && (
              <UserSavedRoutes
                handleDeleteSavedRoute={handleDeleteSavedRoute}
                lang={lang}
                viewingUserDetails={viewingUserDetails}
              />
            )}

            {/* TAB 3: USER'S COMPLETED TRIPS */}
            {userModalTab === 'trips' && (
              <UserTrips lang={lang} viewingUserDetails={viewingUserDetails} />
            )}

            {/* TAB 4: USER ACTIVITY TIMELINE */}
            {userModalTab === 'timeline' && (
              <UserActivityTimeline lang={lang} viewingUserDetails={viewingUserDetails} />
            )}

            {/* Footer Close Button */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18, borderTop: '1px solid var(--line)', paddingTop: 14 }}>
              <button
                type="button"
                className="action-chip action-chip--highlight"
                onClick={() => setViewingUserDetails(null)}
                style={{ fontWeight: 700, padding: '8px 18px' }}
              >
                {lang === 'bn' ? 'সম্পন্ন (বন্ধ করুন)' : 'Done (Close)'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
