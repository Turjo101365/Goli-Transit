import { toBanglaDigits, formatTime } from '../../utils/format.js';

export function t(bn, en, lang) {
	return lang === 'en' ? en : bn;
}

export function num(value, lang) {
	return lang === 'bn' ? toBanglaDigits(value) : String(value);
}

// Same সকাল/দুপুর H:MM convention as formatTime, with live-ticking seconds
// appended — a plain "clock" reads as static without them.
export function formatClock(date, lang) {
	const seconds = String(date.getSeconds()).padStart(2, '0');
	return `${formatTime(date, lang)}:${num(seconds, lang)}`;
}
