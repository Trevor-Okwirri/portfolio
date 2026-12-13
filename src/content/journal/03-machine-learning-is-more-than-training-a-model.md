---
order: 3
slug: machine-learning-is-more-than-training-a-model
title: Machine Learning Is More Than Training a Model
subtitle: Why reproducible preprocessing pipelines, statistical evaluation beyond accuracy, and typed inference APIs determine whether predictive systems work outside a notebook.
category: Machine Learning
tags: [Scikit-learn, FastAPI, Model Evaluation, ML Pipelines, JKUAT Statistics]
status: Study Monograph · Working Essay
dateLabel: Proposed Series · Essay 03
featured: false
coverKey: ml_systems
coverAlt: Scientific editorial illustration showing a statistical bell curve and vector planes inside a calibration frame
coverCaption: Plate 03 — Calibration geometry and multidimensional decision boundaries.
excerpt: Calling model.fit() inside a Jupyter cell is the smallest fraction of an ML system. Combining JKUAT statistical rigor with software engineering contracts closes the gap to production.
relatedProjectIds: [blueprint-ml-prediction]
---

## The Notebook Illusion

Many introductory machine learning tutorials end cleanly after printing a single test-set accuracy score inside a notebook cell. Yet when moving toward real engineering—and pairing academic study in statistical inference at JKUAT with software delivery discipline—it becomes clear that model fitting sits inside a much larger software and mathematical envelope.

If a scaler or missing-value imputer was fit on the entire dataset before splitting train and validation folds, evaluation metrics silently inflate through data leakage. If the inference server applies slightly different string normalization than the training script, predictions drift silently on day one.

> Treating preprocessing as an explicit, serialized software artifact prevents the silent divergence known as training-serving skew. — ML Systems Principle

## Encapsulating Transformations Inside Pipelines

Using Scikit-learn's `ColumnTransformer` and `Pipeline` guarantees that cross-validation folds fit encoders strictly on training partitions, and that the final serialized artifact exports the exact transformation graph needed behind an API.

```python ml_pipeline_contract.py
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

def build_baseline_pipeline(numeric_cols: list[str], categorical_cols: list[str]) -> Pipeline:
    preprocessor = ColumnTransformer(
        transformers=[
            ("num", Pipeline([
                ("impute", SimpleImputer(strategy="median")),
                ("scale", StandardScaler()),
            ]), numeric_cols),
            ("cat", Pipeline([
                ("impute", SimpleImputer(strategy="most_frequent")),
                ("encode", OneHotEncoder(handle_unknown="ignore")),
            ]), categorical_cols),
        ]
    )

    return Pipeline([
        ("preprocessor", preprocessor),
        ("classifier", LogisticRegression(max_iter=1000, class_weight="balanced")),
    ])
```

## Choosing Metrics That Reflect Cost & Class Imbalance

In imbalanced classification problems—such as fraud detection, customer churn, or device repair cancellation—raw accuracy fails completely. A trivial constant predictor achieves 95% accuracy on a 5% positive-rate dataset while catching zero minority cases.

Statistical decision analysis balances **Precision**, **Recall**, and **Calibration** (measured via the Brier Score):

$$
\text{BS} = \frac{1}{N} \sum_{i=1}^{N} (p_i - y_i)^2 \quad \text{and} \quad F_\beta = (1 + \beta^2) \cdot \frac{\text{Precision} \cdot \text{Recall}}{\beta^2 \cdot \text{Precision} + \text{Recall}}
caption: Equation 1 — Brier calibration score BS and weighted F-beta trade-off between precision and recall.
$$

:::chart precision_recall_curve | Conceptual Operating Threshold Trade-off (Precision vs. Recall)
Interactive-style threshold visualization illustrating how lowering the classification probability threshold raises Recall at the expense of Precision—and why domain cost determines the operating point.
:::

## Typed Inference Boundaries with FastAPI

Just as Laravel `FormRequest` classes reject malformed client payloads before touching business logic, wrapping a serialized model inside a typed FastAPI schema guarantees strict feature types and bounds checks before `predict_proba` runs.

| System Concern | Training Pipeline | Inference Service |
| :--- | :--- | :--- |
| Input Contract | Stratified dataset + schema assertions | Pydantic model validation on HTTP POST |
| Feature Logic | `ColumnTransformer` fit inside CV fold | Same serialized transformer loaded once at startup |
| Output Telemetry | Stratified CV metrics + calibration curve | Prediction latency, null rate & score distribution logs |

:::references
- Chip Huyen — Designing Machine Learning Systems (Data Leakage & Training-Serving Skew)
- Scikit-learn User Guide — Pipelines and Composite Estimators
- JKUAT BSc Data Science & Analytics Foundations — Statistical Inference & Regression Modelling
:::
