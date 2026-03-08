<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { browser } from '$app/environment';
	import { page } from '$app/stores';
	import { signOut } from '@auth/sveltekit/client';
	import type { Map as LeafletMap } from 'leaflet';

	import MapComponent from '$lib/components/Map.svelte';
	import ScatterLayer from '$lib/components/ScatterLayer.svelte';
	import HeatmapLayer from '$lib/components/HeatmapLayer.svelte';
	import ConfidenceEllipse from '$lib/components/ConfidenceEllipse.svelte';
	import TrajectoryLayer from '$lib/components/TrajectoryLayer.svelte';
	import StatsPanel from '$lib/components/StatsPanel.svelte';
	import WeatherPanel from '$lib/components/WeatherPanel.svelte';
	import ProgressBar from '$lib/components/ProgressBar.svelte';
	import SimulationForm from '$lib/components/SimulationForm.svelte';
	import PropulseLogo from '$lib/icons/PropulseLogo.svelte';
	import {
		result,
		status,
		isRunning,
		pastRuns,
		currentInputParams,
		fetchPastRuns,
		loadPastRun,
		setUserEmail,
		launchLocation,
	} from '$lib/stores/simulation';
	import { DEFAULT_ROCKET, DEFAULT_UNCERTAINTY } from '$lib/types';

	let mapInstance: LeafletMap | null = $state(null);
	let sidebarOpen = $state(true);
	let showParams = $state(false);

	let mapLat = $derived($result ? $result.launch_lat : $launchLocation.lat);
	let mapLon = $derived($result ? $result.launch_lon : $launchLocation.lon);

	let session = $derived($page.data.session);

	function toggleSidebar() {
		sidebarOpen = !sidebarOpen;
		tick().then(() => mapInstance?.invalidateSize());
	}

	$effect(() => {
		setUserEmail(session?.user?.email ?? null);
	});

	onMount(async () => {
		if (browser) {
			sidebarOpen = window.matchMedia('(min-width: 768px)').matches;
		}
		if (session?.user?.email) {
			setUserEmail(session.user.email);
		}
		await fetchPastRuns();
	});
</script>

