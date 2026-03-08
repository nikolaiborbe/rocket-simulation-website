<script lang="ts">
	import { onDestroy } from 'svelte';
	import { browser } from '$app/environment';
	import type { Map as LeafletMap } from 'leaflet';
	import type { EllipseData } from '$lib/types';

	let {
		map,
		ellipses,
		launchLat,
		launchLon,
	}: {
		map: LeafletMap | null;
		ellipses: EllipseData[];
		launchLat: number;
		launchLon: number;
	} = $props();

	let layerGroup: any = null;

	const COLORS = ['#22c55e', '#eab308', '#ef4444']; // 1sigma green, 2sigma yellow, 3sigma red
	const LABELS = ['1\u03C3', '2\u03C3', '3\u03C3'];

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

	function generateEllipsePoints(
		ellipse: EllipseData,
		numPoints: number = 64,
	): [number, number][] {
		const points: [number, number][] = [];
		const angleRad = (ellipse.angle_deg * Math.PI) / 180;

		for (let i = 0; i <= numPoints; i++) {
			const theta = (2 * Math.PI * i) / numPoints;
			const x = ellipse.semi_major * Math.cos(theta);
			const y = ellipse.semi_minor * Math.sin(theta);

			// Rotate
			const rx = x * Math.cos(angleRad) - y * Math.sin(angleRad);
			const ry = x * Math.sin(angleRad) + y * Math.cos(angleRad);

			// Translate to center and convert to lat/lon
			const [lat, lon] = offsetToCoords(
				launchLat,
				launchLon,
				ellipse.center_x + rx,
				ellipse.center_y + ry,
			);
			points.push([lat, lon]);
		}

		return points;
	}

	async function render() {
		if (!browser || !map || !ellipses.length) return;

		const L = await import('leaflet').then((m) => m.default ?? (m as any));

		if (layerGroup) {
			map.removeLayer(layerGroup);
		}

		layerGroup = L.layerGroup().addTo(map);

		// Draw from outermost (3sigma) to innermost (1sigma) so smallest is on top
		for (let i = ellipses.length - 1; i >= 0; i--) {
			const ellipse = ellipses[i];
			const points = generateEllipsePoints(ellipse);

			L.polygon(points, {
				color: COLORS[i],
				weight: 2,
				fillColor: COLORS[i],
				fillOpacity: 0.1,
				dashArray: i === 0 ? undefined : '5,5',
			})
				.addTo(layerGroup)
				.bindPopup(`${LABELS[i]} confidence ellipse`);
		}
	}

	$effect(() => {
		if (map && ellipses) render();
	});

	onDestroy(() => {
		if (layerGroup && map) {
			map.removeLayer(layerGroup);
		}
	});
</script>
