/** The form that saves a route. */
export function AddRouteForm({ handleCreateRoute, isSavingRoute, lang, routeForm, setRouteForm, setShowAddRoute }) {
  return (
    <form className="profile-inline-form" onSubmit={handleCreateRoute}>
      <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--cream)' }}>
        {lang === 'bn' ? 'নতুন যাতায়াত রুট সংরক্ষণ করুন' : 'Save a New Commuter Route'}
      </div>
      <div className="profile-form-grid">
        <div className="profile-form-group">
          <label className="profile-form-label">{lang === 'bn' ? 'রুটের নাম' : 'Route Name'}</label>
          <input
            type="text"
            className="profile-form-input"
            placeholder={lang === 'bn' ? 'যেমন: বাসা থেকে অফিস' : 'e.g. Home to Office'}
            value={routeForm.name}
            onChange={(e) => setRouteForm({ ...routeForm, name: e.target.value })}
            required
          />
        </div>

        <div className="profile-form-group">
          <label className="profile-form-label">{lang === 'bn' ? 'শুরুর স্থান (From)' : 'Origin (From)'}</label>
          <input
            type="text"
            className="profile-form-input"
            placeholder={lang === 'bn' ? 'যেমন: মিরপুর ১০' : 'e.g. Mirpur 10'}
            value={routeForm.fromLocation}
            onChange={(e) => setRouteForm({ ...routeForm, fromLocation: e.target.value })}
            required
          />
        </div>

        <div className="profile-form-group">
          <label className="profile-form-label">{lang === 'bn' ? 'গন্তব্য (To)' : 'Destination (To)'}</label>
          <input
            type="text"
            className="profile-form-input"
            placeholder={lang === 'bn' ? 'যেমন: মতিঝিল' : 'e.g. Motijheel'}
            value={routeForm.toLocation}
            onChange={(e) => setRouteForm({ ...routeForm, toLocation: e.target.value })}
            required
          />
        </div>

        <div className="profile-form-group">
          <label className="profile-form-label">{lang === 'bn' ? 'বাহন (Mode)' : 'Transport Mode'}</label>
          <select
            className="profile-form-input"
            value={routeForm.mode}
            onChange={(e) => setRouteForm({ ...routeForm, mode: e.target.value })}
          >
            <option value="metro">{lang === 'bn' ? 'মেট্রোরেল (Metro MRT-6)' : 'Metro MRT-6'}</option>
            <option value="bus">{lang === 'bn' ? 'বাস (City Bus)' : 'City Bus'}</option>
            <option value="rickshaw">{lang === 'bn' ? 'রিকশা (Rickshaw)' : 'Rickshaw'}</option>
            <option value="bike">{lang === 'bn' ? 'বাইক (Ride Share)' : 'Bike'}</option>
            <option value="cng">{lang === 'bn' ? 'সিএনজি (CNG Auto)' : 'CNG Auto'}</option>
            <option value="walk">{lang === 'bn' ? 'হাঁটা (Walk)' : 'Walk'}</option>
          </select>
        </div>

        <div className="profile-form-group">
          <label className="profile-form-label">{lang === 'bn' ? 'সময়কাল (মিনিট)' : 'Duration (mins)'}</label>
          <input
            type="number"
            min="1"
            className="profile-form-input"
            placeholder={lang === 'bn' ? 'যেমন: ২৫' : 'e.g. 25'}
            value={routeForm.durationMinutes}
            onChange={(e) => setRouteForm({ ...routeForm, durationMinutes: e.target.value })}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 6 }}>
        <button
          type="button"
          className="action-chip"
          onClick={() => setShowAddRoute(false)}
        >
          {lang === 'bn' ? 'বাতিল' : 'Cancel'}
        </button>
        <button
          type="submit"
          className="action-chip action-chip--highlight"
          disabled={isSavingRoute}
          style={{ fontWeight: 700 }}
        >
          {isSavingRoute ? (lang === 'bn' ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : (lang === 'bn' ? '✓ রুট সেভ করুন' : '✓ Save Route')}
        </button>
      </div>
    </form>
  );
}
