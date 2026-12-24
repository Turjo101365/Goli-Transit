/** The block that changes the password. */
export function ChangePassword({
  currentUser,
  handleChangePasswordSubmit,
  isChangingPassword,
  isGuest,
  lang,
  navigate,
  passwordError,
  passwordForm,
  passwordMessage,
  setPasswordForm,
  setShowConfirmPassword,
  setShowCurrentPassword,
  setShowNewPassword,
  showConfirmPassword,
  showCurrentPassword,
  showNewPassword,
}) {
  return (
    <div className="profile-settings-block">
      <h3 className="profile-settings-title">
        🔑 {lang === 'bn' ? 'পাসওয়ার্ড পরিবর্তন' : 'Change Password'}
      </h3>

      {passwordError && (
        <div className="profile-alert-banner profile-alert-banner--error" style={{ padding: '8px 12px', fontSize: 12.5 }}>
          <span>⚠️ {passwordError}</span>
        </div>
      )}

      {passwordMessage && (
        <div className="profile-alert-banner profile-alert-banner--success" style={{ padding: '8px 12px', fontSize: 12.5 }}>
          <span>✓ {passwordMessage}</span>
        </div>
      )}

      {isGuest ? (
        <div style={{ color: 'var(--c70)', fontSize: 13 }}>
          <p style={{ margin: '0 0 10px' }}>
            {lang === 'bn' ? 'গেস্ট অ্যাকাউন্টের কোনো পাসওয়ার্ড থাকে না। অ্যাকাউন্ট স্থায়ী করতে সাইন আপ করুন।' : 'Guest sessions do not have a password. Please sign up to create a permanent account.'}
          </p>
          <button
            type="button"
            className="action-chip action-chip--highlight"
            onClick={() => navigate('/register')}
          >
            ✨ {lang === 'bn' ? 'রেজিস্টার করুন' : 'Register Now'}
          </button>
        </div>
      ) : (
        <form onSubmit={handleChangePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {currentUser?.hasPassword !== false && (
            <div className="profile-form-group">
              <label className="profile-form-label">{lang === 'bn' ? 'বর্তমান পাসওয়ার্ড' : 'Current Password'}</label>
              <div className="password-input-wrap">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  className="profile-form-input"
                  placeholder="••••••••"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  tabIndex={-1}
                >
                  {showCurrentPassword ? '👁️' : '🙈'}
                </button>
              </div>
            </div>
          )}

          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)' : 'New Password (min 6 chars)'}</label>
            <div className="password-input-wrap">
              <input
                type={showNewPassword ? 'text' : 'password'}
                className="profile-form-input"
                placeholder="••••••••"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                minLength={6}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowNewPassword((prev) => !prev)}
                tabIndex={-1}
              >
                {showNewPassword ? '👁️' : '🙈'}
              </button>
            </div>
          </div>

          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'নতুন পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm New Password'}</label>
            <div className="password-input-wrap">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                className="profile-form-input"
                placeholder="••••••••"
                value={passwordForm.confirmNewPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmNewPassword: e.target.value })}
                minLength={6}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                tabIndex={-1}
              >
                {showConfirmPassword ? '👁️' : '🙈'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="action-chip action-chip--highlight"
            disabled={isChangingPassword}
            style={{ alignSelf: 'flex-start', marginTop: 4, fontWeight: 700 }}
          >
            {isChangingPassword ? (lang === 'bn' ? 'আপডেট হচ্ছে...' : 'Updating...') : (lang === 'bn' ? '🔒 পাসওয়ার্ড আপডেট করুন' : '🔒 Update Password')}
          </button>
        </form>
      )}
    </div>
  );
}
