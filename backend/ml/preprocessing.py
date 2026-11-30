"""
Asset-level train/validation isolation, feature engineering, and RUL calculation.
Zero data leakage: train and validation sets are partitioned strictly by unit_id.
"""
import pandas as pd
import numpy as np
from typing import Tuple, List, Dict
from backend.ml.dataset_loader import INFORMATIVE_SENSORS

CLIP_RUL = 125  # Standard NASA benchmark upper threshold for piece-wise linear degradation

def compute_rul_labels(train_df: pd.DataFrame, clip_rul: int = CLIP_RUL) -> pd.DataFrame:
    """Calculates Remaining Useful Life for each cycle in run-to-failure data."""
    df = train_df.copy()
    max_cycles = df.groupby("unit_id")["time_cycles"].max().reset_index()
    max_cycles.rename(columns={"time_cycles": "max_cycle"}, inplace=True)
    df = df.merge(max_cycles, on="unit_id", how="left")
    df["rul"] = df["max_cycle"] - df["time_cycles"]
    if clip_rul is not None:
        df["rul_clipped"] = df["rul"].clip(upper=clip_rul)
    else:
        df["rul_clipped"] = df["rul"]
    return df

def split_assets_isolated(train_df: pd.DataFrame, train_ratio: float = 0.8, random_state: int = 42) -> Tuple[pd.DataFrame, pd.DataFrame, List[int], List[int]]:
    """
    Partitions assets based on actual unique unit IDs present in the dataset.
    Guarantees no asset appears in both train and validation splits.
    """
    unique_units = np.array(sorted(train_df["unit_id"].unique()))
    rng = np.random.RandomState(random_state)
    shuffled_units = rng.permutation(unique_units)
    
    n_train = int(len(unique_units) * train_ratio)
    train_unit_ids = sorted(shuffled_units[:n_train].tolist())
    val_unit_ids = sorted(shuffled_units[n_train:].tolist())

    # Strict isolation assertion
    overlap = set(train_unit_ids).intersection(set(val_unit_ids))
    assert len(overlap) == 0, f"Critical asset leakage detected: {overlap}"

    train_split = train_df[train_df["unit_id"].isin(train_unit_ids)].copy()
    val_split = train_df[train_df["unit_id"].isin(val_unit_ids)].copy()

    return train_split, val_split, train_unit_ids, val_unit_ids

def engineer_features(df: pd.DataFrame, window: int = 5) -> pd.DataFrame:
    """
    Extracts sensor rolling mean, rolling std, and instantaneous degradation signals.
    """
    df_out = df.copy()
    features = []

    for col in INFORMATIVE_SENSORS:
        # Rolling statistics per engine
        df_out[f"{col}_roll_mean"] = df_out.groupby("unit_id")[col].rolling(window, min_periods=1).mean().reset_index(level=0, drop=True)
        df_out[f"{col}_roll_std"] = df_out.groupby("unit_id")[col].rolling(window, min_periods=1).std().fillna(0).reset_index(level=0, drop=True)
        features.extend([col, f"{col}_roll_mean", f"{col}_roll_std"])

    return df_out, features
