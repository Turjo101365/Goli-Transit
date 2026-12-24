import { AppPreferences } from './AppPreferences.jsx';
import { ChangePassword } from './ChangePassword.jsx';
import { PersonalInfo } from './PersonalInfo.jsx';

/** The settings and security tab. */
export function SettingsTab({
  currentUser,
  editForm,
  handleChangePasswordSubmit,
  handleSaveProfile,
  isChangingPassword,
  isEditing,
  isGoogle,
  isGuest,
  isUpdating,
  lang,
  navigate,
  passwordError,
  passwordForm,
  passwordMessage,
  setAvatarModalOpen,
  setDeleteModalOpen,
  setEditForm,
  setIsEditing,
  setLang,
  setPasswordForm,
  setShowConfirmPassword,
  setShowCurrentPassword,
  setShowNewPassword,
  setTheme,
  showConfirmPassword,
  showCurrentPassword,
  showNewPassword,
  theme,
}) {
  return (
    <div className="profile-card">
      <div className="profile-card-header">
        <h2 className="profile-card-title">
          ⚙️ {lang === 'bn' ? 'অ্যাকাউন্ট সেটিংস ও নিরাপত্তা' : 'Account Settings & Security'}
        </h2>
      </div>

      <div className="profile-settings-grid">
        {/* Personal Info Edit Block */}
        <PersonalInfo
          currentUser={currentUser}
          editForm={editForm}
          handleSaveProfile={handleSaveProfile}
          isEditing={isEditing}
          isGoogle={isGoogle}
          isUpdating={isUpdating}
          lang={lang}
          setAvatarModalOpen={setAvatarModalOpen}
          setEditForm={setEditForm}
          setIsEditing={setIsEditing}
        />

        {/* Change Password Block */}
        <ChangePassword
          currentUser={currentUser}
          handleChangePasswordSubmit={handleChangePasswordSubmit}
          isChangingPassword={isChangingPassword}
          isGuest={isGuest}
          lang={lang}
          navigate={navigate}
          passwordError={passwordError}
          passwordForm={passwordForm}
          passwordMessage={passwordMessage}
          setPasswordForm={setPasswordForm}
          setShowConfirmPassword={setShowConfirmPassword}
          setShowCurrentPassword={setShowCurrentPassword}
          setShowNewPassword={setShowNewPassword}
          showConfirmPassword={showConfirmPassword}
          showCurrentPassword={showCurrentPassword}
          showNewPassword={showNewPassword}
        />

        {/* App Preferences (Theme & Language) */}
        <AppPreferences lang={lang} setLang={setLang} setTheme={setTheme} theme={theme} />

        {/* Danger Zone: Account Deletion */}
        <div className="profile-settings-block">
          <h3 className="profile-settings-title" style={{ color: 'var(--stamp)' }}>
            ⚠️ {lang === 'bn' ? 'অ্যাকাউন্ট অপশন ও ডিলিট' : 'Account Actions & Danger Zone'}
          </h3>

          <div className="danger-zone-card">
            <div>
              <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--cream)' }}>
                {lang === 'bn' ? 'অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলুন' : 'Permanently Delete Account'}
              </h4>
              <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--c70)' }}>
                {lang === 'bn'
                  ? 'এটি আপনার ট্রিপ হিস্ট্রি, সেভ করা রুট ও সব ডেটা ডাটাবেজ থেকে চিরতরে মুছে ফেলবে।'
                  : 'This permanently wipes your trips, saved routes, and database record.'}
              </p>
            </div>

            <button
              type="button"
              className="btn-danger"
              onClick={() => setDeleteModalOpen(true)}
            >
              🗑️ {lang === 'bn' ? 'অ্যাকাউন্ট ডিলিট' : 'Delete Account'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
