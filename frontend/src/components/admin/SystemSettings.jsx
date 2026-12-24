/** The system settings editor. */
export function SystemSettings({ handleSaveSettings, lang, setSettingsForm, settingsForm }) {
  return (
    <div className="profile-card">
      <h3 style={{ margin: '0 0 16px', fontSize: 17, color: 'var(--cream)', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span>⚙️</span>
        <span>{lang === 'bn' ? 'সিস্টেম ও ফেয়ার কনফিগারেশন' : 'Fare Rules & System Config'}</span>
      </h3>

      <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--metro)', borderBottom: '1px solid var(--line)', paddingBottom: 4 }}>
           🚌 {lang === 'bn' ? 'বিআরটিএ বাস ও লোকাল ভাড়া' : 'BRTA Bus & Local Fare Rules'}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'বাস বেস ভাড়া (৳)' : 'Bus Base Fare (৳)'}</label>
            <input
              type="number"
              className="profile-form-input"
              value={settingsForm.brtaBusBase}
              onChange={(e) => setSettingsForm({ ...settingsForm, brtaBusBase: e.target.value })}
            />
          </div>
          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'বাস প্রতি কিমি (৳)' : 'Bus Per Km (৳)'}</label>
            <input
              type="number"
              step="0.1"
              className="profile-form-input"
              value={settingsForm.brtaBusPerKm}
              onChange={(e) => setSettingsForm({ ...settingsForm, brtaBusPerKm: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'সিএনজি বেস ভাড়া (৳)' : 'CNG Base Fare (৳)'}</label>
            <input
              type="number"
              className="profile-form-input"
              value={settingsForm.cngBase}
              onChange={(e) => setSettingsForm({ ...settingsForm, cngBase: e.target.value })}
            />
          </div>
          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'সিএনজি প্রতি কিমি (৳)' : 'CNG Per Km (৳)'}</label>
            <input
              type="number"
              step="0.5"
              className="profile-form-input"
              value={settingsForm.cngPerKm}
              onChange={(e) => setSettingsForm({ ...settingsForm, cngPerKm: e.target.value })}
            />
          </div>
        </div>

        <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--metro)', borderBottom: '1px solid var(--line)', paddingBottom: 4, marginTop: 4 }}>
           🚲 {lang === 'bn' ? 'রিকশা ভাড়া' : 'Rickshaw Fare Rules'}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'রিকশা বেস ভাড়া (৳)' : 'Rickshaw Base Fare (৳)'}</label>
            <input
              type="number"
              className="profile-form-input"
              value={settingsForm.rickshawBase}
              onChange={(e) => setSettingsForm({ ...settingsForm, rickshawBase: e.target.value })}
            />
          </div>
          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'রিকশা প্রতি কিমি (৳)' : 'Rickshaw Per Km (৳)'}</label>
            <input
              type="number"
              step="0.5"
              className="profile-form-input"
              value={settingsForm.rickshawPerKm}
              onChange={(e) => setSettingsForm({ ...settingsForm, rickshawPerKm: e.target.value })}
            />
          </div>
        </div>

        <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--metro)', borderBottom: '1px solid var(--line)', paddingBottom: 4, marginTop: 4 }}>
           🚇 {lang === 'bn' ? 'মেট্রোরেল ভাড়া' : 'Metro Rail Fare Rules'}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'মেট্রো বেস ভাড়া (৳)' : 'Metro Base Fare (৳)'}</label>
            <input
              type="number"
              className="profile-form-input"
              value={settingsForm.metroBase}
              onChange={(e) => setSettingsForm({ ...settingsForm, metroBase: e.target.value })}
            />
          </div>
          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'মেট্রো প্রতি কিমি (৳)' : 'Metro Per Km (৳)'}</label>
            <input
              type="number"
              step="0.5"
              className="profile-form-input"
              value={settingsForm.metroPerKm}
              onChange={(e) => setSettingsForm({ ...settingsForm, metroPerKm: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
          <button type="submit" className="action-chip action-chip--highlight" style={{ fontWeight: 700 }}>
            {lang === 'bn' ? '✓ সেটিংস সংরক্ষণ করুন' : '✓ Save System Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
