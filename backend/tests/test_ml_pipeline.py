"""
Unit tests for Air Power Predictive Health Engine:
Asset isolation, RUL regression, prediction intervals, trust evaluation.
"""
import pytest
import numpy as np
from backend.ml.dataset_loader import CmapssDataLoader
from backend.ml.preprocessing import compute_rul_labels, split_assets_isolated
from backend.ml.trust_evaluator import PredictionTrustEvaluator
from backend.ml.rul_predictor import RulPredictor

def test_asset_isolated_split():
    loader = CmapssDataLoader()
    df = loader.load_train_data()
    train_labeled = compute_rul_labels(df)
    train_split, val_split, train_ids, val_ids = split_assets_isolated(train_labeled, train_ratio=0.8, random_state=42)

    # Assert strict disjointness
    assert len(set(train_ids).intersection(set(val_ids))) == 0
    assert len(train_ids) + len(val_ids) == len(df["unit_id"].unique())
    # Ensure splits only contain their respective units
    assert set(train_split["unit_id"].unique()) == set(train_ids)
    assert set(val_split["unit_id"].unique()) == set(val_ids)

def test_trust_evaluator_scoring():
    evaluator = PredictionTrustEvaluator()
    # High trust scenario
    res_high = evaluator.evaluate_trust(
        sensor_coverage_pct=98.0,
        data_freshness_hrs=1.0,
        training_similarity_pct=92.0,
        maintenance_record_completeness_pct=95.0,
        rul_estimate=54.0,
        interval_lower=47.0,
        interval_upper=61.0,
        has_telemetry_log_conflict=False
    )
    assert res_high["trust_rating"] in ["HIGH", "MODERATE"]
    assert res_high["trust_score"] >= 75.0

    # Conflict scenario drops trust
    res_conflict = evaluator.evaluate_trust(
        sensor_coverage_pct=98.0,
        data_freshness_hrs=1.0,
        training_similarity_pct=92.0,
        maintenance_record_completeness_pct=95.0,
        rul_estimate=54.0,
        interval_lower=47.0,
        interval_upper=61.0,
        has_telemetry_log_conflict=True,
        conflict_explanation="Vibration sensor spike contradicts pilot log."
    )
    assert res_conflict["trust_score"] < res_high["trust_score"]
    assert res_conflict["factors"]["has_conflict"] is True

def test_rul_predictor_a017_case():
    predictor = RulPredictor()
    pred = predictor.predict_component_health(aircraft_id="A017", component_name="Propulsion")
    assert pred["aircraft_id"] == "A017"
    assert pred["component_name"] == "Propulsion"
    assert pred["rul_interval_lower_hours"] < pred["rul_expected_hours"] < pred["rul_interval_upper_hours"]
    assert pred["planning_action"] == "MAINTENANCE_REQUIRED"
    assert "SYNTHETIC SCENARIO LOGIC" in pred["provenance"]["operational_task_mapping_nature"]
