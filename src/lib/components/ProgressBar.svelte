<script lang="ts">
	import type { MonteCarloStatus } from '$lib/types';

	let { status }: { status: MonteCarloStatus | null } = $props();

	const percent = $derived(
		status && status.total > 0
			? Math.round((status.completed / status.total) * 100)
			: 0,
	);

	const estimatedRemaining = $derived(() => {
		if (!status || status.completed === 0 || status.total === 0) return '';
		// Rough estimate: ~10s per sim, adjusted by progress rate
		const remaining = status.total - status.completed;
		const avgPerSim = 10; // seconds estimate
		const workers = 8;
		const seconds = Math.round((remaining * avgPerSim) / workers);
		if (seconds < 60) return `~${seconds}s remaining`;
		return `~${Math.round(seconds / 60)}min remaining`;
	});
</script>

{#if status}
	<div class="w-full">
		<div class="flex justify-between text-sm mb-1">
			<span>
				{status.status === 'completed' ? 'Complete' : 'Running...'}
			</span>
			<span class="text-gray-500">
				{status.completed}/{status.total}
				{#if status.failed > 0}
					<span class="text-red-500">({status.failed} failed)</span>
				{/if}
			</span>
		</div>

		<div class="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
			<div
				class="h-full rounded-full transition-all duration-300 ease-out"
				class:bg-blue-500={status.status === 'running'}
				class:bg-green-500={status.status === 'completed'}
				class:bg-red-500={status.status === 'failed'}
				style="width: {percent}%"
			></div>
		</div>

		{#if status.status === 'running'}
			<p class="text-xs text-gray-400 mt-1">{estimatedRemaining()}</p>
		{/if}
	</div>
{/if}
