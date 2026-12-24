import { useEffect, useMemo, useRef, useState } from 'react';
import '../styles/tokens.css';
import { createRoute, getGraphSnapshot, simulateRoute } from '../services/route.service.js';
import { getCondition } from '../services/condition.service.js';
import { formatTime } from '../utils/format.js';
import { nearestStation } from '../utils/geo.js';
import { RouteNotices, RouteOptionsTable } from './RouteOptionsTable.jsx';
import { useLanguage } from '../state/LanguageContext.jsx';
import { useTheme } from '../state/ThemeContext.jsx';
import { useTrip } from '../state/TripContext.jsx';
import { t, formatClock } from './map/text.js';
import { ESRI_URLS, COLOUR_BY_THEME, pinIcon } from './map/mapStyle.js';
import { buildArriveByOptions } from './map/arriveBy.js';
import { reverseGeocode } from '../services/geocode.service.js';
import { WeatherNow } from './map/WeatherNow.jsx';
import { EndpointFields } from './map/EndpointFields.jsx';
import { RouteMap } from './map/RouteMap.jsx';
import { RouteSimulation } from './map/RouteSimulation.jsx';
import { RouteSummary } from './map/RouteSummary.jsx';
import { RoutePreferences } from './map/RoutePreferences.jsx';

const ACCESS_WALK_LIMIT_KM = 0.9; export function EzzGoMap() {
	const { lang } = useLanguage();
	const { theme } = useTheme();
	const COLOUR = COLOUR_BY_THEME[theme];
	const esriUrls = ESRI_URLS[theme];
	const pinIconA = useMemo(() => pinIcon(COLOUR.cream, COLOUR.ground2), [COLOUR.cream, COLOUR.ground2]);
	const pinIconB = useMemo(() => pinIcon(COLOUR.stamp, COLOUR.ground2), [COLOUR.stamp, COLOUR.ground2]);
	const [stations, setStations] = useState([]);
	const [stationsError, setStationsError] = useState(null);
	// Shared with Live and Belt (TripContext) so a point picked on one screen
	// carries over to the others, and survives navigating away and back.
	const { origin, setOrigin, destination, setDestination } = useTrip();
	const endpoints = useMemo(() => ({ A: origin, B: destination }), [origin, destination]);
	function setEndpoints(updater) {
		const current = { A: origin, B: destination };
		const next = typeof updater === 'function' ? updater(current) : updater;
		if (next.A !== current.A) {
			setOrigin(next.A);
		}
		if (next.B !== current.B) {
			setDestination(next.B);
		}
	}
	const [armed, setArmed] = useState(null); // 'A' | 'B' | null — which endpoint a map tap targets
	const [preference, setPreference] = useState('fastest');
	const [allowedModes, setAllowedModes] = useState(['metro', 'bus', 'rickshaw', 'cng', 'walk']);
	const [routeOptions, setRouteOptions] = useState([]);
	const [routeNotices, setRouteNotices] = useState([]);
	const [routeError, setRouteError] = useState(null);
	const loadedTripRef = useRef(null);
	const [routeLoading, setRouteLoading] = useState(false);
	const [selectedOptionId, setSelectedOptionId] = useState('metro');
	const [arriveByOptions] = useState(() => buildArriveByOptions(new Date()));
	const [arriveByIndex, setArriveByIndex] = useState(1);
	const [simulation, setSimulation] = useState(null);
	const [simLoading, setSimLoading] = useState(false);
	const [simError, setSimError] = useState(null);
	const [simStep, setSimStep] = useState(0);
	const [simPlaying, setSimPlaying] = useState(false);
	const [weather, setWeather] = useState(null);
	const [clockNow, setClockNow] = useState(() => new Date());
	const geoRequestedRef = useRef(false);
	const stationsRef = useRef(stations);
	const endpointsRef = useRef(endpoints);

	function toggleAllowedMode(modeId) {
		setAllowedModes((current) => {
			if (current.includes(modeId)) {
				if (current.length <= 1) {
					return current; // keep at least 1 mode active
				}
				return current.filter((m) => m !== modeId);
			}
			return [...current, modeId];
		});
	}

	useEffect(() => {
		stationsRef.current = stations;
	}, [stations]);

	useEffect(() => {
		endpointsRef.current = endpoints;
	}, [endpoints]);

	useEffect(() => {
		getGraphSnapshot()
			.then((snapshot) => {
				const list = (snapshot.nodes || [])
					.filter((node) => node.metadata?.type === 'metro_station')
					.map((node) => ({
						id: node.id,
						nameBn: node.metadata.nameBn,
						nameEn: node.metadata.nameEn,
						lat: node.metadata.lat,
						lng: node.metadata.lng
					}));
				setStations(list);
			})
			.catch((err) => setStationsError(err.message));
	}, []);

	// Real live reading (Open-Meteo, via the backend's weather cache) — not
	// a placeholder. Fetched once per visit; the backend's own TTL keeps it
	// fresh enough without this screen needing to poll.
	useEffect(() => {
		getCondition()
			.then((data) =>
				setWeather({
					condition: data.condition,
					temperatureC: data.temperatureC,
					feelsLikeC: data.feelsLikeC,
					heatCondition: data.heatCondition
				})
			)
			.catch(() => {});
	}, []);

	// A real ticking clock, not a value frozen at mount — the whole point of
	// a "live" watch is that the seconds actually move.
	useEffect(() => {
		const id = setInterval(() => setClockNow(new Date()), 1000);
		return () => clearInterval(id);
	}, []);

	const originPoint = endpoints.A;
	const destinationPoint = endpoints.B;

	const arriveBy = arriveByOptions[arriveByIndex];

	// Fresh /route request every time endpoints, preference, allowed modes or
	// the arrival time change. A new arrival time for the same trip keeps the
	// options on screen while it loads, and the picked one selected unless
	// not everybody can make that trip any more (it now carries a notice).
	useEffect(() => {
		if (!originPoint || !destinationPoint) {
			loadedTripRef.current = null;
			setRouteOptions([]);
			setRouteNotices([]);
			setRouteError(null);
			return undefined;
		}

		let cancelled = false;
		const trip = JSON.stringify([originPoint.lat, originPoint.lng, destinationPoint.lat, destinationPoint.lng, preference, allowedModes]);
		const sameTrip = loadedTripRef.current === trip;
		setRouteLoading(!sameTrip);
		setRouteError(null);

		createRoute({
			originLat: originPoint.lat,
			originLng: originPoint.lng,
			destinationLat: destinationPoint.lat,
			destinationLng: destinationPoint.lng,
			originLabel: originPoint.label,
			destinationLabel: destinationPoint.label,
			preference,
			allowedModes,
			arriveBy: arriveBy.toISOString()
		})
			.then((result) => {
				if (cancelled) {
					return;
				}

				const nextOptions = result.options || [];
				loadedTripRef.current = trip;
				setRouteOptions(nextOptions);
				setRouteNotices(result.notices || []);
				// Automatically select the top recommended option
				if (nextOptions.length > 0) {
					setSelectedOptionId((current) =>
						sameTrip && nextOptions.some((option) => option.id === current && !option.notice) ? current : nextOptions[0].id
					);
				}
			})
			.catch((err) => {
				if (!cancelled) {
					setRouteError(err.message);
				}
			})
			.finally(() => {
				if (!cancelled) {
					setRouteLoading(false);
				}
			});

		return () => {
			cancelled = true;
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [originPoint?.lat, originPoint?.lng, destinationPoint?.lat, destinationPoint?.lng, preference, allowedModes, arriveBy]);

	// A stale simulation trace from a previous origin/destination shouldn't
	// keep animating (or keep claiming to be "done") once the query changes.
	useEffect(() => {
		setSimulation(null);
		setSimStep(0);
		setSimPlaying(false);
		setSimError(null);
	}, [originPoint?.lat, originPoint?.lng, destinationPoint?.lat, destinationPoint?.lng]);

	// Steps through the recorded trace on a timer while playing — this is a
	// replay of the real search astarMetroPath() already ran server-side,
	// not a live re-run, so the pacing here is purely presentational.
	useEffect(() => {
		if (!simPlaying || !simulation) {
			return undefined;
		}

		const id = setInterval(() => {
			setSimStep((current) => {
				if (current >= simulation.trace.length - 1) {
					setSimPlaying(false);
					return current;
				}

				return current + 1;
			});
		}, 450);

		return () => clearInterval(id);
	}, [simPlaying, simulation]);

	async function handleSimulate() {
		if (!originPoint || !destinationPoint) {
			return;
		}

		setSimLoading(true);
		setSimError(null);
		setSimulation(null);
		setSimStep(0);
		setSimPlaying(false);

		try {
			const result = await simulateRoute({
				originLat: originPoint.lat,
				originLng: originPoint.lng,
				destinationLat: destinationPoint.lat,
				destinationLng: destinationPoint.lng
			});

			if (!result.possible) {
				setSimError(t('এই দুই জায়গার মধ্যে মেট্রো সিমুলেশন সম্ভব না', 'Metro simulation not possible for these two points', lang));
			} else {
				setSimulation(result);
				setSimPlaying(true);
			}
		} catch (err) {
			setSimError(err.message);
		} finally {
			setSimLoading(false);
		}
	}

	function resolveEndpoint(endpointId, point, label, { onlyIfEmpty = false, nodeId = null } = {}) {
		// Decided from the ref (always current, unlike a variable mutated
		// inside the setEndpoints updater below — React doesn't guarantee
		// that updater runs synchronously, so reading a flag it set right
		// after calling setEndpoints is not reliable).
		if (onlyIfEmpty && endpointsRef.current[endpointId]) {
			return;
		}

		setEndpoints((current) => {
			if (onlyIfEmpty && current[endpointId]) {
				return current;
			}

			const resolved = nearestStation(point, stationsRef.current);
			const accessKm = resolved ? resolved.km : null;
			const fallbackLabel = resolved
				? `${t('কাছে', 'Near', lang)}: ${t(resolved.station.nameBn, resolved.station.nameEn, lang)}`
				: `${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}`;

			return {
				...current,
				[endpointId]: {
					label: label || fallbackLabel,
					lat: point.lat,
					lng: point.lng,
					// Only set when the pick itself IS a real station (passed through
					// from LocationSearchField's local-station match) — not inferred
					// from nearestStation, which can be up to METRO_ACCESS_RADIUS_KM
					// away and isn't the same as "this point is that station."
					nodeId,
					nearestStation: resolved?.station || null,
					accessKm,
					accessMode: accessKm !== null && accessKm > ACCESS_WALK_LIMIT_KM ? 'rickshaw' : 'walk'
				}
			};
		});
		setArmed(null);

		// No caller-supplied label (geolocation, map-tap, drag) — upgrade the
		// synchronous fallback (nearest-station or raw coordinates) to a real
		// street address once reverse geocoding resolves, but only if this
		// endpoint hasn't since moved on to a different point.
		if (!label) {
			reverseGeocode(point.lat, point.lng).then((address) => {
				if (!address) {
					return;
				}

				setEndpoints((current) => {
					const existing = current[endpointId];
					if (!existing || existing.lat !== point.lat || existing.lng !== point.lng) {
						return current;
					}

					return { ...current, [endpointId]: { ...existing, label: address } };
				});
			});
		}
	}

	// Auto-fill "From" from the device's location, once per visit. Fires
	// immediately on mount rather than waiting for the station list (which
	// may never arrive if the backend's real graph is unavailable) —
	// stationsRef always holds the latest station list, however late it
	// loads, so the fallback label can still name the nearest real station
	// whenever the geolocation callback actually resolves. Never overwrites
	// a manual pick: if the user already tapped/searched/dragged "From"
	// before this resolves, onlyIfEmpty leaves it alone.
	useEffect(() => {
		if (geoRequestedRef.current || !('geolocation' in navigator)) {
			return;
		}

		geoRequestedRef.current = true;
		navigator.geolocation.getCurrentPosition(
			(position) => {
				resolveEndpoint(
					'A',
					{ lat: position.coords.latitude, lng: position.coords.longitude },
					null,
					{ onlyIfEmpty: true }
				);
			},
			() => {}, // denied or unavailable — the user can still pick "From" manually
			{ enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
		);
	}, []);

	function handleStationPick(station) {
		const targetEndpoint = armed || (!endpoints.A ? 'A' : 'B');
		resolveEndpoint(targetEndpoint, { lat: station.lat, lng: station.lng }, t(station.nameBn, station.nameEn, lang), { nodeId: station.id });
	}

	function handleMapPick(point) {
		const targetEndpoint = armed || (!endpoints.A ? 'A' : 'B');
		resolveEndpoint(targetEndpoint, point, null);
	}

	function handleDrag(endpointId, event) {
		const { lat, lng } = event.target.getLatLng();
		resolveEndpoint(endpointId, { lat, lng }, null);
	}

	const selectedOption = routeOptions.find((option) => option.id === selectedOptionId) || routeOptions[0] || null;
	const hasMetroOption = routeOptions.some((option) => option.id?.includes('metro') || option.segments?.some((s) => s.mode === 'metro'));
	const currentSimStep = simulation?.trace[simStep] || null;
	const simDone = simulation ? simStep >= simulation.trace.length - 1 : false;

	// Per-station colour for the current point in playback: 'frontier'
	// (queued, not yet expanded) or 'visited' (expanded) from the real
	// trace up to this step, then every station on the final path once
	// playback reaches the end — not a fixed "the path was X" overlay
	// shown from the start.
	const simStateByStation = useMemo(() => {
		if (!simulation) {
			return {};
		}

		const map = {};
		for (let i = 0; i <= simStep && i < simulation.trace.length; i++) {
			const step = simulation.trace[i];
			if (step.action === 'visit' || map[step.key] !== 'visited') {
				map[step.key] = step.action === 'visit' ? 'visited' : 'frontier';
			}
		}

		if (simDone) {
			for (const stationId of simulation.path) {
				map[stationId] = 'path';
			}
		}

		return map;
	}, [simulation, simStep, simDone]);

	const departureDate = useMemo(() => {
		if (!selectedOption) {
			return null;
		}

		const date = new Date(arriveBy);
		date.setMinutes(date.getMinutes() - selectedOption.p90);
		return date;
	}, [selectedOption, arriveBy]);

	return (
		<section style={{ background: 'var(--ground)', padding: '32px 0', minHeight: '100vh', color: 'var(--cream)' }}>
			<div className="map-wrap">
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 20 }}>
					<div>
						<h1 className="t-brand">EZZ GO</h1>
						<p className="t-label">{t('জ্যাম লাগার আগেই', 'Out before the jam', lang)}</p>
					</div>

					{weather ? (
						<WeatherNow lang={lang} weather={weather} />
					) : null}
				</div>

				<div className="rule-double" style={{ margin: '16px 0' }} />

				<div className="map-grid">
				<EndpointFields
					armed={armed}
					endpoints={endpoints}
					lang={lang}
					resolveEndpoint={resolveEndpoint}
					setArmed={setArmed}
					stations={stations}
					stationsError={stationsError}
				/>

				<div className="map-grid-map">
				<div className="rule-solid" />
				<div style={{ display: 'flex', alignItems: 'baseline', gap: 8, margin: '10px 0 6px' }}>
					<span className="live-dot" />
					<span className="t-label">{t('লাইভ সময়', 'Live time', lang)}</span>
					<span className="t-num" style={{ fontSize: 18 }}>{formatClock(clockNow, lang)}</span>
				</div>
				<RouteMap
					armed={armed}
					COLOUR={COLOUR}
					destinationPoint={destinationPoint}
					endpoints={endpoints}
					esriUrls={esriUrls}
					handleDrag={handleDrag}
					handleMapPick={handleMapPick}
					handleStationPick={handleStationPick}
					lang={lang}
					originPoint={originPoint}
					pinIconA={pinIconA}
					pinIconB={pinIconB}
					selectedOption={selectedOption}
					simStateByStation={simStateByStation}
					stations={stations}
					theme={theme}
				/>

				{hasMetroOption ? (
					<RouteSimulation
						currentSimStep={currentSimStep}
						handleSimulate={handleSimulate}
						lang={lang}
						setSimPlaying={setSimPlaying}
						setSimStep={setSimStep}
						setSimulation={setSimulation}
						simDone={simDone}
						simError={simError}
						simLoading={simLoading}
						simPlaying={simPlaying}
						simStep={simStep}
						simulation={simulation}
						stations={stations}
					/>
				) : null}

				{selectedOption ? (
					<RouteSummary lang={lang} selectedOption={selectedOption} />
				) : null}
				</div>

				<div className="map-grid-ticket">
				<div className="rule-solid" style={{ marginBottom: 20 }} />

				{/* Preference & Allowed Modes Control Panel */}
				<RoutePreferences
					allowedModes={allowedModes}
					lang={lang}
					preference={preference}
					setPreference={setPreference}
					toggleAllowedMode={toggleAllowedMode}
				/>

				{originPoint && destinationPoint && !routeLoading ? (
					<RouteNotices notices={routeNotices} lang={lang} />
				) : null}

				{!originPoint || !destinationPoint ? (
					<p className="t-body" style={{ color: 'var(--c70)' }}>
						{t('যাত্রা দেখতে দুটো জায়গাই বেছে নিন', 'Pick both "From" and "To" to see a route', lang)}
					</p>
				) : routeLoading ? (
					<p className="t-body">…</p>
				) : routeError ? (
					<p className="t-body" style={{ color: 'var(--stamp)' }}>{routeError}</p>
				) : routeOptions.length === 0 ? (
					<p className="t-body" style={{ color: 'var(--c70)' }}>
						{t('নির্বাচিত বাহন ও পছন্দের মধ্যে কোনো রুট পাওয়া যায়নি। অন্য বাহন নির্বাচন করে চেষ্টা করুন।', 'No route found matching these modes and preference. Try selecting more transport modes.', lang)}
					</p>
				) : selectedOption ? (
					<>
						<div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
							<div className="stamp">
								<p className="t-label">{t('ছাড়ার সময়', 'Leave by', lang)}</p>
								<p className="t-place">{departureDate ? formatTime(departureDate, lang) : '—'}</p>
							</div>

							<div style={{ display: 'flex', gap: 8 }}>
								{arriveByOptions.map((chipDate, index) => {
									const isSelected = index === arriveByIndex;

									return (
										<button
											key={chipDate.getTime()}
											type="button"
											onClick={() => setArriveByIndex(index)}
											className="chip"
											aria-pressed={isSelected}
											style={{ display: 'flex', alignItems: 'center', gap: 6 }}
										>
											<span className={`punch${isSelected ? ' punch--selected' : ''}`} />
											<span className="t-num" style={{ fontSize: 14 }}>{formatTime(chipDate, lang)}</span>
										</button>
									);
								})}
							</div>
						</div>

						<RouteOptionsTable
							options={routeOptions}
							lang={lang}
							punchedId={selectedOptionId}
							onPunch={setSelectedOptionId}
							recommendationReason={routeOptions.find((opt) => opt.isRecommended)?.recommendationReason}
						/>
					</>
				) : (
					<p className="t-body">…</p>
				)}
				</div>
				</div>
			</div>
		</section>
	);
}
