/** The theme and language preferences. */
export function AppPreferences({ lang, setLang, setTheme, theme }) {
  return (
    <div className="profile-settings-block">
      <h3 className="profile-settings-title">
        🎨 {lang === 'bn' ? 'অ্যাপ পছন্দসমূহ' : 'App Preferences'}
      </h3>

      <div>
        <label className="profile-form-label" style={{ marginBottom: 8, display: 'block' }}>
          {lang === 'bn' ? 'থিম নির্বাচন (Theme)' : 'Color Theme'}
        </label>
        <div className="profile-choice-cards">
          <button
            type="button"
            className={`profile-choice-card ${theme === 'light' ? 'profile-choice-card--active' : ''}`}
            onClick={() => setTheme('light')}
          >
            <span style={{ fontSize: 20 }}>☀️</span>
            <span style={{ fontWeight: 600, fontSize: 13 }}>{lang === 'bn' ? 'দিন (Light)' : 'Light Mode'}</span>
          </button>

          <button
            type="button"
            className={`profile-choice-card ${theme === 'dark' ? 'profile-choice-card--active' : ''}`}
            onClick={() => setTheme('dark')}
          >
            <span style={{ fontSize: 20 }}>🌙</span>
            <span style={{ fontWeight: 600, fontSize: 13 }}>{lang === 'bn' ? 'রাত (Dark)' : 'Dark Mode'}</span>
          </button>
        </div>
      </div>

      <div style={{ marginTop: 6 }}>
        <label className="profile-form-label" style={{ marginBottom: 8, display: 'block' }}>
          {lang === 'bn' ? 'ভাষা নির্বাচন (Language)' : 'Language'}
        </label>
        <div className="profile-choice-cards">
          <button
            type="button"
            className={`profile-choice-card ${lang === 'bn' ? 'profile-choice-card--active' : ''}`}
            onClick={() => setLang('bn')}
          >
            <span style={{ fontSize: 18 }}>🇧🇩</span>
            <span style={{ fontWeight: 600, fontSize: 13 }}>বাংলা</span>
          </button>

          <button
            type="button"
            className={`profile-choice-card ${lang === 'en' ? 'profile-choice-card--active' : ''}`}
            onClick={() => setLang('en')}
          >
            <span style={{ fontSize: 18 }}>🇬🇧</span>
            <span style={{ fontWeight: 600, fontSize: 13 }}>English</span>
          </button>
        </div>
      </div>
    </div>
  );
}
