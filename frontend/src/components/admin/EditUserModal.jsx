/** The dialog for a user's name, phone, role and status. */
export function EditUserModal({ editUserForm, handleSaveUser, lang, setEditingUser, setEditUserForm }) {
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10000,
      padding: 16
    }}>
      <div className="profile-card" style={{ maxWidth: 480, width: '100%', border: '1px solid var(--metro)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 18, color: 'var(--cream)' }}>
            {lang === 'bn' ? 'ব্যবহারকারী এডিট করুন' : 'Edit User Profile & Role'}
          </h3>
          <button type="button" className="action-chip" onClick={() => setEditingUser(null)}>✕</button>
        </div>

        <form onSubmit={handleSaveUser} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'নাম' : 'Full Name'}</label>
            <input
              type="text"
              className="profile-form-input"
              value={editUserForm.name}
              onChange={(e) => setEditUserForm({ ...editUserForm, name: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="profile-form-group">
              <label className="profile-form-label">{lang === 'bn' ? 'রোল (Role)' : 'Role'}</label>
              <select
                className="profile-form-input"
                value={editUserForm.role}
                onChange={(e) => setEditUserForm({ ...editUserForm, role: e.target.value })}
              >
                <option value="user">User / Commuter</option>
                <option value="moderator">Moderator</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="profile-form-group">
              <label className="profile-form-label">{lang === 'bn' ? 'স্ট্যাটাস (Status)' : 'Status'}</label>
              <select
                className="profile-form-input"
                value={editUserForm.status}
                onChange={(e) => setEditUserForm({ ...editUserForm, status: e.target.value })}
              >
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="banned">Banned</option>
              </select>
            </div>
          </div>

          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'মোবাইল নম্বর (ঐচ্ছিক)' : 'Phone (Optional)'}</label>
            <input
              type="text"
              className="profile-form-input"
              value={editUserForm.phone}
              onChange={(e) => setEditUserForm({ ...editUserForm, phone: e.target.value })}
              placeholder="+8801700000000"
            />
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 10 }}>
            <button type="button" className="action-chip" onClick={() => setEditingUser(null)}>
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button type="submit" className="action-chip action-chip--highlight" style={{ fontWeight: 700 }}>
              {lang === 'bn' ? '✓ সংরক্ষণ করুন' : '✓ Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
