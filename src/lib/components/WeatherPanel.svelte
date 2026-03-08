<script lang="ts">
	import type { MonteCarloResult } from '$lib/types';

	let { result }: { result: MonteCarloResult } = $props();
</script>

<div class="space-y-3">
	<h2 class="font-bold text-lg">Weather</h2>

	<p class="text-xs text-amber-600 bg-amber-50 rounded-lg px-2 py-1">Wind in the simulation uses ECMWF reanalysis profiles, not the observed surface weather shown here.</p>

	<div class="grid grid-cols-2 gap-3">
		<!-- Wind -->
		<div class="flex flex-col items-center justify-center p-3 bg-gray-50 rounded-lg">
			{#if result.weather_wind_direction != null}
				<svg
					class="w-8 h-8 text-blue-600 mb-1"
					viewBox="0 0 24 24"
					style="transform: rotate({result.weather_wind_direction - 180}deg);"
				>
					<line x1="12" y1="20" x2="12" y2="4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
					<polyline points="6,10 12,4 18,10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
			{/if}
			<p class="text-xl font-bold">{result.weather_wind_speed?.toFixed(1) ?? '—'} <span class="text-xs font-normal text-gray-500">m/s</span></p>
			<p class="text-xs text-gray-500">from {result.weather_wind_direction != null ? Math.round(result.weather_wind_direction) + '°' : '—'}</p>
		</div>

		<!-- Temperature -->
		<div class="flex flex-col items-center justify-center p-3 bg-gray-50 rounded-lg">
			<svg class="w-6 h-6 text-red-500 mb-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
			</svg>
			<p class="text-xl font-bold">{result.weather_temperature?.toFixed(1) ?? '—'}°C</p>
			<p class="text-xs text-gray-500">Temperature</p>
		</div>

		<!-- Pressure -->
		<div class="flex flex-col items-center justify-center p-3 bg-gray-50 rounded-lg">
			<svg class="w-6 h-6 text-indigo-500 mb-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<circle cx="12" cy="12" r="9" />
				<path d="M12 7v5l3 3" />
			</svg>
			<p class="text-xl font-bold">{result.weather_pressure?.toFixed(0) ?? '—'} <span class="text-xs font-normal">hPa</span></p>
			<p class="text-xs text-gray-500">Pressure</p>
		</div>

		<!-- Humidity -->
		<div class="flex flex-col items-center justify-center p-3 bg-gray-50 rounded-lg">
			<svg class="w-6 h-6 text-cyan-500 mb-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
			</svg>
			<p class="text-xl font-bold">{result.weather_humidity?.toFixed(0) ?? '—'}%</p>
			<p class="text-xs text-gray-500">Humidity</p>
		</div>
	</div>
</div>
