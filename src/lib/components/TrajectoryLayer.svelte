<script lang="ts">
	import { onDestroy } from 'svelte';
	import { browser } from '$app/environment';
	import type { Map as LeafletMap } from 'leaflet';

	let {
		map,
		trajectories,
		launchLat,
		launchLon,
	}: {
		map: LeafletMap | null;
		trajectories: [number, number, number][][];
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
		if (!browser || !map || !trajectories.length) return;

		const L = await import('leaflet').then((m) => m.default ?? (m as any));

		if (layerGroup) {
			map.removeLayer(layerGroup);
		}

		layerGroup = L.layerGroup().addTo(map);

		// Show up to 20 trajectories to avoid visual clutter
		const subset = trajectories.slice(0, 20);

		for (const traj of subset) {
			const latlngs = traj.map(([x, y]) =>
				offsetToCoords(launchLat, launchLon, x, y),
			);

			L.polyline(latlngs, {
				color: '#3b82f6',
				weight: 1,
				opacity: 0.3,
				renderer: L.canvas(),
			}).addTo(layerGroup);
		}
	}

	$effect(() => {
		if (map && trajectories) render();
	});

	onDestroy(() => {
		if (layerGroup && map) {
			map.removeLayer(layerGroup);
		}
	});
</script>
