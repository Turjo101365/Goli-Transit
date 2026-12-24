import { useEffect } from 'react';
import { useMap, useMapEvents } from 'react-leaflet';

// Keeps the active route or picked endpoints in view whenever selection changes
export function FitBoundsHandler({ selectedOption, originLat, originLng, destLat, destLng }) {
	const map = useMap();

	useEffect(() => {
		if (selectedOption?.segments?.length) {
			const allPts = selectedOption.segments.flatMap((s) => s.pts || []);
			if (allPts.length >= 2) {
				map.fitBounds(allPts, { padding: [45, 45], maxZoom: 15 });
				return;
			}
		}

		if (originLat != null && originLng != null && destLat != null && destLng != null) {
			map.fitBounds(
				[[originLat, originLng], [destLat, destLng]],
				{ padding: [45, 45], maxZoom: 15 }
			);
		}
	}, [map, selectedOption?.id, originLat, originLng, destLat, destLng]);

	return null;
}

export function MapClickHandler({ armed, onPick }) {
	useMapEvents({
		click(event) {
			if (!armed) {
				return;
			}

			onPick({ lat: event.latlng.lat, lng: event.latlng.lng });
		}
	});

	return null;
}
