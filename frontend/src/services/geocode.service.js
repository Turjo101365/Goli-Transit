// Real street address for a picked point, via Nominatim's reverse endpoint
// (same free, no-key service already used for forward search) — replaces
// raw "lat, lng" text with something a person can actually read. Returns
// null on any failure so callers keep their existing fallback label.
export async function reverseGeocode(lat, lng) {
	try {
		const url = new URL('https://nominatim.openstreetmap.org/reverse');
		url.searchParams.set('format', 'jsonv2');
		url.searchParams.set('lat', lat);
		url.searchParams.set('lon', lng);
		url.searchParams.set('zoom', '18');

		const response = await fetch(url.toString());
		if (!response.ok) {
			return null;
		}

		const data = await response.json();
		return data?.display_name || null;
	} catch {
		return null;
	}
}
