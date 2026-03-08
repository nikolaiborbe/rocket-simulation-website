<script lang="ts">
	import type { MonteCarloResult } from '$lib/types';

	let { result }: { result: MonteCarloResult } = $props();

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

	const meanCoords = $derived(
		offsetToCoords(
			result.launch_lat,
			result.launch_lon,
			result.mean_impact_x,
			result.mean_impact_y,
		),
	);
</script>

<div class="flex flex-col gap-3">
	<div class="flex justify-between items-center">
		<h2 class="font-bold text-lg">Simulation Results</h2>
		<span class="text-xs text-gray-500">
			{result.num_successful}/{result.num_simulations} successful
		</span>
	</div>

	<div class="grid grid-cols-2 gap-2 text-sm">
		<div class="bg-gray-50 rounded-lg p-3">
			<p class="text-gray-500 text-xs">Mean Landing</p>
			<p class="font-mono">{meanCoords[0].toFixed(5)}°N</p>
			<p class="font-mono">{meanCoords[1].toFixed(5)}°E</p>
		</div>

		<div class="bg-gray-50 rounded-lg p-3">
			<p class="text-gray-500 text-xs">Landing Spread (1σ)</p>
			<p class="font-mono">{result.std_impact_x.toFixed(0)} m (E-W)</p>
			<p class="font-mono">{result.std_impact_y.toFixed(0)} m (N-S)</p>
		</div>

		<div class="bg-gray-50 rounded-lg p-3">
			<p class="text-gray-500 text-xs">Apogee</p>
			<p class="font-mono">{result.mean_apogee.toFixed(0)} ± {result.std_apogee.toFixed(0)} m</p>
		</div>

		<div class="bg-gray-50 rounded-lg p-3">
			<p class="text-gray-500 text-xs">Max Velocity</p>
			<p class="font-mono">
				{result.mean_max_velocity.toFixed(1)} ± {result.std_max_velocity.toFixed(1)} m/s
			</p>
		</div>

		<div class="bg-gray-50 rounded-lg p-3 col-span-2">
			<p class="text-gray-500 text-xs">Impact Velocity</p>
			<p class="font-mono">
				{result.mean_impact_velocity.toFixed(1)} ± {result.std_impact_velocity.toFixed(1)} m/s
			</p>
		</div>
	</div>
</div>
