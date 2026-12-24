import { ensureGraphCache } from '../cache/graph.cache.js';
import { metroPath, nearestMetroStation } from '../core/algorithms/metroPath.js';
import { fetchOsrmRoute } from './osrm.client.js';
import { distance } from '../utils/distance.js';
import { config } from '../constants/config.js';
import { getModeState } from '../core/modeMatrix.js';
import { rankRoutesByPreference, PREFERENCES } from '../core/algorithms/preferenceScorer.js';
import {
	getFareRules,
	calculateBusFare,
	calculateCngFare,
	calculateRickshawFare,
	calculateMetroFare
} from './fare.service.js';

const {
	WALKING_SPEED_KMH,
	ACCESS_WALK_LIMIT_KM,
	METRO_ACCESS_RADIUS_KM,
	MODE_SPEED_KMH,
	MODE_WAIT_MINUTES,
	P90_RATIO
} = config.journey;

const ACCESS_LABEL = {
	walk: { bn: 'হেঁটে স্টেশনে', en: 'Walk to station' },
	rickshaw: { bn: 'রিকশায় স্টেশনে', en: 'Rickshaw to station' },
	bus: { bn: 'বাসে স্টেশনে', en: 'Bus to station' }
};

const EGRESS_LABEL = {
	walk: { bn: 'হেঁটে গন্তব্যে', en: 'Walk to destination' },
	rickshaw: { bn: 'রিকশায় গন্তব্যে', en: 'Rickshaw to destination' },
	bus: { bn: 'বাসে গন্তব্যে', en: 'Bus to destination' }
};

const DIRECT_LABEL = {
	bus: { bn: 'বাসে সরাসরি', en: 'Direct by Bus' },
	cng: { bn: 'সিএনজিতে সরাসরি', en: 'Direct by CNG' },
	rickshaw: { bn: 'রিকশায় সরাসরি', en: 'Direct by Rickshaw' },
	bike: { bn: 'বাইকে সরাসরি', en: 'Direct by Bike' },
	walk: { bn: 'হেঁটে গন্তব্যে', en: 'On foot' }
};

function accessMinutes(km, mode) {
	const speed = mode === 'rickshaw' ? MODE_SPEED_KMH.rickshaw : mode === 'bus' ? MODE_SPEED_KMH.bus : WALKING_SPEED_KMH;
	return (km / speed) * 60;
}

function withP90(mode, p50) {
	const ratio = P90_RATIO[mode] ?? 1.3;
	return Math.round(p50 * ratio);
}

function round1(value) {
	return Math.round(value * 10) / 10;
}

// Real distance along a real MRT-6 station path
function sumPathKm(points) {
	let total = 0;
	for (let i = 1; i < points.length; i++) {
		total += distance(
			{ lat: points[i - 1][0], lng: points[i - 1][1] },
			{ lat: points[i][0], lng: points[i][1] }
		);
	}

	return total;
}

