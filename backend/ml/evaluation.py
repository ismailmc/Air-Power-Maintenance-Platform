"""
Prognostics Evaluation Metrics: MAE, RMSE, and NASA PHM Prognostics Score.
"""
import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error

def compute_nasa_score(y_true: np.ndarray, y_pred: np.ndarray) -> float:
    """
    NASA C-MAPSS Asymmetric Evaluation Score:
    d = y_pred - y_true
    Score = sum(exp(-d/13) - 1 for d < 0) + sum(exp(d/10) - 1 for d >= 0)
    Penalizes late predictions (where failure occurs earlier than predicted) more heavily.
    """
    d = y_pred - y_true
    score = 0.0
    for diff in d:
        if diff < 0:
            score += np.exp(-diff / 13.0) - 1.0
        else:
            score += np.exp(diff / 10.0) - 1.0
    return float(score)

def evaluate_predictions(y_true: np.ndarray, y_pred: np.ndarray) -> dict:
    mae = float(mean_absolute_error(y_true, y_pred))
    rmse = float(np.sqrt(mean_squared_error(y_true, y_pred)))
    nasa_score = compute_nasa_score(y_true, y_pred)
    return {
        "mae": round(mae, 2),
        "rmse": round(rmse, 2),
        "nasa_score": round(nasa_score, 1)
    }
