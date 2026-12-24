import { describe, expect, it } from 'vitest';
import { tripLabel } from './modes.js';

const trip = (...modes) => modes.map((mode) => ({ mode }));

describe('tripLabel', () => {
	it('names the vehicles of a trip in order', () => {
		expect(tripLabel(trip('rickshaw', 'metro', 'walk'), 'en')).toBe('Rickshaw + Metro');
		expect(tripLabel(trip('bus', 'metro', 'walk'), 'bn')).toBe('বাস + মেট্রো');
		expect(tripLabel(trip('rickshaw', 'metro', 'rickshaw'), 'en')).toBe('Rickshaw + Metro');
	});

	it('leaves walking out unless there is nothing else', () => {
		expect(tripLabel(trip('walk', 'metro', 'walk'), 'en')).toBe('Metro');
		expect(tripLabel(trip('walk'), 'bn')).toBe('হাঁটা');
	});
});
