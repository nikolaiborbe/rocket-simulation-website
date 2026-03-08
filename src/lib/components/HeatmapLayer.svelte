<script lang="ts">
	import { onDestroy } from 'svelte';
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

	let heatLayer: any = null;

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

		// Dynamic import of leaflet.heat
		try {
			await import('leaflet.heat');
		} catch {
			console.warn('leaflet.heat not available, skipping heatmap');
			return;
		}

		if (heatLayer) {
			map.removeLayer(heatLayer);
		}

		const heatData = landingPoints.map(([x, y]) => {
			const [lat, lon] = offsetToCoords(launchLat, launchLon, x, y);
			return [lat, lon, 1.0] as [number, number, number];
		});

		heatLayer = (L as any).heatLayer(heatData, {
			radius: 15,
			blur: 20,
			maxZoom: 17,
			gradient: {
				0.2: '#0000ff',
				0.4: '#00ffff',
				0.6: '#00ff00',
				0.8: '#ffff00',
				1.0: '#ff0000',
			},
		}).addTo(map);
	}

	$effect(() => {
		if (map && landingPoints) render();
	});

	onDestroy(() => {
		if (heatLayer && map) {
			map.removeLayer(heatLayer);
		}
	});
</script>
