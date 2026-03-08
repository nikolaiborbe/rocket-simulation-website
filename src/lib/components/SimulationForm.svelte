<script lang="ts">
  import type { UncertaintyConfig, RocketConfig } from "$lib/types";
  import { DEFAULT_UNCERTAINTY, DEFAULT_ROCKET } from "$lib/types";
  import { startMonteCarlo, isRunning, launchLocation } from "$lib/stores/simulation";

  let numSimulations = $state(500);
  let showAdvanced = $state(false);
  let rocketParameters = $state(false);
  let uncertainty: UncertaintyConfig = $state({ ...DEFAULT_UNCERTAINTY });
  let rocket: RocketConfig = $state({ ...DEFAULT_ROCKET });

  function handleSubmit() {
    startMonteCarlo(numSimulations, uncertainty, rocket);
  }

  function resetUncertainty() {
    uncertainty = { ...DEFAULT_UNCERTAINTY };
  }

  function resetRocket() {
    rocket = { ...DEFAULT_ROCKET };
  }

  $effect(() => {
    launchLocation.set({ lat: rocket.latitude, lon: rocket.longitude });
  });

  let input_field_style = "text-md border rounded-xl border-gray-300 px-2 py-2"
</script>

<div class="flex flex-col gap-4">
  <h2 class="font-bold text-lg">Monte Carlo Simulation</h2>

  <div>
    <label class="text-sm text-gray-600" for="num-sims">
      Number of simulations: <strong>{numSimulations}</strong>
    </label>
    <input
      id="num-sims"
      type="range"
      min="10"
      max="5000"
      step="10"
      bind:value={numSimulations}
      class="w-full mt-1"
      disabled={$isRunning}
    />
    <div class="flex justify-between text-xs text-gray-400">
      <span>10</span>
      <span>5000</span>
    </div>
  </div>

  <div class="flex gap-2 text-xs">
    <button
      onclick={() => {
        rocketParameters = !rocketParameters;
        showAdvanced = false;
      }}
      class="w-full py-3 rounded-xl font-bold text-white transition-all cursor-pointer shadow-lg hover:shadow-xl flex items-center justify-center gap-1.5
                {rocketParameters ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-500 hover:bg-gray-600'}"
    >
      {#if rocketParameters}
        <svg class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" /></svg>
      {/if}
      Rocket parameters
    </button>
    <button
      onclick={() => {
        showAdvanced = !showAdvanced;
        rocketParameters = false;
      }}
      class="w-full py-3 rounded-xl font-bold text-white transition-all cursor-pointer shadow-lg hover:shadow-xl flex items-center justify-center gap-1.5
                {showAdvanced ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-500 hover:bg-gray-600'}"
    >
      {#if showAdvanced}
        <svg class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" /></svg>
      {/if}
      Uncertainty settings
    </button>
  </div>

  {#if showAdvanced}
    <div class="grid grid-cols-2 gap-2 text-sm text-gray-600">
      <label class="flex flex-col">
        Wind speed σ (m/s)
        <input
          type="number"
          step="0.1"
          bind:value={uncertainty.wind_speed_sigma}
          class={input_field_style}
          disabled={$isRunning}
        />
      </label>
      <label class="flex flex-col">
        Wind dir σ (°)
        <input
          type="number"
          step="1"
          bind:value={uncertainty.wind_direction_sigma}
          class={input_field_style}
          disabled={$isRunning}
        />
      </label>
      <label class="flex flex-col">
        Temperature σ (K)
        <input
          type="number"
          step="0.1"
          bind:value={uncertainty.temperature_sigma}
          class={input_field_style}
          disabled={$isRunning}
        />
      </label>
      <label class="flex flex-col">
        Pressure σ (Pa)
        <input
          type="number"
          step="10"
          bind:value={uncertainty.pressure_sigma}
          class={input_field_style}
          disabled={$isRunning}
        />
      </label>
      <label class="flex flex-col">
        Dry mass σ (kg)
        <input
          type="number"
          step="0.1"
          bind:value={uncertainty.dry_mass_sigma}
          class={input_field_style}
          disabled={$isRunning}
        />
      </label>
      <label class="flex flex-col">
        Thrust σ (factor)
        <input
          type="number"
          step="0.01"
          bind:value={uncertainty.thrust_scale_sigma}
          class={input_field_style}
          disabled={$isRunning}
        />
      </label>
      <label class="flex flex-col">
        Drogue Cd·S σ
        <input
          type="number"
          step="0.01"
          bind:value={uncertainty.drogue_cds_scale_sigma}
          class={input_field_style}
          disabled={$isRunning}
        />
      </label>
      <label class="flex flex-col">
        Main Cd·S σ
        <input
          type="number"
          step="0.01"
          bind:value={uncertainty.main_cds_scale_sigma}
          class={input_field_style}
          disabled={$isRunning}
        />
      </label>
      <label class="flex flex-col">
        Inclination σ (°)
        <input
          type="number"
          step="0.1"
          bind:value={uncertainty.inclination_sigma}
          class={input_field_style}
          disabled={$isRunning}
        />
      </label>
      <label class="flex flex-col">
        Heading σ (°)
        <input
          type="number"
          step="0.1"
          bind:value={uncertainty.heading_sigma}
          class={input_field_style}
          disabled={$isRunning}
        />
      </label>
    </div>

    <button
      onclick={resetUncertainty}
      class="text-xs text-gray-500 hover:text-gray-700 cursor-pointer"
      disabled={$isRunning}
    >
      Reset to defaults
    </button>
  {:else if rocketParameters}
    <h3 class="text-xs font-semibold text-gray-500 uppercase">Structure</h3>
    <div class="grid grid-cols-2 gap-2 text-sm text-gray-600">
      <label class="flex flex-col">
        Dry mass (kg)
        <input type="number" step="0.1" bind:value={rocket.dry_total_mass} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Radius (m)
        <input type="number" step="0.001" bind:value={rocket.rocket_radius} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Length (m)
        <input type="number" step="0.01" bind:value={rocket.rocket_length} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        CG from top (m)
        <input type="number" step="0.01" bind:value={rocket.center_gravity} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Nose length (m)
        <input type="number" step="0.01" bind:value={rocket.nose_length} class={input_field_style} disabled={$isRunning} />
      </label>
    </div>

    <h3 class="text-xs font-semibold text-gray-500 uppercase mt-2">Fins</h3>
    <div class="grid grid-cols-2 gap-2 text-sm text-gray-600">
      <label class="flex flex-col">
        Fin span (m)
        <input type="number" step="0.01" bind:value={rocket.fin_span} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Root chord (m)
        <input type="number" step="0.01" bind:value={rocket.rootchord} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Tip chord (m)
        <input type="number" step="0.01" bind:value={rocket.tipchord} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Cant angle (°)
        <input type="number" step="0.5" bind:value={rocket.cant_angle} class={input_field_style} disabled={$isRunning} />
      </label>
    </div>

    <h3 class="text-xs font-semibold text-gray-500 uppercase mt-2">Propellant</h3>
    <div class="grid grid-cols-2 gap-2 text-sm text-gray-600">
      <label class="flex flex-col">
        Ox volume (L)
        <input type="number" step="0.1" bind:value={rocket.ox_volume} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Ox density (kg/m³)
        <input type="number" step="1" bind:value={rocket.ox_density} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Fuel volume (L)
        <input type="number" step="0.1" bind:value={rocket.fuel_volume} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Fuel density (kg/m³)
        <input type="number" step="1" bind:value={rocket.fuel_density} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        O/F ratio
        <input type="number" step="0.1" bind:value={rocket.OF_ratio} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Mass flow (kg/s)
        <input type="number" step="0.1" bind:value={rocket.massflowrate} class={input_field_style} disabled={$isRunning} />
      </label>
    </div>
    <p class="text-xs text-gray-400">
      Wet mass: {(rocket.dry_total_mass + rocket.ox_volume * rocket.ox_density * 0.001 + rocket.fuel_volume * rocket.fuel_density * 0.001).toFixed(1)} kg
    </p>

    <h3 class="text-xs font-semibold text-gray-500 uppercase mt-2">Recovery</h3>
    <div class="grid grid-cols-2 gap-2 text-sm text-gray-600">
      <label class="flex flex-col">
        Drogue Cd
        <input type="number" step="0.1" bind:value={rocket.drogue_cd} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Drogue area (m²)
        <input type="number" step="0.01" bind:value={rocket.drogue_area} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Main Cd
        <input type="number" step="0.1" bind:value={rocket.main_cd} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Main area (m²)
        <input type="number" step="0.1" bind:value={rocket.main_area} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Main trigger (m)
        <input type="number" step="10" bind:value={rocket.main_trigger} class={input_field_style} disabled={$isRunning} />
      </label>
    </div>

    <h3 class="text-xs font-semibold text-gray-500 uppercase mt-2">Launch</h3>
    <div class="grid grid-cols-2 gap-2 text-sm text-gray-600">
      <label class="flex flex-col">
        Rail length (m)
        <input type="number" step="0.5" bind:value={rocket.rail_length} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Inclination (°)
        <input type="number" step="0.5" bind:value={rocket.inclination} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Heading (°)
        <input type="number" step="1" bind:value={rocket.heading} class={input_field_style} disabled={$isRunning} />
      </label>
    </div>

    <h3 class="text-xs font-semibold text-gray-500 uppercase mt-2">Launch Location</h3>
    <div class="grid grid-cols-3 gap-2 text-sm text-gray-600">
      <label class="flex flex-col">
        Latitude (°)
        <input type="number" step="0.0001" bind:value={rocket.latitude} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Longitude (°)
        <input type="number" step="0.0001" bind:value={rocket.longitude} class={input_field_style} disabled={$isRunning} />
      </label>
      <label class="flex flex-col">
        Elevation (m)
        <input type="number" step="1" bind:value={rocket.elevation} class={input_field_style} disabled={$isRunning} />
      </label>
    </div>

    <button
      onclick={resetRocket}
      class="text-xs text-gray-500 hover:text-gray-700 cursor-pointer"
      disabled={$isRunning}
    >
      Reset to defaults
    </button>
  {/if}

  <button
    onclick={handleSubmit}
    disabled={$isRunning}
    class="w-full py-3 rounded-xl font-bold text-white transition-all
			{$isRunning
      ? 'bg-gray-400 cursor-not-allowed'
      : 'bg-blue-600 hover:bg-blue-700 cursor-pointer shadow-lg hover:shadow-xl'}"
  >
    {#if $isRunning}
      Running...
    {:else}
      Run {numSimulations} Simulations
    {/if}
  </button>
</div>
