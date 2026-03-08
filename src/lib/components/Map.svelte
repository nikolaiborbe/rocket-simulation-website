<script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/environment';
	import 'leaflet/dist/leaflet.css';
	import type { Map as LeafletMap, Marker } from 'leaflet';

	let {
		mapInstance = $bindable(),
		launchLat = 63.786667,
		launchLon = 9.363056,
	}: {
		mapInstance?: LeafletMap | null;
		launchLat?: number;
		launchLon?: number;
	} = $props();

	let launchMarker: Marker | null = null;

	$effect(() => {
		if (mapInstance && launchMarker) {
			mapInstance.setView([launchLat, launchLon], mapInstance.getZoom());
			launchMarker.setLatLng([launchLat, launchLon]);
		}
	});

	onMount(async () => {
		if (!browser) return;

		const L = await import('leaflet').then((m) => m.default ?? (m as any));

		const map = L.map('mc-map').setView([launchLat, launchLon], 13);

		L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
			attribution: '&copy; OpenStreetMap contributors',
		}).addTo(map);

		// Launch site marker
		const blueDotIcon = L.divIcon({
			className: '',
			html: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16">
				<circle cx="8" cy="8" r="6" fill="#3388ff" stroke="#fff" stroke-width="2"/>
			</svg>`,
			iconSize: [16, 16],
			iconAnchor: [8, 8],
			popupAnchor: [0, -8],
		});

		launchMarker = L.marker([launchLat, launchLon], { icon: blueDotIcon })
			.addTo(map)
			.bindPopup('Launch site');

		mapInstance = map;

		window.addEventListener('resize', () => map.invalidateSize());
	});
</script>

<div id="mc-map" class="w-full h-full"></div>

<style>
	#mc-map {
		min-height: 400px;
	}
</style>