// Builds a Metro-based multi-modal option with specified access and egress modes
async function buildMetroVariant(graph, origin, destination, fromMode, toMode, variantId, fareRules) {
	const fromStation = nearestMetroStation(graph, origin, distance);
	const toStation = nearestMetroStation(graph, destination, distance);

	if (!fromStation || !toStation || fromStation.nodeId === toStation.nodeId) {
		return null;
	}

	// Maximum access radius
	const maxRadius = fromMode === 'bus' || toMode === 'bus' ? METRO_ACCESS_RADIUS_KM * 2 : METRO_ACCESS_RADIUS_KM;
	if (fromStation.km > maxRadius || toStation.km > maxRadius) {
		return null;
	}

	const path = metroPath(graph, fromStation.nodeId, toStation.nodeId);
	if (!path) {
		return null;
	}

	// Rounded leg by leg, so that the legs on screen add up to the total.
	const fromAccessMin = Math.round(accessMinutes(fromStation.km, fromMode) + (fromMode === 'bus' ? MODE_WAIT_MINUTES.bus : fromMode === 'rickshaw' ? 2 : 0));
	const toAccessMin = Math.round(accessMinutes(toStation.km, toMode));
	const rideMin = Math.round(path.minutes + MODE_WAIT_MINUTES.metro);

	const p50 = fromAccessMin + rideMin + toAccessMin;

	const metroPts = [[fromStation.coords.lat, fromStation.coords.lng]];
	for (const edge of path.edges) {
		const node = graph.nodes.get(edge.to);
		const lat = Number(node?.metadata?.lat);
		const lng = Number(node?.metadata?.lng);
		if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
			metroPts.push([lat, lng]);
		}
	}

	const metroDistanceKm = sumPathKm(metroPts);
	const metroLegFare = calculateMetroFare(metroDistanceKm, path.fareTaka, fareRules);

	let fromAccessFare = 0;
	if (fromMode === 'bus') {
		fromAccessFare = calculateBusFare(fromStation.km, fareRules);
	} else if (fromMode === 'rickshaw') {
		fromAccessFare = calculateRickshawFare(fromStation.km, fareRules);
	}

	let toAccessFare = 0;
	if (toMode === 'bus') {
		toAccessFare = calculateBusFare(toStation.km, fareRules);
	} else if (toMode === 'rickshaw') {
		toAccessFare = calculateRickshawFare(toStation.km, fareRules);
	}

	const [fromAccessOsrm, toAccessOsrm] = await Promise.all([
		fetchOsrmRoute(fromMode, origin, fromStation.coords),
		fetchOsrmRoute(toMode, toStation.coords, destination)
	]);

	const totalDistanceKm = round1(
		(fromAccessOsrm?.distanceKm ?? fromStation.km) +
		metroDistanceKm +
		(toAccessOsrm?.distanceKm ?? toStation.km)
	);

	const totalFare = fromAccessFare + metroLegFare + toAccessFare;

	return {
		id: variantId,
		p50,
		p90: withP90('metro', p50),
		fare: totalFare,
		distanceKm: totalDistanceKm,
		segments: [
			{
				mode: fromMode,
				min: fromAccessMin,
				fare: fromAccessFare,
				label: ACCESS_LABEL[fromMode] || { bn: `${fromMode}-এ স্টেশনে`, en: `${fromMode} to station` },
				pts: fromAccessOsrm?.geometry || [[origin.lat, origin.lng], [fromStation.coords.lat, fromStation.coords.lng]]
			},
			{
				mode: 'metro',
				min: rideMin,
				fare: metroLegFare,
				label: { bn: 'মেট্রোতে গন্তব্যের স্টেশনে', en: 'Metro to destination station' },
				pts: metroPts
			},
			{
				mode: toMode,
				min: toAccessMin,
				fare: toAccessFare,
				label: EGRESS_LABEL[toMode] || { bn: `${toMode}-এ গন্তব্যে`, en: `${toMode} to destination` },
				pts: toAccessOsrm?.geometry || [[toStation.coords.lat, toStation.coords.lng], [destination.lat, destination.lng]]
			}
		]
	};
}

// The metro as it is when this trip's traveller reaches the platform. With an
// arrival time the trip starts p90 minutes before it (departure is always
// chosen against p90), but never in the past.
function metroStateFor(option, { now, arriveBy }) {
	const latestStart = arriveBy ? new Date(arriveBy).getTime() - option.p90 * 60_000 : now.getTime();
	const start = Math.max(now.getTime(), latestStart);
	return getModeState('metro', 'clear', new Date(start + option.segments[0].min * 60_000));
}

// Leaves out metro trips that would find the station closed. Trips that only
// some riders can make (pass holders, no ticket sales) stay, with the reason.
function applyMetroHours(options, times) {
	const open = [];
	const notices = new Map();

	for (const option of options) {
		if (!option.segments.some((segment) => segment.mode === 'metro')) {
			open.push(option);
			continue;
		}

		const { state, reason } = metroStateFor(option, times);
		if (state === 2) {
			notices.set(reason.en, reason);
		} else {
			open.push(state === 0 ? option : { ...option, notice: reason });
		}
	}

	return { open, notices: [...notices.values()] };
}

