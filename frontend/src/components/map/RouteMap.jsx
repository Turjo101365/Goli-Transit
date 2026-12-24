import { CircleMarker, MapContainer, Marker, Polyline, Popup, TileLayer } from 'react-leaflet';
import { DHAKA_CENTER, getModeLineStyle } from './mapStyle.js';
import { FitBoundsHandler, MapClickHandler } from './MapHandlers.jsx';
import { t } from './text.js';

/** The map with stations, route and pins. */
export function RouteMap({
	armed,
	COLOUR,
	destinationPoint,
	endpoints,
	esriUrls,
	handleDrag,
	handleMapPick,
	handleStationPick,
	lang,
	originPoint,
	pinIconA,
	pinIconB,
	selectedOption,
	simStateByStation,
	stations,
	theme,
}) {
	return (
		<div className="map-frame">
			<MapContainer center={DHAKA_CENTER} zoom={12} scrollWheelZoom style={{ width: '100%', height: '100%' }}>
				<TileLayer attribution="Tiles &copy; Esri" url={esriUrls.base} />
				<TileLayer url={esriUrls.reference} />

				<MapClickHandler armed={armed} onPick={handleMapPick} />
				<FitBoundsHandler
					selectedOption={selectedOption}
					originLat={originPoint?.lat ?? null}
					originLng={originPoint?.lng ?? null}
					destLat={destinationPoint?.lat ?? null}
					destLng={destinationPoint?.lng ?? null}
				/>

				{stations.map((station) => {
					const simState = simStateByStation[station.id];
					const simFill = { frontier: '#E0B028', visited: COLOUR.metro, path: COLOUR.stamp }[simState];

					return (
						<CircleMarker
							key={station.id}
							center={[station.lat, station.lng]}
							radius={simState === 'path' ? 6 : simState ? 5 : 4}
							eventHandlers={{
								click: () => handleStationPick(station)
							}}
							pathOptions={{
								color: simState === 'path' ? COLOUR.stamp : COLOUR.metro,
								weight: simState === 'path' ? 2.5 : 1.5,
								fillColor: simFill || COLOUR.ground2,
								fillOpacity: 1
							}}
						>
							<Popup>
								<div style={{ textAlign: 'center', padding: '4px 6px' }}>
									<b style={{ color: 'var(--metro)' }}>{t(station.nameBn, station.nameEn, lang)}</b>
									<p style={{ margin: '4px 0 0', fontSize: 11, color: 'var(--c70)' }}>
										{t('ক্লিক করে শুরু বা শেষ হিসেবে নিন', 'Click to set as From or To', lang)}
									</p>
								</div>
							</Popup>
						</CircleMarker>
					);
				})}

				{selectedOption?.segments.map((segment, index) => (
					<Polyline
						key={`${selectedOption.id}-${segment.mode}-${index}`}
						positions={segment.pts}
						pathOptions={getModeLineStyle(segment.mode, theme)}
					/>
				))}

				{endpoints.A ? (
					<Marker
						position={[endpoints.A.lat, endpoints.A.lng]}
						icon={pinIconA}
						draggable
						eventHandlers={{ dragend: (event) => handleDrag('A', event) }}
					>
						<Popup>
							<div style={{ padding: '2px 6px' }}>
								<b>{t('শুরুর স্থান (From)', 'Starting Point (From)', lang)}:</b><br />
								{endpoints.A.label}
							</div>
						</Popup>
					</Marker>
				) : null}
				{endpoints.B ? (
					<Marker
						position={[endpoints.B.lat, endpoints.B.lng]}
						icon={pinIconB}
						draggable
						eventHandlers={{ dragend: (event) => handleDrag('B', event) }}
					>
						<Popup>
							<div style={{ padding: '2px 6px' }}>
								<b>{t('গন্তব্য (To)', 'Destination (To)', lang)}:</b><br />
								{endpoints.B.label}
							</div>
						</Popup>
					</Marker>
				) : null}
			</MapContainer>
		</div>
	);
}
