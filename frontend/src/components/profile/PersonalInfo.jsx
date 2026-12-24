/** The block that shows and changes personal details. */
export function PersonalInfo({
  currentUser,
  editForm,
  handleSaveProfile,
  isEditing,
  isGoogle,
  isUpdating,
  lang,
  setAvatarModalOpen,
  setEditForm,
  setIsEditing,
}) {
  return (
    <div className="profile-settings-block">
      <h3 className="profile-settings-title">
        👤 {lang === 'bn' ? 'ব্যক্তিগত প্রোফাইল তথ্য' : 'Personal Profile Information'}
      </h3>

      {isEditing ? (
        <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'নাম' : 'Full Name'}</label>
            <input
              type="text"
              className="profile-form-input"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              required
            />
          </div>

          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'ইমেইল অ্যাড্রেস' : 'Email Address'}</label>
            <input
              type="email"
              className="profile-form-input"
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              disabled={isGoogle}
              required
            />
          </div>

          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'ফোন নম্বর' : 'Phone Number'}</label>
            <input
              type="tel"
              className="profile-form-input"
              placeholder={lang === 'bn' ? 'যেমন: 017xxxxxxxx' : 'e.g. 017xxxxxxxx'}
              value={editForm.phone}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
            />
          </div>

          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'বায়ো / পরিচয়' : 'Bio / Short Note'}</label>
            <input
              type="text"
              className="profile-form-input"
              placeholder={lang === 'bn' ? 'যেমন: নিয়মিত মিরপুর-মতিঝিল যাত্রী' : 'e.g. Regular Mirpur to Motijheel commuter'}
              value={editForm.bio}
              onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button
              type="button"
              className="action-chip"
              onClick={() => setIsEditing(false)}
            >
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="action-chip action-chip--highlight"
              disabled={isUpdating}
              style={{ fontWeight: 700 }}
            >
              {isUpdating ? (lang === 'bn' ? 'আপডেট হচ্ছে...' : 'Updating...') : (lang === 'bn' ? '✓ ডাটাবেজে সেভ করুন' : '✓ Save Changes')}
            </button>
          </div>
        </form>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="profile-info-row">
            <span style={{ color: 'var(--c70)' }}>{lang === 'bn' ? 'নাম:' : 'Name:'}</span>
            <span style={{ fontWeight: 700, color: 'var(--cream)' }}>{currentUser?.name}</span>
          </div>
          <div className="profile-info-row">
            <span style={{ color: 'var(--c70)' }}>{lang === 'bn' ? 'ইমেইল:' : 'Email:'}</span>
            <span style={{ fontFamily: 'var(--data)', color: 'var(--cream)' }}>{currentUser?.email || (lang === 'bn' ? 'যুক্ত নেই' : 'N/A')}</span>
          </div>
          <div className="profile-info-row">
            <span style={{ color: 'var(--c70)' }}>{lang === 'bn' ? 'ফোন নম্বর:' : 'Phone:'}</span>
            <span style={{ fontFamily: 'var(--data)', color: 'var(--cream)' }}>{currentUser?.phone || (lang === 'bn' ? 'যুক্ত নেই' : 'Not set')}</span>
          </div>
          <div className="profile-info-row">
            <span style={{ color: 'var(--c70)' }}>{lang === 'bn' ? 'বায়ো:' : 'Bio:'}</span>
            <span style={{ color: 'var(--cream)' }}>{currentUser?.bio || (lang === 'bn' ? 'তথ্য নেই' : 'None')}</span>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="action-chip action-chip--highlight"
              onClick={() => setIsEditing(true)}
            >
              ✏️ {lang === 'bn' ? 'তথ্য এডিট করুন' : 'Edit Information'}
            </button>
            <button
              type="button"
              className="action-chip"
              onClick={() => setAvatarModalOpen(true)}
            >
              📷 {lang === 'bn' ? 'ছবি পরিবর্তন' : 'Change Avatar'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
