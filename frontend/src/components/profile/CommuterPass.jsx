import { formatDate, formatTimeAgo } from '../../utils/format.js';

/** The ticket-shaped commuter pass. */
export function CommuterPass({
  copiedId,
  copyUserId,
  currentUser,
  initialLetter,
  isGoogle,
  isGuest,
  isRefreshing,
  lang,
  matchedPreset,
  navigate,
  onLogout,
  refreshProfile,
  setActiveTab,
  setAvatarModalOpen,
  setIsEditing,
  userAvatarUrl,
}) {
  return (
    <div className="profile-hero-card">
      <div className="profile-hero-left">
        <div
          className="profile-avatar-wrap profile-avatar-clickable"
          onClick={() => setAvatarModalOpen(true)}
          title={lang === 'bn' ? 'প্রোফাইল ছবি পরিবর্তন করতে ক্লিক করুন' : 'Click to change profile picture'}
        >
          <div className={`profile-avatar ${isGuest ? 'profile-avatar--guest' : ''}`}>
            {matchedPreset ? (
              <span style={{ fontSize: 32 }}>{matchedPreset.icon}</span>
            ) : userAvatarUrl && (userAvatarUrl.startsWith('http') || userAvatarUrl.startsWith('data:image')) ? (
              <img src={userAvatarUrl} alt={currentUser?.name} className="profile-avatar-img" />
            ) : (
              initialLetter
            )}
          </div>
          <div className="profile-avatar-edit-overlay">
            📷 {lang === 'bn' ? 'বদলান' : 'Edit'}
          </div>
          <span
            className={`profile-avatar-online-dot ${isGuest ? 'profile-avatar-online-dot--guest' : ''}`}
            title={isGuest ? 'Guest Session' : 'Active Commuter Beacon'}
          />
        </div>

        <div className="profile-hero-info">
          <div className="profile-hero-name-row">
            <h1 className="profile-hero-name">
              {currentUser?.name || (isGuest ? (lang === 'bn' ? 'গেস্ট যাত্রী' : 'Guest Commuter') : 'Commuter')}
            </h1>
            {isGuest ? (
              <span className="profile-tag profile-tag--guest">
                {lang === 'bn' ? 'গেস্ট সেশন' : 'Guest Session'}
              </span>
            ) : isGoogle ? (
              <span className="profile-tag profile-tag--google">
                {lang === 'bn' ? 'গুগল কানেক্টেড' : 'Google Connected'}
              </span>
            ) : (
              <span className="profile-tag profile-tag--verified">
                ✓ {lang === 'bn' ? 'যাচাইকৃত যাত্রী' : 'Verified Commuter'}
              </span>
            )}
            {currentUser?.role === 'admin' && (
              <span className="profile-tag" style={{ background: 'rgba(0,103,71,0.2)', color: 'var(--metro)', borderColor: 'var(--metro)' }}>
                🛡️ {lang === 'bn' ? 'সিস্টেম অ্যাডমিন' : 'Admin'}
              </span>
            )}
          </div>

          <div className="profile-hero-rank">
            <span>🚇</span>
            <span>
              {currentUser?.bio || (lang === 'bn' ? 'ঢাকা ট্রানজিট যাত্রী · সক্রিয় যাতায়াতকারী' : 'Dhaka Transit Commuter · Active Transit User')}
            </span>
          </div>

          <p className="profile-hero-email">
            📧 {currentUser?.email || (lang === 'bn' ? 'কোনো ইমেইল যুক্ত নেই (অস্থায়ী)' : 'No email associated (Temporary)')}
            {currentUser?.phone ? (
              <span style={{ marginLeft: 12, color: 'var(--c70)' }}>
                📱 {currentUser.phone}
              </span>
            ) : null}
          </p>

          <div className="profile-meta-row">
            <span>
              {lang === 'bn' ? 'যুক্ত হয়েছেন: ' : 'Member since: '}
              <strong>{formatDate(currentUser?.createdAt, lang)}</strong>
            </span>

            {currentUser?.lastLoginAt ? (
              <span style={{ marginLeft: 10, color: 'var(--c70)' }}>
                {lang === 'bn' ? 'শেষ লগইন: ' : 'Last active: '}
                <strong>{formatTimeAgo(currentUser.lastLoginAt, lang)}</strong>
              </span>
            ) : null}

            {currentUser?.id ? (
              <button
                type="button"
                className="profile-id-chip"
                onClick={copyUserId}
                title="Click to copy Commuter ID"
              >
                <span>ID: #{currentUser.id}</span>
                <span style={{ fontSize: 11, color: copiedId ? 'var(--metro)' : 'var(--c70)' }}>
                  {copiedId ? (lang === 'bn' ? '✓ কপি হয়েছে' : '✓ Copied') : (lang === 'bn' ? '📋 কপি' : '📋 Copy')}
                </span>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="profile-hero-actions">
        {isGuest ? (
          <button
            type="button"
            className="action-chip action-chip--highlight"
            onClick={() => navigate('/register')}
            style={{ fontWeight: 700 }}
          >
            ✨ {lang === 'bn' ? 'অ্যাকাউন্ট সেভ করুন' : 'Save Account'}
          </button>
        ) : null}

        <button
          type="button"
          className="action-chip"
          onClick={() => {
            setActiveTab('settings');
            setIsEditing(true);
          }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
          </svg>
          {lang === 'bn' ? 'এডিট প্রোফাইল' : 'Edit Profile'}
        </button>

        <button
          type="button"
          className="action-chip"
          onClick={refreshProfile}
          disabled={isRefreshing}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.19"/>
          </svg>
          {isRefreshing ? (lang === 'bn' ? 'সিঙ্ক হচ্ছে...' : 'Syncing...') : (lang === 'bn' ? 'সিঙ্ক' : 'Sync')}
        </button>

        <button
          type="button"
          className="action-chip action-chip--logout"
          onClick={onLogout}
        >
          {lang === 'bn' ? 'লগআউট' : 'Logout'}
        </button>
      </div>
    </div>
  );
}
