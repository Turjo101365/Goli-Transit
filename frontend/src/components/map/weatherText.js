import { t } from './text.js';

export const WEATHER_CONDITION_LABEL = {
	clear: { bn: 'পরিষ্কার', en: 'Clear' },
	rain: { bn: 'বৃষ্টি', en: 'Rain' },
	heavy_rain: { bn: 'ভারী বৃষ্টি', en: 'Heavy rain' }
};

export const HEAT_CONDITION_LABEL = {
	cold: { bn: 'ঠান্ডা', en: 'Cold' },
	mild: { bn: 'মৃদু', en: 'Mild' },
	pleasant: { bn: 'মনোরম', en: 'Pleasant' },
	hot: { bn: 'গরম', en: 'Hot' },
	very_hot: { bn: 'অতি গরম', en: 'Very hot' }
};

// Practical advice from the real classified condition/heat band — rain
// takes priority over heat (getting soaked matters more than the
// temperature that moment), otherwise the hotter/colder end of the heat
// scale gets a tip; the comfortable middle gets none.
export function weatherSuggestion(condition, heatCondition, lang) {
	if (condition === 'heavy_rain') {
		return t('ছাতা সঙ্গে নিন — রাস্তায় পানি জমতে পারে', 'Take an umbrella — roads may flood', lang);
	}

	if (condition === 'rain') {
		return t('ছাতা সঙ্গে নিন', 'Take an umbrella', lang);
	}

	if (heatCondition === 'very_hot') {
		return t('প্রচুর পানি পান করুন, সাথে ঠান্ডা পানি রাখুন', 'Drink plenty of water — carry cold water with you', lang);
	}

	if (heatCondition === 'hot') {
		return t('সাথে পানি রাখুন', 'Carry water with you', lang);
	}

	if (heatCondition === 'cold') {
		return t('গরম কাপড় পরে বের হন', 'Wear something warm', lang);
	}

	return null;
}
