import { ModeIcon } from '../ModeIcon.jsx';
import { TripForm } from './TripForm.jsx';
import { formatTimeAgo, localNumber } from '../../utils/format.js';

/** The tab with the trip history. */
export function TripHistoryTab({
  handleClearAllTrips,
  handleCreateTrip,
  handleDeleteTrip,
  handleUseRoute,
  isSavingTrip,
  lang,
  navigate,
  setShowAddTrip,
  setTripForm,
  showAddTrip,
  tripForm,
  trips,
}) {
  return (
    <div className="profile-card">
      <div className="profile-card-header">
        <h2 className="profile-card-title">
          🕒 {lang === 'bn' ? 'আপনার ভ্রমণ ইতিহাস' : 'Your Journey History (Database Records)'}
        </h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {trips.length > 0 && (
            <button
              type="button"
              className="action-chip action-chip--logout"
              onClick={handleClearAllTrips}
              title={lang === 'bn' ? 'ডাটাবেজ থেকে সমস্ত ভ্রমণ ইতিহাস মুছুন' : 'Clear all journey history from database'}
            >
              🗑️ {lang === 'bn' ? 'সব মুছুন' : 'Clear All'}
            </button>
          )}
          <button
            type="button"
            className="action-chip"
            onClick={() => setShowAddTrip((prev) => !prev)}
          >
            {showAddTrip ? (lang === 'bn' ? '✕ ফর্ম বন্ধ' : '✕ Close') : (lang === 'bn' ? '+ ভ্রমণ লগ করুন' : '+ Log Trip')}
          </button>
          <button
            type="button"
            className="action-chip action-chip--highlight"
            onClick={() => navigate('/map')}
            style={{ fontWeight: 700 }}
          >
            🗺️ {lang === 'bn' ? 'নতুন ট্রিপ খুঁজুন' : 'Plan New Trip'}
          </button>
        </div>
      </div>

      {/* Manual Trip Logging Form */}
      {showAddTrip && (
        <TripForm
          handleCreateTrip={handleCreateTrip}
          isSavingTrip={isSavingTrip}
          lang={lang}
          setShowAddTrip={setShowAddTrip}
          setTripForm={setTripForm}
          tripForm={tripForm}
        />
      )}

      {trips.length === 0 ? (
        <div className="profile-empty-box">
          <div className="profile-empty-icon">🧭</div>
          <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--cream)' }}>
            {lang === 'bn' ? 'ডাটাবেজে কোনো ভ্রমণের তথ্য পাওয়া যায়নি' : 'No journey history found in database'}
          </p>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--c70)', maxWidth: 420 }}>
            {lang === 'bn'
              ? 'ম্যাপে রুট সার্চ করুন বা লাইভ জার্নি শুরু করলে আপনার সম্পন্ন করা ট্রিপগুলো স্বয়ংক্রিয়ভাবে এখানে জমা হবে।'
              : 'Search routes on the map or launch a live journey to record your transit history automatically.'}
          </p>
        </div>
      ) : (
        <div>
          {trips.map((trip) => (
            <div key={trip.id} className="profile-trip-item">
              <div className="profile-trip-left">
                <div className="profile-trip-mode-icon">
                  <ModeIcon mode={trip.mode || 'bus'} size={20} />
                </div>

                <div>
                  <h3 className="profile-trip-title">
                    <span>{trip.fromLocation}</span>
                    <span style={{ color: 'var(--c45)', margin: '0 6px' }}>→</span>
                    <span>{trip.toLocation}</span>
                  </h3>
                  <div className="profile-trip-meta">
                    {trip.distanceKm ? (
                      <span className="profile-trip-pill">
                        📏 {localNumber(trip.distanceKm, lang)} {lang === 'bn' ? 'কিমি' : 'km'}
                      </span>
                    ) : null}
                    {trip.durationMinutes ? (
                      <span className="profile-trip-pill">
                        ⏱️ {localNumber(trip.durationMinutes, lang)} {lang === 'bn' ? 'মিনিট' : 'mins'}
                      </span>
                    ) : null}
                    <span className="profile-tag profile-tag--verified">
                      ✓ {lang === 'bn' ? 'সম্পন্ন' : 'Completed'}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ fontSize: 12.5, color: 'var(--c70)', fontFamily: 'var(--data)' }}>
                  🕒 {formatTimeAgo(trip.completedAt || trip.createdAt, lang)}
                </div>
                <button
                  type="button"
                  className="action-chip action-chip--highlight"
                  style={{ padding: '5px 12px', fontSize: 12, fontWeight: 700 }}
                  onClick={() => handleUseRoute(trip)}
                  title={lang === 'bn' ? 'পুনরায় ম্যাপে এই রুট চালু করুন' : 'Plan this route again on the map'}
                >
                  🚀 {lang === 'bn' ? 'ম্যাপে চালান' : 'Plan on Map'}
                </button>
                <button
                  type="button"
                  className="action-chip action-chip--logout"
                  style={{ padding: '5px 10px' }}
                  onClick={() => handleDeleteTrip(trip.id)}
                  title="Delete Trip Log"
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
