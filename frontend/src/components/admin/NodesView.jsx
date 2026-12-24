/** The searchable list of stops. */
export function NodesView({
  handleDeleteNode,
  lang,
  nodes,
  nodeSearch,
  nodeTypeFilter,
  setEditingNode,
  setNodeForm,
  setNodeSearch,
  setNodeTypeFilter,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="profile-card" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <input
          type="text"
          className="profile-form-input"
          placeholder={lang === 'bn' ? '🔍 নোড বা স্টেশনের নাম দিয়ে খুঁজুন...' : '🔍 Search station or node name...'}
          value={nodeSearch}
          onChange={(e) => setNodeSearch(e.target.value)}
          style={{ flex: 1, minWidth: 200 }}
        />
        <select
          className="profile-form-input"
          style={{ width: 'auto', minWidth: 150 }}
          value={nodeTypeFilter}
          onChange={(e) => setNodeTypeFilter(e.target.value)}
        >
          <option value="">{lang === 'bn' ? 'সকল টাইপ' : 'All Types'}</option>
          <option value="metro_station">Metro Station (MRT-6)</option>
          <option value="bus_stop">Bus Stop</option>
          <option value="landmark">Landmark</option>
        </select>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: 12
      }}>
        {nodes.map((node) => (
          <div key={node.id} className="profile-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                <span style={{
                  padding: '2px 6px',
                  borderRadius: 3,
                  fontSize: 10.5,
                  fontWeight: 700,
                  background: node.type === 'metro_station' ? 'rgba(39, 185, 122, 0.2)' : 'var(--ground2)',
                  color: node.type === 'metro_station' ? 'var(--metro)' : 'var(--cream)',
                  textTransform: 'uppercase'
                }}>
                  {node.type.replace('_', ' ')}
                </span>
                <code style={{ fontSize: 11, color: 'var(--c70)' }}>{node.id}</code>
              </div>

              <h4 style={{ margin: '4px 0', fontSize: 16, color: 'var(--cream)' }}>
                {lang === 'bn' ? node.nameBn : node.nameEn}
              </h4>
              <div style={{ fontSize: 12.5, color: 'var(--c70)' }}>
                {lang === 'bn' ? node.nameEn : node.nameBn}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--c45)', marginTop: 6 }}>
                📍 {node.lat.toFixed(4)}, {node.lng.toFixed(4)}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginTop: 12, borderTop: '1px solid var(--line)', paddingTop: 8 }}>
              <button
                type="button"
                className="action-chip"
                onClick={() => {
                  setEditingNode(node);
                  setNodeForm({
                    id: node.id,
                    nameBn: node.nameBn,
                    nameEn: node.nameEn,
                    lat: node.lat,
                    lng: node.lng,
                    type: node.type
                  });
                }}
                style={{ padding: '2px 8px', fontSize: 11.5 }}
              >
                ✏️ {lang === 'bn' ? 'এডিট' : 'Edit'}
              </button>
              <button
                type="button"
                className="action-chip action-chip--logout"
                onClick={() => handleDeleteNode(node.id, node.nameEn)}
                style={{ padding: '2px 8px', fontSize: 11.5 }}
              >
                🗑️ {lang === 'bn' ? 'মুছুন' : 'Delete'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
