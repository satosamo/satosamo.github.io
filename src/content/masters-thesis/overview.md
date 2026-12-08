---
title: Overview
summary: Title, supervisor, abstract, and where the thesis stands.
glyph: thesis
---

## Modern Techniques for Medical Data Imaging on Consumer-Grade Hardware

- **Programme:** MSc Computer Science
- **Faculty:** Faculty of Mathematics, Physics and Informatics, Comenius University Bratislava
- **Department:** Department of Computer Science
- **Supervisor:** doc. RNDr. Pavel Chalmovianský, PhD.
- **Pre-defence:** 10 February 2027
- **Submission:** 7 May 2027
- **Assignment:** [PDF](/assets/thesis-literature/thesis-assignment.pdf)

## Abstract

Volumetric data from medical scans (e.g. CT, MRI) is essential for clinical analysis, medical education, and patient communication. However, achieving photorealistic rendering of this data using traditional methods often either compromises real-time rendering times or requires expensive hardware, limiting its accessibility.

This thesis proposes a novel rendering framework to address this limitation. We will investigate the use of path tracing combined with splatting methods to render medical volumetric data. Together with targeted performance optimizations, we aim to achieve photorealistic and real-time results on consumer-grade GPUs.

The efficacy of the proposed method will be evaluated through its performance and visual fidelity will be benchmarked against traditional volume rendering techniques. The diagnostic quality of the resulting visualizations will be qualitatively assessed in consultation with medical professionals.

## Where it stands

The pipeline has a first version of each stage: data preparation, a path tracer, and a Gaussian-splat viewer that runs on the PC and in VR. The [roadmap](/masters-thesis/roadmap/) lists what is done and what comes next. The [literature](/masters-thesis/literature/) page is the reading guide and source catalogue. [Theory](/masters-thesis/theory/) holds the derivations and concepts behind the code, and [experiments](/masters-thesis/experiments/) records what was tried and measured. The first year's proposal and seminar slides are in the [2025/26 archive](/masters-thesis/archive/).