<div class="relative flex text-sm md:text-base h-[100dvh]">
	{#if sidebarOpen}
		<div class="w-82 md:w-[28rem] shadow-2xl overflow-auto h-[100dvh] pb-20">
			<!-- Logo -->
			<div class="flex items-center justify-center p-6">
				<a href="https://www.propulse.no/" target="_blank">
					<PropulseLogo width={150} height={87} color="steelblue" />
				</a>
			</div>

			<!-- User Profile -->
			<div class="px-4 mb-2">
				{#if session?.user}
					<div class="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
						{#if session.user.image}
							<img
								src={session.user.image}
								alt="Avatar"
								class="w-8 h-8 rounded-full"
								referrerpolicy="no-referrer"
							/>
						{:else}
							<div class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
								{session.user.name?.[0] ?? '?'}
							</div>
						{/if}
						<div class="flex-1 min-w-0">
							<p class="text-sm font-medium truncate">{session.user.name}</p>
							<p class="text-xs text-gray-500 truncate">{session.user.email}</p>
						</div>
						<button
							onclick={() => signOut()}
							class="text-xs text-gray-400 hover:text-red-500 cursor-pointer transition-colors"
						>
							Sign out
						</button>
					</div>
				{:else}
					<a
						href="/login"
						class="flex items-center justify-center gap-2 p-3 bg-white rounded-xl border border-slate-100 shadow-sm hover:bg-gray-50 transition-colors"
					>
						<svg class="w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
							<polyline points="10 17 15 12 10 7" />
							<line x1="15" y1="12" x2="3" y2="12" />
						</svg>
						<span class="text-sm text-gray-600">Sign in to save simulations</span>
					</a>
				{/if}
			</div>

			<!-- Simulation Form -->
			<div class="p-4 m-4 bg-white rounded-xl border-2 border-slate-100 shadow-lg">
				<SimulationForm />
			</div>

			<!-- Progress Bar -->
			{#if $isRunning || ($status && $status.status !== 'not_found')}
				<div class="p-4 m-4 bg-white rounded-xl border-2 border-slate-100 shadow-lg">
					<ProgressBar status={$status} />
				</div>
			{/if}

			<!-- Results Stats -->
			{#if $result}
				<div class="p-4 m-4 bg-white rounded-xl border-2 border-slate-100 shadow-lg">
					<StatsPanel result={$result} />
				</div>
			{/if}

			<!-- Weather -->
			{#if $result && $result.weather_temperature != null}
				<div class="p-4 m-4 bg-white rounded-xl border-2 border-slate-100 shadow-lg">
					<WeatherPanel result={$result} />
				</div>
			{/if}

			<!-- Parameters Used -->
			{#if $result && $currentInputParams}
				<div class="p-4 m-4 bg-white rounded-xl border-2 border-slate-100 shadow-lg">
					<button
						onclick={() => showParams = !showParams}
						class="flex items-center justify-between w-full cursor-pointer"
					>
						<h2 class="font-bold text-lg">Parameters Used</h2>
						<svg class="w-4 h-4 text-gray-500 transition-transform {showParams ? 'rotate-180' : ''}" viewBox="0 0 20 20" fill="currentColor">
							<path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
						</svg>
					</button>
					{#if showParams}
						<div class="mt-3 space-y-3">
							{#if $currentInputParams.rocket_params && Object.keys($currentInputParams.rocket_params).length > 0}
								<div>
									<h3 class="text-xs font-semibold text-gray-500 uppercase mb-1">Rocket Overrides</h3>
									<div class="grid grid-cols-2 gap-1 text-sm">
										{#each Object.entries($currentInputParams.rocket_params) as [key, val]}
											<div class="bg-amber-50 rounded px-2 py-1">
												<span class="text-gray-500 text-xs">{key.replace(/_/g, ' ')}</span>
												<span class="font-mono ml-1">{val}</span>
											</div>
										{/each}
									</div>
								</div>
							{:else}
								<p class="text-xs text-gray-400">Default rocket parameters</p>
							{/if}
							<div>
								<h3 class="text-xs font-semibold text-gray-500 uppercase mb-1">Uncertainty (σ)</h3>
								<div class="grid grid-cols-2 gap-1 text-sm">
									{#each Object.entries($currentInputParams.uncertainty) as [key, val]}
										{@const defaultKey = key as keyof typeof DEFAULT_UNCERTAINTY}
										{@const isModified = val !== DEFAULT_UNCERTAINTY[defaultKey]}
										<div class="rounded px-2 py-1 {isModified ? 'bg-blue-50' : 'bg-gray-50'}">
											<span class="text-gray-500 text-xs">{key.replace(/_sigma/g, '').replace(/_/g, ' ')}</span>
											<span class="font-mono ml-1">{val}</span>
										</div>
									{/each}
								</div>
							</div>
						</div>
					{/if}
				</div>
			{/if}

			<!-- Past Runs -->
			{#if $pastRuns.length > 0}
				<div class="p-4 m-4 bg-white rounded-xl border-2 border-slate-100 shadow-lg">
					<h2 class="font-bold text-lg mb-3">{session?.user ? 'My Simulations' : 'Recent Simulations'}</h2>
					<div class="flex flex-col gap-2 max-h-60 overflow-y-auto">
						{#each $pastRuns as run}
							<button
								onclick={() => loadPastRun(run)}
								class="text-left p-3 rounded-lg bg-gray-50 hover:bg-blue-50
									   transition-colors cursor-pointer border border-gray-200"
							>
								<div class="flex justify-between items-center">
									<span class="font-mono text-xs text-gray-500">
										{run.created_at
											? new Date(run.created_at).toLocaleString('no-NO', {
													dateStyle: 'short',
													timeStyle: 'short',
												})
											: 'Unknown'}
									</span>
									<span
										class="text-xs px-2 py-0.5 rounded-full
										{run.status === 'completed'
											? 'bg-green-100 text-green-700'
											: run.status === 'running'
												? 'bg-blue-100 text-blue-700'
												: 'bg-red-100 text-red-700'}"
									>
										{run.status}
									</span>
								</div>
								<p class="text-sm mt-1">
									{run.num_simulations} simulations
									{#if run.results_summary}
										&middot; Apogee: {run.results_summary.mean_apogee?.toFixed(
											0,
										)}m
									{/if}
								</p>
							</button>
						{/each}
					</div>
				</div>
			{/if}
		</div>
	{/if}

	<div class="relative flex-1 h-[100dvh]">
		<!-- Sidebar toggle -->
		<button
			onclick={toggleSidebar}
			class="cursor-pointer hover:bg-gray-100 transition-all duration-75
				absolute top-1/2 -translate-y-1/2 bg-white rounded-r-xl shadow
				z-[1001] flex items-center justify-center w-6 h-16"
		>
			<svg class="w-4 h-4 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				{#if sidebarOpen}
					<polyline points="15 18 9 12 15 6" />
				{:else}
					<polyline points="9 18 15 12 9 6" />
				{/if}
			</svg>
		</button>

		<!-- Map -->
		<div class="w-full h-full">
			<MapComponent bind:mapInstance launchLat={mapLat} launchLon={mapLon} />

			{#if $result && mapInstance}
				<ScatterLayer
					map={mapInstance}
					landingPoints={$result.landing_points}
					launchLat={$result.launch_lat}
					launchLon={$result.launch_lon}
				/>
				<HeatmapLayer
					map={mapInstance}
					landingPoints={$result.landing_points}
					launchLat={$result.launch_lat}
					launchLon={$result.launch_lon}
				/>
				<ConfidenceEllipse
					map={mapInstance}
					ellipses={$result.ellipses}
					launchLat={$result.launch_lat}
					launchLon={$result.launch_lon}
				/>
				{#if $result.trajectories.length > 0}
					<TrajectoryLayer
						map={mapInstance}
						trajectories={$result.trajectories}
						launchLat={$result.launch_lat}
						launchLon={$result.launch_lon}
					/>
				{/if}
			{/if}
		</div>
	</div>
</div>
