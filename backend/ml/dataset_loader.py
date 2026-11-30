"""
NASA C-MAPSS Dataset Loader for ML Training & Evaluation.
Strictly inspects actual files and actual unit IDs.
"""
import os
import pandas as pd
import numpy as np
from typing import Tuple, List, Dict

FEATURE_COLUMNS = [
    "op_setting_1", "op_setting_2", "op_setting_3"
] + [f"sensor_{i}" for i in range(1, 22)]

# Informative sensors in FD001 (excluding flat sensors 1, 5, 6, 10, 16, 18, 19)
INFORMATIVE_SENSORS = [
    "sensor_2", "sensor_3", "sensor_4", "sensor_7", "sensor_8",
    "sensor_9", "sensor_11", "sensor_12", "sensor_13", "sensor_14",
    "sensor_15", "sensor_17", "sensor_20", "sensor_21"
]

class CmapssDataLoader:
    def __init__(self, data_dir: str = "/home/ismail/Documents/SIH_IDEA_5/data/cache/nasa_cmapss"):
        self.data_dir = data_dir

    def load_train_data(self) -> pd.DataFrame:
        p = os.path.join(self.data_dir, "train_FD001.txt")
        cols = ["unit_id", "time_cycles"] + FEATURE_COLUMNS
        df = pd.read_csv(p, sep=r"\s+", header=None, names=cols)
        return df

    def load_test_data(self) -> Tuple[pd.DataFrame, pd.DataFrame]:
        test_p = os.path.join(self.data_dir, "test_FD001.txt")
        rul_p = os.path.join(self.data_dir, "RUL_FD001.txt")
        cols = ["unit_id", "time_cycles"] + FEATURE_COLUMNS
        test_df = pd.read_csv(test_p, sep=r"\s+", header=None, names=cols)
        rul_df = pd.read_csv(rul_p, sep=r"\s+", header=None, names=["true_rul"])
        # unit IDs in test are 1..N
        rul_df["unit_id"] = np.arange(1, len(rul_df) + 1)
        return test_df, rul_df
