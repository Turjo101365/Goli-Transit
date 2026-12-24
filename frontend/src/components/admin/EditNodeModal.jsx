/** The dialog that changes a stop. */
export function EditNodeModal({ editingNode, handleUpdateNode, lang, nodeForm, setEditingNode, setNodeForm }) {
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
            {lang === 'bn' ? 'স্টেশন/নোড এডিট করুন' : 'Edit Transit Node / Station'}
          </h3>
          <button type="button" className="action-chip" onClick={() => setEditingNode(null)}>✕</button>
        </div>

        <form onSubmit={handleUpdateNode} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="profile-form-group">
            <label className="profile-form-label">ID (Read Only)</label>
            <input
              type="text"
              className="profile-form-input"
              value={editingNode.id}
              disabled
              style={{ opacity: 0.7 }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="profile-form-group">
              <label className="profile-form-label">{lang === 'bn' ? 'নাম (বাংলা)' : 'Name (Bangla)'}</label>
              <input
                type="text"
                className="profile-form-input"
                value={nodeForm.nameBn}
                onChange={(e) => setNodeForm({ ...nodeForm, nameBn: e.target.value })}
                required
              />
            </div>

            <div className="profile-form-group">
              <label className="profile-form-label">{lang === 'bn' ? 'নাম (ইংরেজি)' : 'Name (English)'}</label>
              <input
                type="text"
                className="profile-form-input"
                value={nodeForm.nameEn}
                onChange={(e) => setNodeForm({ ...nodeForm, nameEn: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="profile-form-group">
              <label className="profile-form-label">{lang === 'bn' ? 'অক্ষাংশ (Latitude)' : 'Latitude'}</label>
              <input
                type="number"
                step="0.000001"
                className="profile-form-input"
                value={nodeForm.lat}
                onChange={(e) => setNodeForm({ ...nodeForm, lat: parseFloat(e.target.value) })}
                required
              />
            </div>

            <div className="profile-form-group">
              <label className="profile-form-label">{lang === 'bn' ? 'দ্রাঘিমাংশ (Longitude)' : 'Longitude'}</label>
              <input
                type="number"
                step="0.000001"
                className="profile-form-input"
                value={nodeForm.lng}
                onChange={(e) => setNodeForm({ ...nodeForm, lng: parseFloat(e.target.value) })}
                required
              />
            </div>
          </div>

          <div className="profile-form-group">
            <label className="profile-form-label">{lang === 'bn' ? 'নোড টাইপ' : 'Node Type'}</label>
            <select
              className="profile-form-input"
              value={nodeForm.type}
              onChange={(e) => setNodeForm({ ...nodeForm, type: e.target.value })}
            >
              <option value="metro_station">Metro Station (MRT-6)</option>
              <option value="bus_stop">Bus Stop</option>
              <option value="landmark">Landmark / Interchange</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 10 }}>
            <button type="button" className="action-chip" onClick={() => setEditingNode(null)}>
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button type="submit" className="action-chip action-chip--highlight" style={{ fontWeight: 700 }}>
              {lang === 'bn' ? '✓ পরিবর্তন সংরক্ষণ' : '✓ Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
