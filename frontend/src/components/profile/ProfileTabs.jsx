import { localNumber } from '../../utils/format.js';

/** The row of tabs. */
export function ProfileTabs({ activeTab, favoriteStops, lang, savedRoutes, setActiveTab, trips }) {
  return (
    <div className="profile-tabs-nav" role="tablist">
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'routes'}
        className={`profile-tab-btn ${activeTab === 'routes' ? 'profile-tab-btn--active' : ''}`}
        onClick={() => setActiveTab('routes')}
      >
        <span>🛣️ {lang === 'bn' ? 'সংরক্ষিত রুট' : 'Saved Routes'}</span>
        <span className="profile-tab-badge">{localNumber(savedRoutes.length, lang)}</span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'stops'}
        className={`profile-tab-btn ${activeTab === 'stops' ? 'profile-tab-btn--active' : ''}`}
        onClick={() => setActiveTab('stops')}
      >
        <span>📍 {lang === 'bn' ? 'পছন্দের স্টেশন' : 'Favorite Stops'}</span>
        <span className="profile-tab-badge">{localNumber(favoriteStops.length, lang)}</span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'trips'}
        className={`profile-tab-btn ${activeTab === 'trips' ? 'profile-tab-btn--active' : ''}`}
        onClick={() => setActiveTab('trips')}
      >
        <span>🕒 {lang === 'bn' ? 'ভ্রমণ ইতিহাস' : 'Trip History'}</span>
        <span className="profile-tab-badge">{localNumber(trips.length, lang)}</span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'settings'}
        className={`profile-tab-btn ${activeTab === 'settings' ? 'profile-tab-btn--active' : ''}`}
        onClick={() => setActiveTab('settings')}
      >
        <span>⚙️ {lang === 'bn' ? 'সেটিংস ও নিরাপত্তা' : 'Settings & Security'}</span>
      </button>
    </div>
  );
}
