import { AddRouteForm } from './AddRouteForm.jsx';
import { ModeIcon } from '../ModeIcon.jsx';
import { localNumber } from '../../utils/format.js';

/** The tab with the saved routes of the user. */
export function SavedRoutesTab({
  handleCreateRoute,
  handleDeleteRoute,
  handleUseRoute,
  isSavingRoute,
  lang,
  routeForm,
  savedRoutes,
  setRouteForm,
  setShowAddRoute,
  showAddRoute,
}) {
  return (
    <div className="profile-card">
      <div className="profile-card-header">
        <h2 className="profile-card-title">
          🛣️ {lang === 'bn' ? 'আপনার সংরক্ষিত যাতায়াত রুট' : 'Your Saved Commuter Routes'}
        </h2>
        <button
          type="button"
          className="action-chip action-chip--highlight"
          onClick={() => setShowAddRoute((prev) => !prev)}
        >
          {showAddRoute ? (lang === 'bn' ? '✕ ফর্ম বন্ধ করুন' : '✕ Close Form') : (lang === 'bn' ? '+ নতুন রুট যোগ করুন' : '+ Save New Route')}
        </button>
      </div>

      {/* Add Route Form */}
      {showAddRoute && (
        <AddRouteForm
          handleCreateRoute={handleCreateRoute}
          isSavingRoute={isSavingRoute}
          lang={lang}
          routeForm={routeForm}
          setRouteForm={setRouteForm}
          setShowAddRoute={setShowAddRoute}
        />
      )}

      {/* Saved Routes List */}
      {savedRoutes.length === 0 ? (
        <div className="profile-empty-box">
          <div className="profile-empty-icon">🛣️</div>
          <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--cream)' }}>
            {lang === 'bn' ? 'এখনও কোনো রুট সংরক্ষণ করা হয়নি' : 'No saved routes yet in database'}
          </p>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--c70)', maxWidth: 420 }}>
            {lang === 'bn'
              ? 'নিয়মিত যাতায়াতের রুটগুলো এখানে সেভ করে রাখুন এবং পরবর্তীতে ১-ক্লিকেই ম্যাপে নেভিগেশন চালু করুন।'
              : 'Bookmark your frequent daily routes here and launch navigation on the map with a single tap.'}
          </p>
        </div>
      ) : (
        <div>
          {savedRoutes.map((route) => (
            <div key={route.id} className="profile-route-card">
              <div className="profile-route-left">
                <div className="profile-route-mode-icon">
                  <ModeIcon mode={route.mode || 'metro'} size={22} />
                </div>

                <div className="profile-route-details">
                  <h3 className="profile-route-name">{route.name}</h3>
                  <div className="profile-route-path">
                    <span className="profile-route-path-dot profile-route-path-dot--from" />
                    <span>{route.fromLocation}</span>
                    <span style={{ color: 'var(--c45)' }}>──→</span>
                    <span className="profile-route-path-dot profile-route-path-dot--to" />
                    <span>{route.toLocation}</span>
                    {route.durationMinutes ? (
                      <span className="profile-trip-pill" style={{ marginLeft: 6 }}>
                        ~{localNumber(route.durationMinutes, lang)} {lang === 'bn' ? 'মিনিট' : 'mins'}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="profile-route-actions">
                <button
                  type="button"
                  className="action-chip action-chip--highlight"
                  onClick={() => handleUseRoute(route)}
                  title="Launch this route on the map"
                  style={{ fontWeight: 700 }}
                >
                  🚀 {lang === 'bn' ? 'ম্যাপে চালান' : 'Use in Map'}
                </button>
                <button
                  type="button"
                  className="action-chip action-chip--logout"
                  onClick={() => handleDeleteRoute(route.id)}
                  title="Delete Route"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
