import { num, t } from './text.js';

/** The time, distance and fare of the chosen route. */
export function RouteSummary({ lang, selectedOption }) {
	return (
		<div className="panel" style={{ marginTop: 12, padding: '12px 16px', display: 'flex', gap: 28, flexWrap: 'wrap' }}>
			<div>
				{/* Never a single ETA — p50 (usual) and p90 (bad day) side by side, same pairing as the options table above. */}
				<p className="t-label">{t('সময়', 'Time', lang)}</p>
				<p className="t-num" style={{ fontSize: 18 }}>
					{num(selectedOption.p50, lang)} · {num(selectedOption.p90, lang)} {t('মিনিট', 'min', lang)}
				</p>
			</div>
			<div>
				<p className="t-label">{t('দূরত্ব', 'Distance', lang)}</p>
				<p className="t-num" style={{ fontSize: 18 }}>{num(selectedOption.distanceKm, lang)} {t('কিমি', 'km', lang)}</p>
			</div>
			<div>
				<p className="t-label">{t('ভাড়া', 'Fare', lang)}</p>
				<p className="t-num" style={{ fontSize: 18 }}>
					{selectedOption.fare === null ? t('পরিবর্তনশীল', 'Varies', lang) : `৳${num(selectedOption.fare, lang)}`}
				</p>
			</div>
		</div>
	);
}
