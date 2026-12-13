---
order: 5
slug: etl-vs-elt-architectural-tradeoffs
title: ETL vs. ELT: Understanding the Architectural & Cloud Trade-offs
subtitle: When pre-load transformation saves cloud storage costs versus when raw warehouse loading wins on iteration speed and lineage.
category: Cloud & Infrastructure
tags: [ETL vs ELT, Cloud Warehouses, Terraform, AWS, Data Infrastructure]
status: Architectural Note · Proposed Series
dateLabel: Proposed Series · Essay 05
featured: false
coverKey: default_cloud
coverAlt: Architectural cloud infrastructure comparison diagram
coverCaption: Plate 05 — Decoupled storage and compute boundaries in cloud data platforms.
excerpt: Choosing between ETL and ELT is less about hype and more about storage-compute economics, schema volatility, PII compliance, and team skills.
relatedProjectIds: [blueprint-data-pipeline, blueprint-cloud-platform]
---

## Why the Transformation Boundary Moved

Historically, storage and compute inside relational databases were tightly coupled and expensive. Transforming data in an external Python or Java cluster *before* loading (ETL) avoided wasting scarce database cycles. Once cloud warehouses decoupled cheap object storage from elastic SQL compute, loading raw data first and transforming inside the warehouse (ELT) became practical even for lean engineering teams.

> Deciding where transformations execute is fundamentally a decision about cost predictability, compliance boundaries, and schema agility. — Infrastructure Trade-off

## Comparing Operational Profiles

| Dimension | Classic ETL (Transform Before Load) | Modern ELT (Load Raw, Transform in Warehouse) |
| :--- | :--- | :--- |
| Primary Compute Engine | Dedicated Python / Spark workers | Elastic cloud warehouse SQL (dbt + PostgreSQL / Snowflake) |
| Raw History Retention | Often discarded after transformation | Immutable landing tables preserved for backfill replay |
| Sensitive PII Handling | Mask or drop fields *prior* to storage | Requires strict landing-zone IAM isolation and column masking |
| Cost Predictability | Bounded worker memory & runtime | Scales cleanly if materialized models control scan volume |

## Declarative Cloud Boundaries with Terraform

Whether running ETL workers or ELT SQL transforms, provisioning raw landing buckets and IAM policies manually inside cloud consoles causes configuration drift. Codifying storage retention and least-privilege access in Terraform enforces repeatability from day one:

```hcl storage_boundaries.tf
resource "aws_s3_bucket" "raw_landing" {
  bucket = "okwirri-data-platform-raw-staging"
}

resource "aws_s3_bucket_lifecycle_configuration" "raw_retention" {
  bucket = aws_s3_bucket.raw_landing.id

  rule {
    id     = "archive-raw-partitions"
    status = "Enabled"

    transition {
      days          = 30
      storage_class = "STANDARD_IA"
    }
  }
}
```

## Choosing Pragmatically for Emerging Data Teams

For early-stage teams running PostgreSQL and Python on modest cloud budgets, a **hybrid ELT** model works remarkably well: sanitize sensitive PII or malformed records during Python extraction, land immutable JSON/Parquet or staging tables cheaply, and execute versioned SQL/dbt models for analytical marts.

:::references
- Fivetran & dbt Architectural Guides — Modern ELT Trade-offs
- HashiCorp Terraform AWS Provider Documentation
:::
