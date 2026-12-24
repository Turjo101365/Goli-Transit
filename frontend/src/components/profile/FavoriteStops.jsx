import { MRT6_STATIONS } from '../../data/mrt6Stations.js';

/** The tab with the saved stops. */
export function FavoriteStops({
  favoriteStops,
  handleCreateStop,
  handleDeleteStop,
  handleQuickAddStation,
  handleUseStopAsDestination,
  handleUseStopAsOrigin,
  isAddingStop,
  lang,
  setShowAddStop,
  setStopForm,
  showAddStop,
  stopForm,
}) {
  return (
    <div className="profile-card">
      <div className="profile-card-header">
        <h2 className="profile-card-title">
          📍 {lang === 'bn' ? 'আপনার পছন্দের স্টেশন ও স্টপসমূহ' : 'Your Favorite Transit Stops'}
        </h2>
        <button
          type="button"
          className="action-chip action-chip--highlight"
          onClick={() => setShowAddStop((prev) => !prev)}
        >
          {showAddStop ? (lang === 'bn' ? '✕ ফর্ম বন্ধ করুন' : '✕ Close Form') : (lang === 'bn' ? '+ নতুন স্টপ পিন করুন' : '+ Pin New Stop')}
        </button>
      </div>

      {/* Add Stop Form */}
      {showAddStop && (
        <form className="profile-inline-form" onSubmit={handleCreateStop}>
          <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--cream)' }}>
            {lang === 'bn' ? 'পছন্দের স্টেশন বা স্টপ যুক্ত করুন' : 'Add a Favorite Station or Bus Stop'}
          </div>
          <div className="profile-form-grid">
            <div className="profile-form-group">
              <label className="profile-form-label">{lang === 'bn' ? 'স্টেশনের নাম' : 'Stop / Station Name'}</label>
              <input
                type="text"
                className="profile-form-input"
                placeholder={lang === 'bn' ? 'যেমন: মিরপুর ১০ মেট্রোরেল স্টেশন' : 'e.g. Mirpur 10 Metro'}
                value={stopForm.name}
                onChange={(e) => setStopForm({ ...stopForm, name: e.target.value })}
                required
              />
            </div>
            <div className="profile-form-group">
              <label className="profile-form-label">{lang === 'bn' ? 'নোড / স্টেশন কোড (ঐচ্ছিক)' : 'Node / Station Code (Optional)'}</label>
              <input
                type="text"
                className="profile-form-input"
                placeholder={lang === 'bn' ? 'যেমন: mrt_mirpur_10' : 'e.g. mrt_mirpur_10'}
                value={stopForm.nodeId}
                onChange={(e) => setStopForm({ ...stopForm, nodeId: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
            <button
              type="button"
              className="action-chip"
              onClick={() => setShowAddStop(false)}
            >
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="action-chip action-chip--highlight"
              disabled={isAddingStop}
              style={{ fontWeight: 700 }}
            >
              {isAddingStop ? (lang === 'bn' ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : (lang === 'bn' ? '✓ পিন করুন' : '✓ Pin Stop')}
            </button>
          </div>
        </form>
      )}

      {/* Quick Pick Stations (All 16 Real MRT-6 Stations) */}
      <div className="profile-quick-stations-wrap">
        <div className="profile-quick-stations-title">
          <span>⚡</span>
          <span>{lang === 'bn' ? '১-ক্লিকে মেট্রো স্টেশন পিন করুন:' : '1-Click Pin Metro Stations:'}</span>
        </div>
        <div className="profile-quick-stations-chips">
          {MRT6_STATIONS.map((st) => (
            <button
              key={st.id}
              type="button"
              className="profile-quick-station-btn"
              onClick={() => handleQuickAddStation(st)}
            >
              + {lang === 'bn' ? st.nameBn : st.nameEn}
            </button>
          ))}
        </div>
      </div>

      {/* Favorite Stops List */}
      {favoriteStops.length === 0 ? (
        <div className="profile-empty-box" style={{ marginTop: 18 }}>
          <div className="profile-empty-icon">📍</div>
          <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--cream)' }}>
            {lang === 'bn' ? 'এখনও কোনো স্টেশন পিন করা হয়নি' : 'No favorite stops pinned yet'}
          </p>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--c70)', maxWidth: 420 }}>
            {lang === 'bn'
              ? 'উপরের তালিকা থেকে যেকোনো মেট্রো স্টেশন পিন করুন অথবা আপনার পছন্দের স্টপ যুক্ত করুন।'
              : 'Pin your most used MRT-6 stations above or add custom stops.'}
          </p>
        </div>
      ) : (
        <div style={{ marginTop: 18 }}>
          {favoriteStops.map((stop) => (
            <div key={stop.id} className="profile-stop-card">
              <div className="profile-stop-left">
                <div className="profile-stop-badge">🚇</div>
                <div>
                  <h3 className="profile-stop-name">{stop.name}</h3>
                  {stop.nodeId ? (
                    <p className="profile-stop-id">Node: #{stop.nodeId}</p>
                  ) : null}
                </div>
              </div>

              <div className="profile-route-actions">
                <button
                  type="button"
                  className="action-chip action-chip--highlight"
                  onClick={() => handleUseStopAsDestination(stop)}
                  title="Set this stop as destination on the map"
                  style={{ fontWeight: 700 }}
                >
                  🧭 {lang === 'bn' ? 'গন্তব্য সেট' : 'Set Destination'}
                </button>
                <button
                  type="button"
                  className="action-chip"
                  onClick={() => handleUseStopAsOrigin(stop)}
                  title="Set this stop as origin on the map"
                >
                  🛫 {lang === 'bn' ? 'উৎস সেট' : 'Set Origin'}
                </button>
                <button
                  type="button"
                  className="action-chip action-chip--logout"
                  onClick={() => handleDeleteStop(stop.id)}
                  title="Remove Stop"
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
