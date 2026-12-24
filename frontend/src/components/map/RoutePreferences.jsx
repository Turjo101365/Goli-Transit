import { PREFERENCE_OPTIONS, TRANSPORT_MODES } from './options.js';
import { t } from './text.js';

/** The panel with preferences and allowed vehicles. */
export function RoutePreferences({ allowedModes, lang, preference, setPreference, toggleAllowedMode }) {
	return (
		<div className="routing-control-panel">
			<div className="routing-control-header">
				<h3 className="routing-control-title">
					<span>🧭</span>
					<span>{t('রুট পছন্দ (Route Preference)', 'Route Preference', lang)}</span>
				</h3>
				<span className="t-label" style={{ fontSize: 11, color: 'var(--c70)' }}>
					{t('A* অ্যালগরিদম দ্বারা র‍্যাঙ্ককৃত', 'A* Algorithm Ranked', lang)}
				</span>
			</div>

			<div className="preference-chips-grid">
				{PREFERENCE_OPTIONS.map((pref) => {
					const isActive = pref.id === preference;
					return (
						<button
							key={pref.id}
							type="button"
							className={`preference-chip ${isActive ? 'preference-chip--active' : ''}`}
							onClick={() => setPreference(pref.id)}
							title={t(pref.descBn, pref.descEn, lang)}
						>
							<span className="preference-chip-icon">{pref.icon}</span>
							<span style={{ display: 'flex', flexDirection: 'column' }}>
								<span>{t(pref.bn, pref.en, lang)}</span>
								<span style={{ fontSize: 10, opacity: 0.75, fontWeight: 400 }}>
									{t(pref.descBn, pref.descEn, lang)}
								</span>
							</span>
						</button>
					);
				})}
			</div>

			<div className="mode-filter-bar">
				<span className="mode-filter-label">
					{t('অনুমোদিত বাহন:', 'Allowed Modes:', lang)}
				</span>
				{TRANSPORT_MODES.map((mode) => {
					const isChecked = allowedModes.includes(mode.id);
					return (
						<button
							key={mode.id}
							type="button"
							className={`mode-toggle-chip ${isChecked ? 'mode-toggle-chip--active' : ''}`}
							onClick={() => toggleAllowedMode(mode.id)}
							aria-pressed={isChecked}
						>
							<span className="mode-toggle-check">{isChecked ? '☑' : '☐'}</span>
							<span>{mode.icon}</span>
							<span>{t(mode.bn, mode.en, lang)}</span>
						</button>
					);
				})}
			</div>
		</div>
	);
}