// Direct single-mode road route
async function buildDirectOption(mode, origin, destination, fareRules) {
	const osrm = await fetchOsrmRoute(mode, origin, destination);
	if (!osrm) {
		return null;
	}

	const rideMin = (osrm.distanceKm / MODE_SPEED_KMH[mode]) * 60;
	const p50 = Math.round(rideMin + MODE_WAIT_MINUTES[mode]);

	let fare = null;
	if (mode === 'bus') {
		fare = calculateBusFare(osrm.distanceKm, fareRules);
	} else if (mode === 'cng') {
		fare = calculateCngFare(osrm.distanceKm, fareRules);
	} else if (mode === 'rickshaw') {
		fare = calculateRickshawFare(osrm.distanceKm, fareRules);
	} else if (mode === 'walk') {
		fare = 0;
	}

	return {
		id: `direct_${mode}`,
		p50,
		p90: withP90(mode, p50),
		fare,
		distanceKm: round1(osrm.distanceKm),
		segments: [
			{
				mode,
				min: p50,
				fare,
				label: DIRECT_LABEL[mode] || { bn: `${mode}-এ`, en: `By ${mode}` },
				pts: osrm.geometry
			}
		]
	};
}

export async function computeDynamicRouteOptions({
	originLat,
	originLng,
	destinationLat,
	destinationLng,
	preference = PREFERENCES.FASTEST,
	allowedModes = ['metro', 'bus', 'rickshaw', 'cng', 'walk'],
	arriveBy = null,
	now = new Date()
}) {
	const [graph, fareRules] = await Promise.all([
		ensureGraphCache(),
		getFareRules()
	]);
	const origin = { lat: originLat, lng: originLng };
	const destination = { lat: destinationLat, lng: destinationLng };

	const allowedModesSet = new Set(
		Array.isArray(allowedModes) && allowedModes.length > 0
			? allowedModes
			: ['metro', 'bus', 'rickshaw', 'cng', 'walk']
	);

	const directDistanceKm = distance(origin, destination);
	const candidatePromises = [];

	// 1. Metro Multi-Modal Combinations
	if (allowedModesSet.has('metro')) {
		// Walking access + egress (Walk -> Metro -> Walk)
		if (allowedModesSet.has('walk')) {
			candidatePromises.push(
				buildMetroVariant(graph, origin, destination, 'walk', 'walk', 'metro_walk', fareRules)
			);
		}

		// Rickshaw access + egress (Rickshaw -> Metro -> Rickshaw)
		if (allowedModesSet.has('rickshaw')) {
			candidatePromises.push(
				buildMetroVariant(
					graph,
					origin,
					destination,
					'rickshaw',
					allowedModesSet.has('walk') ? 'walk' : 'rickshaw',
					'metro_rickshaw',
					fareRules
				)
			);
		}

		// Bus to Metro connection (Bus -> Metro -> Walk/Rickshaw)
		if (allowedModesSet.has('bus') && directDistanceKm > 2.5) {
			const egressMode = allowedModesSet.has('walk') ? 'walk' : allowedModesSet.has('rickshaw') ? 'rickshaw' : 'bus';
			candidatePromises.push(
				buildMetroVariant(graph, origin, destination, 'bus', egressMode, 'bus_metro', fareRules)
			);
		}
	}

	// 2. Direct Road Options
	const directModes = ['bus', 'cng', 'rickshaw', 'bike', 'walk'];
	for (const mode of directModes) {
		if (allowedModesSet.has(mode)) {
			// Skip pure walk if distance is excessively far (> 4 km) unless walk is the only allowed mode
			if (mode === 'walk' && directDistanceKm > 4 && allowedModesSet.size > 1) {
				continue;
			}
			candidatePromises.push(buildDirectOption(mode, origin, destination, fareRules));
		}
	}

	const rawResults = await Promise.all(candidatePromises);
	const { open, notices } = applyMetroHours(rawResults.filter(Boolean), { now, arriveBy });

	// 3. Rank options using the preference scoring layer
	const rankedOptions = rankRoutesByPreference(open, preference);

	return {
		preference,
		options: rankedOptions,
		notices
	};
}

