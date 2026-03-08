export interface EllipseData {
	center_x: number;
	center_y: number;
	semi_major: number;
	semi_minor: number;
	angle_deg: number;
}

export interface MonteCarloResult {
	run_id: string;
	num_simulations: number;
	num_successful: number;
	mean_impact_x: number;
	mean_impact_y: number;
	std_impact_x: number;
	std_impact_y: number;
	landing_points: [number, number][];
	ellipses: EllipseData[];
	mean_apogee: number;
	std_apogee: number;
	mean_max_velocity: number;
	std_max_velocity: number;
	mean_impact_velocity: number;
	std_impact_velocity: number;
	trajectories: [number, number, number][][];
	launch_lat: number;
	launch_lon: number;
	weather_temperature: number | null;
	weather_pressure: number | null;
	weather_wind_speed: number | null;
	weather_wind_direction: number | null;
	weather_humidity: number | null;
}

export interface MonteCarloStatus {
	run_id: string;
	status: 'running' | 'completed' | 'failed' | 'not_found';
	completed: number;
	total: number;
	failed: number;
}

export interface UncertaintyConfig {
	wind_speed_sigma: number;
	wind_direction_sigma: number;
	temperature_sigma: number;
	pressure_sigma: number;
	dry_mass_sigma: number;
	thrust_scale_sigma: number;
	drogue_cds_scale_sigma: number;
	main_cds_scale_sigma: number;
	inclination_sigma: number;
	heading_sigma: number;
}

export interface MonteCarloRequest {
	num_simulations: number;
	uncertainty: UncertaintyConfig;
	rocket_params?: Partial<RocketConfig>;
}

export interface SimulationInputParams {
	num_simulations: number;
	uncertainty: UncertaintyConfig;
	rocket_params?: Partial<RocketConfig>;
}

export interface SimulationRun {
	id: string;
	created_at: string;
	status: string;
	num_simulations: number;
	results_summary: Partial<MonteCarloResult> | null;
	input_params: SimulationInputParams | null;
}

export interface RocketConfig {
	// General
	dry_total_mass: number;
	rocket_radius: number;
	rocket_length: number;
	center_gravity: number;
	nose_length: number;
	// Fins
	fin_span: number;
	rootchord: number;
	tipchord: number;
	cant_angle: number;
	// Propellant
	ox_volume: number;
	ox_density: number;
	fuel_volume: number;
	fuel_density: number;
	OF_ratio: number;
	massflowrate: number;
	// Recovery
	drogue_cd: number;
	drogue_area: number;
	main_cd: number;
	main_area: number;
	main_trigger: number;
	// Launch
	rail_length: number;
	inclination: number;
	heading: number;
	latitude: number;
	longitude: number;
	elevation: number;
}

export const DEFAULT_ROCKET: RocketConfig = {
	// General
	dry_total_mass: 93.8,
	rocket_radius: 0.1225,
	rocket_length: 5.085,
	center_gravity: 2.98,
	nose_length: 0.8,
	// Fins
	fin_span: 0.18,
	rootchord: 0.28,
	tipchord: 0.14,
	cant_angle: 0.0,
	// Propellant
	ox_volume: 27.0,
	ox_density: 998.0,
	fuel_volume: 11.7,
	fuel_density: 818.0,
	OF_ratio: 3.0,
	massflowrate: 4.3,
	// Recovery
	drogue_cd: 1.5,
	drogue_area: 1.4775,
	main_cd: 2.2,
	main_area: 13.858,
	main_trigger: 600.0,
	// Launch
	rail_length: 12.0,
	inclination: 82.0,
	heading: 225.0,
	latitude: 63.786667,
	longitude: 9.363056,
	elevation: 20.0,
};

export const DEFAULT_UNCERTAINTY: UncertaintyConfig = {
	wind_speed_sigma: 2.0,
	wind_direction_sigma: 15.0,
	temperature_sigma: 2.0,
	pressure_sigma: 500.0,
	dry_mass_sigma: 1.0,
	thrust_scale_sigma: 0.03,
	drogue_cds_scale_sigma: 0.10,
	main_cds_scale_sigma: 0.10,
	inclination_sigma: 1.0,
	heading_sigma: 2.0,
};
