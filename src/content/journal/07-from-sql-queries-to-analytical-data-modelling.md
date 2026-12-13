---
order: 7
slug: from-sql-queries-to-analytical-data-modelling
title: From SQL Queries to Analytical Data Modelling & African Tech Perspectives
subtitle: Bridging JKUAT statistical training, Kimball star schemas, and building durable technical foundations in Kenya’s engineering ecosystem.
category: Engineering Perspectives
tags: [Data Modelling, SQL, Statistics, Kenya Tech, JKUAT]
status: Study Monograph · Working Essay
dateLabel: Proposed Series · Essay 07
featured: false
coverKey: default_perspective
coverAlt: Dimensional modelling star schema and perspective sketch
coverCaption: Plate 07 — Connecting dimensional schemas with rigorous statistical inference.
excerpt: Moving beyond ad-hoc SELECT queries into star schemas, cohort window functions, statistical sanity checks, and growing as an emerging engineer in Kenya.
relatedProjectIds: [blueprint-analytics-bi, camdell-architecture]
---

## Beyond Ad-Hoc Joins

Every backend developer knows how to write SQL joins against normalized application tables (`users`, `orders`, `payments`, `addresses`). Yet when business analysts ask questions across time—*What was regional gross merchandise mix before and after category onboarding?*—multi-hop 3NF joins quickly become brittle, repetitive, and prone to subtle fan-out duplication.

Analytical data modelling reorganizes operational entities into **fact tables** (measurable events at an explicit grain) surrounded by **conformed dimension tables** (descriptive context like time, geography, vendor, and product tier).

## Window Functions & Statistical Sanity Checks

Pairing SQL window functions with statistical reasoning learned in my ongoing BSc in Data Science and Analytics at JKUAT helps avoid classic interpretation errors such as **Simpson’s Paradox**—where an aggregate platform average reverses trend when broken out by city or vendor tier.

Let $\bar{Y}_{\text{agg}}$ denote an overall metric pooled across regional segments $g \in \{1, \dots, K\}$ with segment shares $w_g$:

$$
\bar{Y}_{\text{agg}} = \sum_{g=1}^{K} w_g \bar{Y}_g
caption: Equation 1 — Aggregate rates depend on subgroup mix weights w_g, requiring stratified SQL slices before drawing causal conclusions.
$$

```sql rolling_regional_metrics.sql
-- Stratified 7-day rolling completion ratio preventing mix-shift blind spots
WITH daily_region_stats AS (
    SELECT
        order_date,
        region_code,
        COUNT(*) AS total_orders,
        COUNT(*) FILTER (WHERE status = 'completed') AS completed_orders
    FROM marts.fct_orders
    GROUP BY order_date, region_code
)
SELECT
    order_date,
    region_code,
    SUM(completed_orders) OVER w_7d::numeric / NULLIF(SUM(total_orders) OVER w_7d, 0) AS rolling_7d_completion_rate
FROM daily_region_stats
WINDOW w_7d AS (
    PARTITION BY region_code
    ORDER BY order_date
    ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
);
```

## Building Systems Depth from Kenya

Across Kenya and East Africa, mobile-first commerce, fintech rails, logistics networks, and agricultural/healthcare platforms generate rich operational telemetry every day. Yet organizations increasingly need engineers who do not treat *software* and *data* as separate worlds—people who can ship a clean Laravel or Node.js API **and** design the PostgreSQL warehouse, quality assertions, and analytical models that turn raw records into reliable decisions.

Growing from commercial application engineering while completing formal statistical and analytical training at JKUAT is my deliberate path toward contributing to that ecosystem.

:::references
- Ralph Kimball — Star Schema & Fact-Table Grain Discipline
- JKUAT BSc Data Science & Analytics — Probability, Regression & Statistical Inference
:::
