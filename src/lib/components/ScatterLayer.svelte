<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { browser } from '$app/environment';
	import type { Map as LeafletMap } from 'leaflet';

	let {
		map,
		landingPoints,
		launchLat,
		launchLon,
	}: {
		map: LeafletMap | null;
		landingPoints: [number, number][];
		launchLat: number;
		launchLon: number;
	} = $props();

	let layerGroup: any = null;

	function offsetToCoords(
		oriLat: number,
		oriLon: number,
		offsetX: number,
		offsetY: number,
	): [number, number] {
		const R = 6371e3;
		const lat = oriLat + (offsetY / R) * (180 / Math.PI);
		const lon =
			oriLon + ((offsetX / R) * (180 / Math.PI)) / Math.cos((oriLat * Math.PI) / 180);
		return [lat, lon];
	}

	async function render() {
		if (!browser || !map || !landingPoints.length) return;

		const L = await import('leaflet').then((m) => m.default ?? (m as any));

		if (layerGroup) {
			map.removeLayer(layerGroup);
		}

		layerGroup = L.layerGroup().addTo(map);

		for (const [x, y] of landingPoints) {
			const [lat, lon] = offsetToCoords(launchLat, launchLon, x, y);
			L.circleMarker([lat, lon], {
				radius: 2,
				color: '#d00',
				fillColor: '#d00',
				fillOpacity: 0.4,
				weight: 0,
			}).addTo(layerGroup);
		}
	}

	$effect(() => {
		if (map && landingPoints) render();
	});

	onDestroy(() => {
		if (layerGroup && map) {
			map.removeLayer(layerGroup);
		}
	});
</script>
