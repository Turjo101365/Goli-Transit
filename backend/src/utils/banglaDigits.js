const DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

// Numbers inside a Bangla sentence are written in Bangla numerals (CLAUDE.md).
export function toBanglaDigits(value) {
	return String(value).replace(/[0-9]/g, (digit) => DIGITS[Number(digit)]);
}
