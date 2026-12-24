/** The banner that invites a guest to make an account. */
export function GuestBanner({ currentUser, lang, navigate }) {
  return (
    <div className="profile-guest-warning-card">
      <div className="profile-guest-warning-header">
        <div className="profile-guest-warning-icon">⚠️</div>
        <div>
          <h2 className="profile-guest-warning-title">
            {lang === 'bn'
              ? 'অস্থায়ী গেস্ট সেশন — এখনই ফ্রি অ্যাকাউন্ট খুলে আপনার ডেটা সুরক্ষিত করুন'
              : 'Temporary Guest Session — Create an Account to Keep Your Data Permanently'}
          </h2>
          <p className="profile-guest-warning-desc">
            {lang === 'bn'
              ? 'আপনি বর্তমানে গেস্ট হিসেবে ট্রানজিট রুট ও স্টেশন ব্রাউজ করছেন। ব্রাউজার ক্যাশ বা সেশন শেষ হলে সংরক্ষিত রুট ও হিস্ট্রি মুছে যেতে পারে। আজীবন সব ডেটা যেকোনো ডিভাইসে সিঙ্ক রাখতে এখনই রেজিস্টার করুন।'
              : 'You are currently using a temporary guest session. To permanently sync your saved routes, pinned MRT stations, and journey history across all your devices, sign up for free.'}
          </p>
        </div>
      </div>

      <div className="profile-guest-benefits">
        <span className="profile-guest-benefit-chip">
          🔒 {lang === 'bn' ? 'স্থায়ী ডাটাবেজ ব্যাকআপ' : 'Permanent Database Storage'}
        </span>
        <span className="profile-guest-benefit-chip">
          📱 {lang === 'bn' ? 'যেকোনো ডিভাইসে সিঙ্ক' : 'Cross-Device Sync'}
        </span>
        <span className="profile-guest-benefit-chip">
          ⚡ {lang === 'bn' ? '১-ক্লিকে ম্যাপে রুট চালু' : '1-Click Saved Navigation'}
        </span>
      </div>

      <div className="profile-guest-warning-actions">
        <button
          type="button"
          className="action-chip action-chip--highlight"
          style={{ padding: '8px 18px', fontWeight: 700 }}
          onClick={() => navigate('/register', { state: { name: currentUser?.name !== 'Guest Commuter' ? currentUser?.name : '' } })}
        >
          ✨ {lang === 'bn' ? 'স্থায়ী অ্যাকাউন্ট তৈরি করুন (Sign Up)' : 'Create Free Account'}
        </button>

        <button
          type="button"
          className="action-chip"
          style={{ padding: '8px 16px' }}
          onClick={() => navigate('/login')}
        >
          🔑 {lang === 'bn' ? 'পূর্বের অ্যাকাউন্টে লগইন' : 'Log in to Existing Account'}
        </button>
      </div>
    </div>
  );
}
