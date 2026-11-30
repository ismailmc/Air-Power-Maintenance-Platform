"""
Multi-Factor Evidence-Based Prediction Trust Engine.
Computes an auditable, transparent trust score based on data quality, coverage,
freshness, training distribution similarity, prediction interval width,
and alignment between telemetry and technical log records.
"""
from typing import Dict, Any, List

class PredictionTrustEvaluator:
    @staticmethod
    def evaluate_trust(
        sensor_coverage_pct: float,
        data_freshness_hrs: float,
        training_similarity_pct: float,
        maintenance_record_completeness_pct: float,
        rul_estimate: float,
        interval_lower: float,
        interval_upper: float,
        has_telemetry_log_conflict: bool = False,
        conflict_explanation: str = ""
    ) -> Dict[str, Any]:
        """
        Calculates deterministic trust score in range [0, 100].
        No magic numbers or arbitrary '99%'.
        """
        # Baseline factor weights
        w_cov = 0.25
        w_fresh = 0.20
        w_sim = 0.25
        w_rec = 0.15

        # Freshness score: decays if data is older than 6 hours
        freshness_score = max(0.0, 100.0 - (data_freshness_hrs * 5.0))

        # Interval width penalty: wide uncertainty relative to RUL reduces trust
        interval_width = max(0.0, interval_upper - interval_lower)
        relative_width = interval_width / max(1.0, rul_estimate)
        interval_penalty = min(25.0, relative_width * 20.0)

        # Telemetry vs Technical Log conflict penalty
        conflict_penalty = 30.0 if has_telemetry_log_conflict else 0.0

        base_score = (
            (sensor_coverage_pct * w_cov) +
            (freshness_score * w_fresh) +
            (training_similarity_pct * w_sim) +
            (maintenance_record_completeness_pct * w_rec)
        )

        final_trust_score = max(5.0, min(100.0, base_score - interval_penalty - conflict_penalty))

        # Qualitative classification
        if final_trust_score >= 80.0:
            rating = "HIGH"
        elif final_trust_score >= 60.0:
            rating = "MODERATE"
        else:
            rating = "LOW"

        evidence_breakdown = {
            "trust_score": round(final_trust_score, 1),
            "trust_rating": rating,
            "factors": {
                "sensor_coverage_pct": round(sensor_coverage_pct, 1),
                "data_freshness_hours": round(data_freshness_hrs, 1),
                "training_distribution_similarity_pct": round(training_similarity_pct, 1),
                "maintenance_record_completeness_pct": round(maintenance_record_completeness_pct, 1),
                "prediction_interval_width_hours": round(interval_width, 1),
                "has_conflict": has_telemetry_log_conflict,
                "conflict_note": conflict_explanation if has_telemetry_log_conflict else "Telemetry and technical records are concordant."
            },
            "audit_rationale": (
                f"Trust is {rating} ({round(final_trust_score, 1)}/100). "
                f"Sensor coverage: {sensor_coverage_pct}%, Freshness: {data_freshness_hrs}h, "
                f"Similarity: {training_similarity_pct}%, Interval: [{interval_lower}h, {interval_upper}h]. "
                + (f"FLAG: {conflict_explanation}" if has_telemetry_log_conflict else "No conflicting discrepancy between sensors and aircrew log.")
            )
        }
        return evidence_breakdown
