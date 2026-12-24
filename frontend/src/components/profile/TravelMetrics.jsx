import { localNumber } from '../../utils/format.js';

/** The row of travel numbers. */
export function TravelMetrics({ favoriteStops, lang, savedRoutes, stats, trips }) {
  return (
    <div className="profile-stats-grid">
      <div className="profile-stat-box profile-stat-box--metro">
        <div className="profile-stat-header">
          <span className="profile-stat-label">{lang === 'bn' ? 'মোট ট্রিপ' : 'Total Trips'}</span>
          <div className="profile-stat-icon-wrap" style={{ color: 'var(--metro)' }}>🚇</div>
        </div>
        <div className="profile-stat-num">{localNumber(stats.totalTrips || trips.length || 0, lang)}</div>
        <span className="profile-stat-subtext">{lang === 'bn' ? 'সম্পন্ন জার্নি' : 'Completed Journeys'}</span>
      </div>

      <div className="profile-stat-box profile-stat-box--distance">
        <div className="profile-stat-header">
          <span className="profile-stat-label">{lang === 'bn' ? 'মোট দূরত্ব' : 'Distance'}</span>
          <div className="profile-stat-icon-wrap" style={{ color: 'var(--mode-rickshaw)' }}>📏</div>
        </div>
        <div className="profile-stat-num">
          {localNumber(stats.totalDistance || 0, lang)} <span style={{ fontSize: 13, color: 'var(--c70)' }}>{lang === 'bn' ? 'কিমি' : 'km'}</span>
        </div>
        <span className="profile-stat-subtext">{lang === 'bn' ? 'অতিক্রম করা পথ' : 'Distance in Transit'}</span>
      </div>

      <div className="profile-stat-box profile-stat-box--time">
        <div className="profile-stat-header">
          <span className="profile-stat-label">{lang === 'bn' ? 'যাতায়াত সময়' : 'Transit Time'}</span>
          <div className="profile-stat-icon-wrap" style={{ color: 'var(--stamp)' }}>⏱️</div>
        </div>
        <div className="profile-stat-num">
          {localNumber(stats.totalMinutes || 0, lang)} <span style={{ fontSize: 13, color: 'var(--c70)' }}>{lang === 'bn' ? 'মিনিট' : 'mins'}</span>
        </div>
        <span className="profile-stat-subtext">{lang === 'bn' ? 'রাস্তায় অতিবাহিত' : 'Time Saved & Traveled'}</span>
      </div>

      <div className="profile-stat-box profile-stat-box--saved">
        <div className="profile-stat-header">
          <span className="profile-stat-label">{lang === 'bn' ? 'সংরক্ষিত আইটেম' : 'Saved Items'}</span>
          <div className="profile-stat-icon-wrap" style={{ color: 'var(--mode-bike)' }}>🔖</div>
        </div>
        <div className="profile-stat-num">
          {localNumber(savedRoutes.length + favoriteStops.length, lang)}
        </div>
        <span className="profile-stat-subtext">{lang === 'bn' ? 'রুট ও পিন করা স্টপ' : 'Routes & Pinned Stops'}</span>
      </div>
    </div>
  );
}
