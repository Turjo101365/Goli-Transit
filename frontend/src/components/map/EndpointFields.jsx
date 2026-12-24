import { LocationSearchField } from '../LocationSearchField.jsx';
import { t } from './text.js';

/** The From and To fields. */
export function EndpointFields({ armed, endpoints, lang, resolveEndpoint, setArmed, stations, stationsError }) {
	return (
		<div className="map-grid-endpoints">
		{['A', 'B'].map((endpointId) => {
			const endpoint = endpoints[endpointId];
			const isArmed = armed === endpointId;

			return (
				<div key={endpointId} className="rule-hair" style={{ padding: '10px 0' }}>
					<LocationSearchField
						label={
							<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
								<span
									style={{
										width: 8,
										height: 8,
										borderRadius: '50%',
										background: endpointId === 'A' ? 'var(--cream)' : 'var(--stamp)',
										flexShrink: 0
									}}
								/>
								{t(endpointId === 'A' ? 'কোথা থেকে' : 'কোথায়', endpointId === 'A' ? 'From' : 'To', lang)}
							</span>
						}
						placeholder={t('জায়গার নাম লিখুন', 'Type a place name', lang)}
						stations={stations}
						value={endpoint}
						onSelect={(point) => resolveEndpoint(endpointId, { lat: point.lat, lng: point.lng }, point.label, { nodeId: point.nodeId || null })}
						onFocus={() => setArmed(endpointId)}
						lang={lang}
					/>
					{endpoint && endpoint.accessMode === 'rickshaw' ? (
						<div className="t-label" style={{ color: 'var(--stamp)', marginTop: 4 }}>
							{t('৯০০ মিটারের বেশি — রিকশা', '>900m — rickshaw access', lang)}
						</div>
					) : null}
					{isArmed ? (
						<p className="t-label" style={{ marginTop: 6 }}>
							{t('অথবা ম্যাপে ট্যাপ করুন', 'or tap the map', lang)}
						</p>
					) : null}
				</div>
			);
		})}

		{stationsError ? <p className="t-body" style={{ color: 'var(--stamp)' }}>{stationsError}</p> : null}
		</div>
	);
}
