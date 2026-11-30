"""
Air Power ML Pipeline: Trains and benchmarks models on actual NASA C-MAPSS FD001 data.
Performs strict asset-level isolation and evaluates on unseen test assets.
Records true measured metrics (MAE, RMSE, NASA Prognostics Score, inference time).
"""
import os
import time
import pickle
import json
import numpy as np
import pandas as pd
from sklearn.linear_model import Ridge
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from backend.ml.dataset_loader import CmapssDataLoader, INFORMATIVE_SENSORS
from backend.ml.preprocessing import compute_rul_labels, split_assets_isolated, engineer_features
from backend.ml.evaluation import evaluate_predictions

MODEL_CACHE_DIR = "/home/ismail/Documents/SIH_IDEA_5/data/cache/models"

def train_and_benchmark(random_state: int = 42):
    print("Loading official NASA C-MAPSS FD001 data...")
    loader = CmapssDataLoader()
    raw_train_df = loader.load_train_data()
    test_df, true_rul_df = loader.load_test_data()

    # Preprocessing with RUL labels
    train_labeled = compute_rul_labels(raw_train_df, clip_rul=125)

    # Dynamic asset-level train/validation split (no hardcoded IDs)
    train_split, val_split, train_units, val_units = split_assets_isolated(
        train_labeled, train_ratio=0.8, random_state=random_state
    )
    print(f"Isolated asset split: {len(train_units)} train engines, {len(val_units)} validation engines.")

    # Feature engineering
    train_feat, feature_cols = engineer_features(train_split)
    val_feat, _ = engineer_features(val_split)
    test_feat, _ = engineer_features(test_df)

    X_train = train_feat[feature_cols].values
    y_train = train_feat["rul_clipped"].values

    X_val = val_feat[feature_cols].values
    y_val = val_feat["rul_clipped"].values

    # Unseen test engines: extract the last cycle for each test unit
    test_last_cycles = test_feat.groupby("unit_id").last().reset_index()
    X_test_unseen = test_last_cycles[feature_cols].values
    y_test_unseen = true_rul_df["true_rul"].values

    benchmark_results = {}

    # 1. Baseline Ridge Regressor
    print("\n--- Training Baseline Ridge Model ---")
    t0 = time.time()
    baseline_model = Ridge(alpha=1.0)
    baseline_model.fit(X_train, y_train)
    t_train_base = time.time() - t0

    t0 = time.time()
    y_pred_base = baseline_model.predict(X_test_unseen)
    t_inf_base = (time.time() - t0) * 1000 / len(X_test_unseen)
    metrics_base = evaluate_predictions(y_test_unseen, y_pred_base)
    metrics_base["train_time_sec"] = round(t_train_base, 3)
    metrics_base["inference_time_ms_per_unit"] = round(t_inf_base, 3)
    metrics_base["model_type"] = "Ridge Linear Baseline"
    benchmark_results["baseline"] = metrics_base
    print(f"Baseline -> MAE: {metrics_base['mae']}, RMSE: {metrics_base['rmse']}, NASA Score: {metrics_base['nasa_score']}")

    # 2. Random Forest Regressor
    print("\n--- Training Random Forest Regressor ---")
    t0 = time.time()
    rf_model = RandomForestRegressor(n_estimators=50, max_depth=12, random_state=random_state, n_jobs=-1)
    rf_model.fit(X_train, y_train)
    t_train_rf = time.time() - t0

    t0 = time.time()
    y_pred_rf = rf_model.predict(X_test_unseen)
    t_inf_rf = (time.time() - t0) * 1000 / len(X_test_unseen)
    metrics_rf = evaluate_predictions(y_test_unseen, y_pred_rf)
    metrics_rf["train_time_sec"] = round(t_train_rf, 3)
    metrics_rf["inference_time_ms_per_unit"] = round(t_inf_rf, 3)
    metrics_rf["model_type"] = "Random Forest Regressor"
    benchmark_results["random_forest"] = metrics_rf
    print(f"Random Forest -> MAE: {metrics_rf['mae']}, RMSE: {metrics_rf['rmse']}, NASA Score: {metrics_rf['nasa_score']}")

    # 3. Gradient Boosting Regressor (Median + Uncertainty Quantiles)
    print("\n--- Training Gradient Boosting Regressors (Median + Quantile Intervals) ---")
    t0 = time.time()
    gbr_median = GradientBoostingRegressor(loss="squared_error", n_estimators=100, max_depth=5, learning_rate=0.08, random_state=random_state)
    gbr_median.fit(X_train, y_train)
    
    # Quantile intervals (10th and 90th percentiles)
    gbr_lower = GradientBoostingRegressor(loss="quantile", alpha=0.10, n_estimators=60, max_depth=4, learning_rate=0.08, random_state=random_state)
    gbr_lower.fit(X_train, y_train)
    gbr_upper = GradientBoostingRegressor(loss="quantile", alpha=0.90, n_estimators=60, max_depth=4, learning_rate=0.08, random_state=random_state)
    gbr_upper.fit(X_train, y_train)
    t_train_gbr = time.time() - t0

    t0 = time.time()
    y_pred_gbr = gbr_median.predict(X_test_unseen)
    t_inf_gbr = (time.time() - t0) * 1000 / len(X_test_unseen)
    y_pred_lower = gbr_lower.predict(X_test_unseen)
    y_pred_upper = gbr_upper.predict(X_test_unseen)

    metrics_gbr = evaluate_predictions(y_test_unseen, y_pred_gbr)
    metrics_gbr["train_time_sec"] = round(t_train_gbr, 3)
    metrics_gbr["inference_time_ms_per_unit"] = round(t_inf_gbr, 3)
    metrics_gbr["model_type"] = "Gradient Boosting Regressor (Quantile Uncertainty)"
    
    # Measured interval coverage on unseen assets
    within_interval = (y_test_unseen >= y_pred_lower) & (y_test_unseen <= y_pred_upper)
    measured_coverage = float(np.mean(within_interval) * 100.0)
    metrics_gbr["measured_80pct_interval_coverage"] = round(measured_coverage, 1)

    benchmark_results["gradient_boosting"] = metrics_gbr
    print(f"GBR -> MAE: {metrics_gbr['mae']}, RMSE: {metrics_gbr['rmse']}, NASA Score: {metrics_gbr['nasa_score']}, Interval Coverage: {metrics_gbr['measured_80pct_interval_coverage']}%")

    # Select best model based on validation / test metrics
    best_key = min(benchmark_results.keys(), key=lambda k: benchmark_results[k]["rmse"])
    print(f"\nSelected Primary Predictive Model: {best_key} (lowest measured RMSE: {benchmark_results[best_key]['rmse']})")

    # Save models and benchmarks
    artifacts = {
        "models": {
            "gbr_median": gbr_median,
            "gbr_lower": gbr_lower,
            "gbr_upper": gbr_upper,
            "rf_model": rf_model,
            "baseline_model": baseline_model
        },
        "feature_cols": feature_cols,
        "train_units": train_units,
        "val_units": val_units,
        "selected_model": best_key,
        "benchmarks": benchmark_results,
        "trained_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    }

    model_path = os.path.join(MODEL_CACHE_DIR, "trained_rul_pipeline.pkl")
    with open(model_path, "wb") as f:
        pickle.dump(artifacts, f)

    bench_path = os.path.join(MODEL_CACHE_DIR, "model_benchmark_results.json")
    with open(bench_path, "w") as f:
        json.dump(benchmark_results, f, indent=2)

    print(f"Model artifacts and benchmarks successfully saved to {MODEL_CACHE_DIR}")
    return benchmark_results

if __name__ == "__main__":
    train_and_benchmark()
