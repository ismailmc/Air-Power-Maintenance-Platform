"""
NASA C-MAPSS Dataset Loader & Schema Normalizer
Provides access to official NASA turbofan degradation simulation benchmark FD001.
"""
import os
import pandas as pd
from typing import Tuple, List, Dict, Any

COLUMN_NAMES = [
    "unit_id", "time_cycles", "op_setting_1", "op_setting_2", "op_setting_3"
] + [f"sensor_{i}" for i in range(1, 22)]

class NasaCmapssLoader:
    def __init__(self, data_dir: str = "/home/ismail/Documents/SIH_IDEA_5/data/cache/nasa_cmapss"):
        self.data_dir = data_dir
        self.train_file = os.path.join(data_dir, "train_FD001.txt")
        self.test_file = os.path.join(data_dir, "test_FD001.txt")
        self.rul_file = os.path.join(data_dir, "RUL_FD001.txt")

    def load_raw_data(self) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
        """Loads train, test, and ground-truth RUL from cached official files."""
        if not os.path.exists(self.train_file):
            raise FileNotFoundError(f"NASA C-MAPSS train file missing: {self.train_file}")
        if not os.path.exists(self.test_file):
            raise FileNotFoundError(f"NASA C-MAPSS test file missing: {self.test_file}")
        if not os.path.exists(self.rul_file):
            raise FileNotFoundError(f"NASA C-MAPSS RUL file missing: {self.rul_file}")

        train_df = pd.read_csv(self.train_file, sep=r"\s+", header=None, names=COLUMN_NAMES)
        test_df = pd.read_csv(self.test_file, sep=r"\s+", header=None, names=COLUMN_NAMES)
        rul_df = pd.read_csv(self.rul_file, sep=r"\s+", header=None, names=["true_rul"])

        return train_df, test_df, rul_df

    def get_actual_unit_ids(self) -> Dict[str, List[int]]:
        """
        Inspects the actual official dataset files directly to extract present unit IDs.
        No hardcoded ranges.
        """
        train_df, test_df, _ = self.load_raw_data()
        return {
            "train_unit_ids": sorted(train_df["unit_id"].unique().tolist()),
            "test_unit_ids": sorted(test_df["unit_id"].unique().tolist()),
            "train_row_count": len(train_df),
            "test_row_count": len(test_df)
        }
