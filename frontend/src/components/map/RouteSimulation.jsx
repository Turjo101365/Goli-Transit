import { num, t } from './text.js';

/** The replay of the A* search. */
export function RouteSimulation({
	currentSimStep,
	handleSimulate,
	lang,
	setSimPlaying,
	setSimStep,
	setSimulation,
	simDone,
	simError,
	simLoading,
	simPlaying,
	simStep,
	simulation,
	stations,
}) {
	return (
		<div style={{ marginTop: 12 }}>
			{!simulation ? (
				<button type="button" className="chip" onClick={handleSimulate} disabled={simLoading}>
					{simLoading
						? t('হিসাব হচ্ছে…', 'Computing…', lang)
						: t('A* দিয়ে রুট খোঁজা দেখুন', 'Watch A* find the route', lang)}
				</button>
			) : (
				<div className="panel" style={{ padding: '10px 14px' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
						<button type="button" className="chip" onClick={() => setSimPlaying((playing) => !playing)}>
							{simPlaying ? t('থামান', 'Pause', lang) : t('চালান', 'Play', lang)}
						</button>
						<button
							type="button"
							className="chip"
							onClick={() => {
								setSimStep(0);
								setSimPlaying(true);
							}}
						>
							{t('আবার শুরু', 'Restart', lang)}
						</button>
						<span className="t-label">{num(simStep + 1, lang)} / {num(simulation.trace.length, lang)}</span>
						<button
							type="button"
							className="chip"
							style={{ marginLeft: 'auto' }}
							onClick={() => setSimulation(null)}
						>
							{t('বন্ধ', 'Close', lang)}
						</button>
					</div>

					{currentSimStep ? (
						<p className="t-body" style={{ marginTop: 8, fontSize: 13 }}>
							{currentSimStep.action === 'visit'
								? t('পরীক্ষা করা হচ্ছে', 'Expanding', lang)
								: t('বিবেচনায় রাখা হচ্ছে', 'Queued', lang)}
							{': '}
							<b>
								{t(
									stations.find((station) => station.id === currentSimStep.key)?.nameBn,
									stations.find((station) => station.id === currentSimStep.key)?.nameEn,
									lang
								) || currentSimStep.key}
							</b>
							{' — g='}{num(currentSimStep.g.toFixed(1), lang)} h={num(currentSimStep.h.toFixed(1), lang)} f={num(currentSimStep.f.toFixed(1), lang)}
						</p>
					) : null}

					{simDone ? (
						<p className="t-body" style={{ marginTop: 6, color: 'var(--metro)', fontSize: 13 }}>
							{t('সেরা রুট পাওয়া গেছে', 'Optimal route found', lang)} — {num(simulation.minutes, lang)} {t('মিনিট', 'min', lang)} · ৳{num(simulation.fareTaka, lang)}
						</p>
					) : null}
				</div>
			)}
			{simError ? <p className="t-body" style={{ color: 'var(--stamp)', marginTop: 6 }}>{simError}</p> : null}
		</div>
	);
}
