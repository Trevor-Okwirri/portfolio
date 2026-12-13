---
order: 8
slug: statistical-reasoning-and-exploratory-data-analysis
title: Statistical Reasoning Before Modelling: EDA, Leakage & Inference
subtitle: Translating JKUAT coursework in probability, distributions, and hypothesis testing into disciplined exploratory pipelines with Python and Pandas.
category: Data Science
tags: [Data Science, Statistics, Pandas, EDA, JKUAT]
status: Study Monograph · Working Essay
dateLabel: Proposed Series · Essay 08
featured: false
coverKey: ml_systems
coverAlt: Scientific editorial artwork showing probability distributions and coordinate grids
coverCaption: Plate 08 — Checking distribution assumptions, missingness mechanisms, and target leakage before fitting estimators.
excerpt: Why exploratory data analysis and statistical inference prevent silent data leakage, misread correlations, and brittle baseline models.
relatedProjectIds: [blueprint-analytics-bi, blueprint-ml-system]
---

## Exploratory Analysis Is Architectural Inspection

When software engineers enter data science, it is tempting to treat Exploratory Data Analysis (EDA) as drawing a few quick charts before calling an estimator. In practice, EDA is the data equivalent of reading database foreign keys and API contracts before writing business logic.

Through my ongoing BSc in Data Science and Analytics at JKUAT, statistical reasoning frames EDA around concrete questions: what process generated missing values, which variables move together because of shared operational timing, and where could future target information leak backward into training features?

> Most predictive modelling failures happen during data extraction and feature joins, long before hyperparameter tuning begins. — Study Monograph Note

## Detecting Target Leakage in Commerce Datasets

Consider predicting whether a marketplace order will be cancelled or refunded. If an operational database stores an `updated_at` timestamp or a `settlement_batch_id` column that is only populated *after* fulfillment closes, including that column as a predictor yields unrealistically high validation scores that collapse immediately in production.

```python eda_leakage_audit.py
import pandas as pd

def audit_feature_frame(df: pd.DataFrame, target_col: str) -> pd.DataFrame:
    """Profile missingness rates and detect suspicious post-outcome signals."""
    summary = pd.DataFrame({
        "dtype": df.dtypes.astype(str),
        "null_pct": (df.isna().mean() * 100).round(2),
        "nunique": df.nunique(dropna=True),
    })

    numeric_cols = df.select_dtypes(include=["number"]).columns
    if target_col in numeric_cols:
        corr = df[numeric_cols].corr(numeric_only=True)[target_col].abs()
        summary["abs_target_corr"] = corr.round(4)

    return summary.sort_values(by=["null_pct", "nunique"], ascending=[False, True])
```

## Statistical Checks Worth Keeping in Code

| Diagnostic Check | Underlying Question | Engineering Action |
| :--- | :--- | :--- |
| Missingness by Cohort | Are nulls random (MCAR) or tied to an old app version? | Stratify imputation or preserve explicit `is_missing` indicator |
| Temporal Split Audit | Does random K-fold leak future seasonality backward? | Enforce strict chronological train/validation/test cutoffs |
| Skew & Outlier Ratio | Are heavy tails real enterprise buyers or test bots? | Inspect quantile caps and separate robust scale transforms |
| Hypothesis Verification | Is an A/B lift distinguishable from sampling noise? | Report confidence intervals alongside raw conversion deltas |

## Quantifying Uncertainty Beyond Point Estimates

A single accuracy score or average order value hides variance. Standardizing sample comparisons with explicit confidence intervals keeps stakeholder reporting honest—especially when traffic segments across vendor categories vary in sample size:

$$
\text{CI}_{95\%} = \bar{x} \pm z_{0.975} \cdot \frac{s}{\sqrt{n}}
caption: Equation 1 — Asymptotic 95% confidence interval communicating sample-size uncertainty around segment estimates.
$$

:::references
- Jomo Kenyatta University of Agriculture and Technology (JKUAT) — BSc Data Science & Analytics statistical inference and regression coursework
- McKinney, W. — Python for Data Analysis (Tabular profiling & time-indexed slicing)
- James, Witten, Hastie & Tibshirani — An Introduction to Statistical Learning
:::
