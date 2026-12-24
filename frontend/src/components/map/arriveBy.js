// 900m — beyond this, access leg is labelled rickshaw, not walk
const ARRIVE_BY_OFFSETS_MIN = [45, 90, 150];

// Arrive-by options relative to the moment this screen was opened, not a
// fixed clock time — every visitor gets their own set. Rounds up to the
// next 15-minute mark first so the times read clean (9:15, not 9:07).
export function buildArriveByOptions(referenceDate) {
	const base = new Date(referenceDate);
	base.setSeconds(0, 0);
	const remainder = base.getMinutes() % 15;
	base.setMinutes(base.getMinutes() + (15 - remainder));

	return ARRIVE_BY_OFFSETS_MIN.map((offsetMinutes) => {
		const date = new Date(base);
		date.setMinutes(date.getMinutes() + offsetMinutes);
		return date;
	});
}
