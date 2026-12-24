import { TRANSIT_AVATAR_PRESETS } from '../../data/avatarPresets.js';

/** The dialog to choose an avatar. */
export function AvatarPicker({
  customAvatarUrl,
  fileInputRef,
  handleAvatarPresetSelect,
  handleCustomAvatarSubmit,
  handleFileUpload,
  lang,
  setAvatarModalOpen,
  setCustomAvatarUrl,
  userAvatarUrl,
}) {
  return (
    <div className="profile-modal-overlay" onClick={() => setAvatarModalOpen(false)}>
      <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="profile-modal-header">
          <h3 className="profile-modal-title">
            📷 {lang === 'bn' ? 'প্রোফাইল ছবি নির্বাচন করুন' : 'Select Profile Avatar'}
          </h3>
          <button
            type="button"
            className="profile-modal-close-btn"
            onClick={() => setAvatarModalOpen(false)}
          >
            ✕
          </button>
        </div>

        <div>
          <label className="profile-form-label" style={{ marginBottom: 8, display: 'block' }}>
            {lang === 'bn' ? '১. ট্রানজিট প্রিসেট আইকন বেছে নিন:' : '1. Choose a Dhaka Transit Preset Avatar:'}
          </label>
          <div className="avatar-presets-grid">
            {TRANSIT_AVATAR_PRESETS.map((preset) => (
              <div
                key={preset.id}
                className={`avatar-preset-card ${userAvatarUrl === preset.id ? 'avatar-preset-card--selected' : ''}`}
                onClick={() => handleAvatarPresetSelect(preset.id)}
              >
                <span className="avatar-preset-icon">{preset.icon}</span>
                <span className="avatar-preset-label">{lang === 'bn' ? preset.bn : preset.en}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14 }}>
          <label className="profile-form-label" style={{ marginBottom: 8, display: 'block' }}>
            {lang === 'bn' ? '২. নিজের ডিভাইস থেকে ছবি আপলোড করুন:' : '2. Or Upload Photo from Device:'}
          </label>
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            className="action-chip action-chip--highlight"
            onClick={() => fileInputRef.current?.click()}
            style={{ width: '100%', justifyContent: 'center', padding: '10px 14px', fontWeight: 700 }}
          >
            📁 {lang === 'bn' ? 'ফাইল বেছে নিন (Max 2MB)' : 'Browse Photo (Max 2MB)'}
          </button>
        </div>

        <form onSubmit={handleCustomAvatarSubmit} style={{ borderTop: '1px solid var(--line)', paddingTop: 14 }}>
          <label className="profile-form-label" style={{ marginBottom: 6, display: 'block' }}>
            {lang === 'bn' ? '৩. অথবা ছবির অনলাইন URL দিন:' : '3. Or Enter Image URL:'}
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="url"
              className="profile-form-input"
              placeholder="https://example.com/avatar.jpg"
              value={customAvatarUrl}
              onChange={(e) => setCustomAvatarUrl(e.target.value)}
              style={{ flex: 1 }}
            />
            <button
              type="submit"
              className="action-chip"
              style={{ fontWeight: 700 }}
            >
              {lang === 'bn' ? 'সেভ' : 'Set'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
