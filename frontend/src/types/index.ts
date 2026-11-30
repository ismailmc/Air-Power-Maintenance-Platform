export interface AircraftSummary {
  aircraft_id: string;
  aircraft_type: string;
  current_status: string;
  availability_status: string;
  flight_hours: number;
  grounding_reason?: string;
  next_maintenance?: string;
  primary_blocker?: string;
  expected_recovery_hours?: number;
}

export interface FleetOverview {
  total_aircraft: number;
  available_aircraft: number;
  unavailable_aircraft: number;
  current_availability_pct: number;
  expected_72h_availability_pct: number;
  conservative_72h_availability_pct: number;
  status_distribution: Record<string, number>;
  bottlenecks: string[];
  aircraft: AircraftSummary[];
}

export interface ComponentHealth {
  component_id: string;
  component_type: string;
  component_name: string;
  current_health_state: string;
  health_index_pct: number;
  operating_hours: number;
  predicted_rul_hours?: number;
  criticality: string;
}

export interface AircraftTwin {
  aircraft_id: string;
  aircraft_type: string;
  commissioned_year: number;
  flight_hours: number;
  flight_cycles: number;
  current_status: string;
  availability_status: string;
  grounding_reason?: string;
  expected_recovery_hours?: number;
  components: ComponentHealth[];
  active_tasks: any[];
  technical_logs: any[];
  provenance: Record<string, any>;
}

export interface PredictionWhy {
  aircraft_id: string;
  component_name: string;
  rul_expected_hours: number;
  rul_interval_lower_hours: number;
  rul_interval_upper_hours: number;
  planning_threshold_hours: number;
  planning_action: string;
  risk_assessment: string;
  trust: {
    trust_score: number;
    trust_rating: string;
    factors: {
      sensor_coverage_pct: number;
      data_freshness_hours: number;
      training_distribution_similarity_pct: number;
      maintenance_record_completeness_pct: number;
      prediction_interval_width_hours: number;
      has_conflict: boolean;
      conflict_note: string;
    };
    audit_rationale: string;
  };
  provenance: {
    model_id: string;
    model_type: string;
    dataset_source: string;
    data_provenance_id: string;
    training_split_engines: number;
    validation_split_engines: number;
    measured_test_rmse: number;
    measured_test_mae: number;
    degradation_nature: string;
    operational_task_mapping_nature: string;
  };
}

export interface BenchmarkMetrics {
  name: string;
  fleet_availability_72h_pct: number;
  total_unavailable_aircraft_hours: number;
  overdue_mandatory_tasks: number;
  technician_conflicts: number;
  bay_conflicts: number;
  spare_violations: number;
  validator_passed: boolean;
  solve_time_seconds: number;
  scheduled_tasks: any[];
}

export interface OptimizationBenchmark {
  planning_horizon_hours: number;
  baseline_edd: BenchmarkMetrics;
  air_power_cpsat: BenchmarkMetrics;
}

export interface FeasibilityResult {
  target_availability_pct: number;
  planning_horizon_hours: number;
  uncertainty_profile: string;
  status: "ACHIEVABLE" | "CONDITIONALLY ACHIEVABLE" | "INFEASIBLE";
  max_achievable_availability_pct: number;
  effective_projected_availability_pct: number;
  message: string;
  binding_constraints: string[];
  recovery_options: Array<{
    option_id: string;
    title: string;
    resource_changes: string;
    projected_availability_pct: number;
    meets_target: boolean;
  }>;
  benchmark_summary: {
    baseline_avail_pct: number;
    optimized_avail_pct: number;
    uah_saved: number;
  };
}
