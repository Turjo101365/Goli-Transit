/** The form that adds a trip by hand. */
export function TripForm({ handleCreateTrip, isSavingTrip, lang, setShowAddTrip, setTripForm, tripForm }) {
  return (
    <form className="profile-inline-form" onSubmit={handleCreateTrip}>
      <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--cream)' }}>
        {lang === 'bn' ? 'ডাটাবেজে নতুন ভ্রমণ রেকর্ড করুন' : 'Log a Journey to Database'}
      </div>
      <div className="profile-form-grid">
        <div className="profile-form-group">
          <label className="profile-form-label">{lang === 'bn' ? 'শুরুর স্থান (Origin)' : 'Origin'}</label>
          <input
            type="text"
            className="profile-form-input"
            placeholder={lang === 'bn' ? 'যেমন: উত্তরা উত্তর' : 'e.g. Uttara North'}
            value={tripForm.fromLocation}
            onChange={(e) => setTripForm({ ...tripForm, fromLocation: e.target.value })}
            required
          />
        </div>

        <div className="profile-form-group">
          <label className="profile-form-label">{lang === 'bn' ? 'গন্তব্য (Destination)' : 'Destination'}</label>
          <input
            type="text"
            className="profile-form-input"
            placeholder={lang === 'bn' ? 'যেমন: মতিঝিল' : 'e.g. Motijheel'}
            value={tripForm.toLocation}
            onChange={(e) => setTripForm({ ...tripForm, toLocation: e.target.value })}
            required
          />
        </div>

        <div className="profile-form-group">
          <label className="profile-form-label">{lang === 'bn' ? 'বাহন (Mode)' : 'Mode'}</label>
          <select
            className="profile-form-input"
            value={tripForm.mode}
            onChange={(e) => setTripForm({ ...tripForm, mode: e.target.value })}
          >
            <option value="metro">{lang === 'bn' ? 'মেট্রোরেল (Metro MRT-6)' : 'Metro MRT-6'}</option>
            <option value="bus">{lang === 'bn' ? 'বাস (City Bus)' : 'City Bus'}</option>
            <option value="rickshaw">{lang === 'bn' ? 'রিকশা (Rickshaw)' : 'Rickshaw'}</option>
            <option value="cng">{lang === 'bn' ? 'সিএনজি (CNG Auto)' : 'CNG Auto'}</option>
            <option value="bike">{lang === 'bn' ? 'বাইক (Ride Share)' : 'Bike'}</option>
            <option value="walk">{lang === 'bn' ? 'হাঁটা (Walk)' : 'Walk'}</option>
          </select>
        </div>

        <div className="profile-form-group">
          <label className="profile-form-label">{lang === 'bn' ? 'দূরত্ব (কিমি)' : 'Distance (km)'}</label>
          <input
            type="number"
            step="0.1"
            min="0"
            className="profile-form-input"
            placeholder="e.g. 12.5"
            value={tripForm.distanceKm}
            onChange={(e) => setTripForm({ ...tripForm, distanceKm: e.target.value })}
          />
        </div>

        <div className="profile-form-group">
          <label className="profile-form-label">{lang === 'bn' ? 'সময় (মিনিট)' : 'Duration (mins)'}</label>
          <input
            type="number"
            min="1"
            className="profile-form-input"
            placeholder="e.g. 30"
            value={tripForm.durationMinutes}
            onChange={(e) => setTripForm({ ...tripForm, durationMinutes: e.target.value })}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 6 }}>
        <button
          type="button"
          className="action-chip"
          onClick={() => setShowAddTrip(false)}
        >
          {lang === 'bn' ? 'বাতিল' : 'Cancel'}
        </button>
        <button
          type="submit"
          className="action-chip action-chip--highlight"
          disabled={isSavingTrip}
          style={{ fontWeight: 700 }}
        >
          {isSavingTrip ? (lang === 'bn' ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : (lang === 'bn' ? '✓ ট্রিপ যুক্ত করুন' : '✓ Save Trip')}
        </button>
      </div>
    </form>
  );
}
