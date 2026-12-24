import { localNumber } from '../../utils/format.js';

/** The tab bar of the admin page. */
export function AdminTabs({ activeTab, lang, setActiveTab, TAB_ITEMS, userTotal }) {
  return (
    <div style={{
      display: 'flex',
      gap: 8,
      background: 'var(--ground2)',
      padding: '6px',
      borderRadius: 12,
      border: '1px solid var(--line)',
      overflowX: 'auto',
      boxShadow: 'var(--card-shadow)'
    }}>
      {TAB_ITEMS.map((tab) => {
        const isActive = activeTab === tab.id;
        let countBadge = null;
        if (tab.id === 'users') countBadge = userTotal;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            style={{
              flex: '1 1 auto',
              minWidth: 160,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '10px 18px',
              borderRadius: 8,
              border: isActive ? '1px solid var(--metro)' : '1px solid transparent',
              background: isActive ? 'linear-gradient(135deg, rgba(0, 103, 71, 0.15) 0%, rgba(0, 103, 71, 0.08) 100%)' : 'transparent',
              color: isActive ? 'var(--metro)' : 'var(--c70)',
              fontFamily: 'var(--data)',
              fontSize: 14,
              fontWeight: isActive ? 700 : 500,
              cursor: 'pointer',
              transition: 'all 0.18s ease',
              whiteSpace: 'nowrap',
              boxShadow: isActive ? '0 2px 8px rgba(0, 103, 71, 0.12)' : 'none'
            }}
          >
            <span style={{ fontSize: 16 }}>{tab.icon}</span>
            <span>{lang === 'bn' ? tab.bn : tab.en}</span>
            {countBadge !== null && countBadge > 0 && (
              <span style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '1px 7px',
                borderRadius: 10,
                background: isActive ? 'var(--metro)' : 'var(--ground)',
                color: isActive ? '#FFFFFF' : 'var(--c70)',
                border: '1px solid var(--line)'
              }}>
                {localNumber(countBadge, lang)}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
