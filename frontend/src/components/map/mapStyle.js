import L from 'leaflet';

export const DHAKA_CENTER = [23.7808, 90.4];

// Esri World Gray Canvas — free, no key, no signup — in both a dark and a
// light variant. Two layers each: the base (terrain/roads/water) and a
// transparent reference overlay (labels). Esri's tile REST API is
// z/row/col, i.e. {z}/{y}/{x} — swapped from the standard XYZ order
// Leaflet/OSM/CARTO use.
export const ESRI_URLS = {
	dark: {
		base: 'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
		reference: 'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
	},
	light: {
		base: 'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
		reference: 'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
	}
};

export function getModeLineStyle(mode, theme) {
	const isDark = theme === 'dark';
	switch (mode) {
		case 'metro':
			return { color: isDark ? '#27B97A' : '#006747', weight: 6, opacity: 0.95 };
		case 'bus':
			return { color: isDark ? '#F87171' : '#C7362B', weight: 5, dashArray: '10 6', opacity: 0.95 };
		case 'cng':
			return { color: isDark ? '#4ADE80' : '#2E7D32', weight: 5, dashArray: '6 4', opacity: 0.95 };
		case 'rickshaw':
			return { color: isDark ? '#FB923C' : '#E0651F', weight: 5, dashArray: '8 6', opacity: 0.95 };
		case 'bike':
			return { color: isDark ? '#60A5FA' : '#2563EB', weight: 4, dashArray: '4 4', opacity: 0.95 };
		case 'walk':
		default:
			return { color: isDark ? '#E2E8F0' : '#334155', weight: 4, dashArray: '2 6', opacity: 0.9 };
	}
}

// Leaflet marker/circle colours are set via JS, not CSS, so tokens.css
// custom properties aren't reachable here — these mirror the --cream/
// --stamp/--ground2/--metro token VALUES for each theme literally. Keep in
// sync if those tokens change.
export const COLOUR_BY_THEME = {
	dark: { cream: '#F4EFE3', stamp: '#A8382A', ground2: '#1D2A34', metro: '#006747' },
	light: { cream: '#22261B', stamp: '#A8382A', ground2: '#DFE4CE', metro: '#006747' }
};

export function pinIcon(colour, borderColour) {
	return L.divIcon({
		className: '',
		html: `<span style="display:block;width:16px;height:16px;border-radius:50%;background:${colour};border:2px solid ${borderColour};box-shadow:0 0 0 1px ${colour};"></span>`,
		iconSize: [16, 16],
		iconAnchor: [8, 8]
	});
}
