import { writable, get } from 'svelte/store';
import type {
	MonteCarloResult,
	MonteCarloStatus,
	MonteCarloRequest,
	SimulationRun,
	SimulationInputParams,
	UncertaintyConfig,
	RocketConfig,
} from '$lib/types';
import { DEFAULT_UNCERTAINTY, DEFAULT_ROCKET } from '$lib/types';

const API_BASE = '/api';

export const runId = writable<string | null>(null);
export const status = writable<MonteCarloStatus | null>(null);
export const result = writable<MonteCarloResult | null>(null);
export const isRunning = writable(false);
export const pastRuns = writable<SimulationRun[]>([]);
export const currentInputParams = writable<SimulationInputParams | null>(null);
export const launchLocation = writable({ lat: 63.786667, lon: 9.363056 });

let ws: WebSocket | null = null;
let userEmail: string | null = null;

export function setUserEmail(email: string | null) {
	userEmail = email;
}

export async function startMonteCarlo(
	numSimulations: number,
	uncertainty: UncertaintyConfig = DEFAULT_UNCERTAINTY,
	rocketConfig: RocketConfig = DEFAULT_ROCKET,
) {
	// Only send rocket params that differ from defaults
	const rocketOverrides: Partial<RocketConfig> = {};
	for (const key of Object.keys(DEFAULT_ROCKET) as (keyof RocketConfig)[]) {
		if (rocketConfig[key] !== DEFAULT_ROCKET[key]) {
			rocketOverrides[key] = rocketConfig[key];
		}
	}

	const request: MonteCarloRequest = {
		num_simulations: numSimulations,
		uncertainty,
		rocket_params: Object.keys(rocketOverrides).length > 0 ? rocketOverrides : undefined,
	};

	isRunning.set(true);
	result.set(null);
	status.set(null);
	currentInputParams.set(request);

	const params = new URLSearchParams();
	if (userEmail) params.set('user_email', userEmail);
	const qs = params.toString();

	const res = await fetch(`${API_BASE}/simulate/monte-carlo${qs ? `?${qs}` : ''}`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(request),
	});

	const data = await res.json();
	const id = data.run_id;
	runId.set(id);

	// Open WebSocket for progress
	const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
	const wsUrl = `${wsProtocol}//${window.location.host}${API_BASE}/simulate/ws/${id}`;
	ws = new WebSocket(wsUrl);

	ws.onmessage = (event) => {
		const msg: MonteCarloStatus = JSON.parse(event.data);
		msg.run_id = id;
		status.set(msg);

		if (msg.status === 'completed' || msg.status === 'failed') {
			isRunning.set(false);
			ws?.close();
			ws = null;
			if (msg.status === 'completed') {
				fetchResults(id);
				fetchPastRuns(); // Refresh past runs list
			}
		}
	};

	ws.onerror = () => {
		// Fallback to polling if WS fails
		pollProgress(id);
	};

	ws.onclose = () => {
		ws = null;
	};
}

async function pollProgress(id: string) {
	const interval = setInterval(async () => {
		try {
			const res = await fetch(`${API_BASE}/simulate/${id}/status`);
			const msg: MonteCarloStatus = await res.json();
			status.set(msg);

			if (msg.status === 'completed' || msg.status === 'failed') {
				clearInterval(interval);
				isRunning.set(false);
				if (msg.status === 'completed') {
					fetchResults(id);
					fetchPastRuns();
				}
			}
		} catch {
			// keep polling
		}
	}, 2000);
}

export async function fetchResults(id: string) {
	const res = await fetch(`${API_BASE}/simulate/${id}/results`);
	if (res.ok) {
		const data: MonteCarloResult = await res.json();
		result.set(data);
	}
}

export async function fetchPastRuns() {
	const params = new URLSearchParams();
	if (userEmail) params.set('user_email', userEmail);
	const qs = params.toString();

	const res = await fetch(`${API_BASE}/simulate/runs/list${qs ? `?${qs}` : ''}`);
	if (res.ok) {
		const data: SimulationRun[] = await res.json();
		pastRuns.set(data);
	}
}

export async function loadPastRun(run: SimulationRun) {
	runId.set(run.id);
	currentInputParams.set(run.input_params ?? null);
	await fetchResults(run.id);
}
