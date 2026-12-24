/** The dialog that confirms deleting the account. */
export function DeleteAccountModal({
  currentUser,
  deletePassword,
  handleDeleteAccountSubmit,
  isDeletingAccount,
  isGuest,
  lang,
  setDeleteModalOpen,
  setDeletePassword,
}) {
  return (
    <div className="profile-modal-overlay" onClick={() => setDeleteModalOpen(false)}>
      <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="profile-modal-header">
          <h3 className="profile-modal-title" style={{ color: 'var(--stamp)' }}>
            ⚠️ {lang === 'bn' ? 'অ্যাকাউন্ট ডিলিট নিশ্চিতকরণ' : 'Confirm Account Deletion'}
          </h3>
          <button
            type="button"
            className="profile-modal-close-btn"
            onClick={() => setDeleteModalOpen(false)}
          >
            ✕
          </button>
        </div>

        <div style={{ fontSize: 13.5, color: 'var(--cream)', lineHeight: 1.5 }}>
          <p>
            {lang === 'bn'
              ? 'আপনি কি নিশ্চিত যে আপনার অ্যাকাউন্টটি স্থায়ীভাবে মুছে ফেলতে চান? এটি ডাটাবেজ থেকে আপনার সমস্ত ভ্রমণ হিস্ট্রি, সেভ করা রুট এবং ব্যক্তিগত তথ্য চিরতরে মুছে ফেলবে।'
              : 'Are you sure you want to delete your account? All your trips, saved routes, and user records will be permanently removed from the database.'}
          </p>
        </div>

        <form onSubmit={handleDeleteAccountSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {currentUser?.hasPassword !== false && !isGuest && (
            <div className="profile-form-group">
              <label className="profile-form-label">{lang === 'bn' ? 'নিশ্চিত করতে পাসওয়ার্ড দিন' : 'Enter password to confirm'}</label>
              <input
                type="password"
                className="profile-form-input"
                placeholder="••••••••"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                required
              />
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
            <button
              type="button"
              className="action-chip"
              onClick={() => setDeleteModalOpen(false)}
              disabled={isDeletingAccount}
            >
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="btn-danger"
              disabled={isDeletingAccount}
            >
              {isDeletingAccount
                ? (lang === 'bn' ? 'ডিলিট হচ্ছে...' : 'Deleting...')
                : (lang === 'bn' ? 'স্থায়ীভাবে ডিলিট করুন' : 'Permanently Delete')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
