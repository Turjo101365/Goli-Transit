import { HEAT_CONDITION_LABEL, WEATHER_CONDITION_LABEL, weatherSuggestion } from './weatherText.js';
import { num, t } from './text.js';

/** The weather at this moment. */
export function WeatherNow({ lang, weather }) {
	return (
		<div style={{ textAlign: 'right' }}>
			<p className="t-label">{t('এখন', 'Now', lang)}</p>
			<p className="t-brand" style={{ fontSize: 'clamp(28px, 4vw, 44px)', margin: '2px 0 0' }}>
				{t(WEATHER_CONDITION_LABEL[weather.condition]?.bn, WEATHER_CONDITION_LABEL[weather.condition]?.en, lang) || weather.condition}
				{weather.temperatureC !== null ? ` · ${num(Math.round(weather.temperatureC), lang)}°` : ''}
			</p>
			<p className="t-body" style={{ marginTop: 2, color: 'var(--c70)' }}>
				{weather.heatCondition ? t(HEAT_CONDITION_LABEL[weather.heatCondition]?.bn, HEAT_CONDITION_LABEL[weather.heatCondition]?.en, lang) : null}
				{weather.heatCondition && weather.feelsLikeC !== null ? ' · ' : ''}
				{weather.feelsLikeC !== null ? `${t('অনুভূত হচ্ছে', 'Feels like', lang)} ${num(Math.round(weather.feelsLikeC), lang)}°` : ''}
			</p>
			{weatherSuggestion(weather.condition, weather.heatCondition, lang) ? (
				<p className="t-label" style={{ marginTop: 6, color: 'var(--stamp)' }}>
					{weatherSuggestion(weather.condition, weather.heatCondition, lang)}
				</p>
			) : null}
		</div>
	);
}
