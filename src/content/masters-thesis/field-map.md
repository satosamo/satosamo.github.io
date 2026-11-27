---
title: Map of the Field
summary: Where the thesis sits among cinematic rendering, Gaussian primitives and Gaussian volume encodings. State of 3 November 2026.
glyph: compass
tags: [msc-cs]
draft: true
---

This page is drawn from 61 paper and tool notes kept in the thesis repository. 25 of those papers were read in full, 4 from the abstract only, and the rest from the abstract plus a project page, repository or documentation. Anything not read in full is provisional.

## The chain, and who already covers which part

The thesis builds one pipeline on clinical CT/MR data. Every link exists somewhere in the literature, but nobody found in this search does all of them together. The step marked in blue is the one with no medical precedent.

<div class="fig">
<svg class="fig-svg" viewBox="0 0 640 316" role="img" aria-labelledby="fm-chain-t">
<title id="fm-chain-t">The five-step thesis pipeline with the existing work that covers each step</title>
<defs><marker id="fm-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="fig-arrowhead" d="M0 0 L10 5 L0 10 z"/></marker></defs>
<text class="fig-label" x="0" y="14">input: clinical CT / MR voxels</text>
<rect class="fig-box" x="0" y="26" width="210" height="42" rx="6"/>
<text class="fig-text" x="105" y="51" text-anchor="middle">fit scalar Gaussians</text>
<line class="fig-arrow" x1="105" y1="70" x2="105" y2="80" marker-end="url(#fm-arrow)"/>
<rect class="fig-box" x="0" y="86" width="210" height="42" rx="6"/>
<text class="fig-text" x="105" y="111" text-anchor="middle">splat for interaction</text>
<line class="fig-arrow" x1="105" y1="130" x2="105" y2="140" marker-end="url(#fm-arrow)"/>
<rect class="fig-box fig-box-hi" x="0" y="146" width="210" height="42" rx="6"/>
<text class="fig-text" x="105" y="171" text-anchor="middle">path-trace with scattering</text>
<line class="fig-arrow" x1="105" y1="190" x2="105" y2="200" marker-end="url(#fm-arrow)"/>
<rect class="fig-box" x="0" y="206" width="210" height="42" rx="6"/>
<text class="fig-text" x="105" y="231" text-anchor="middle">compare against DVR</text>
<line class="fig-arrow" x1="105" y1="250" x2="105" y2="260" marker-end="url(#fm-arrow)"/>
<rect class="fig-box" x="0" y="266" width="210" height="42" rx="6"/>
<text class="fig-text" x="105" y="291" text-anchor="middle">assess with clinicians</text>
<path class="fig-bracket" d="M222 26 H228 V128 H222"/>
<text class="fig-label strong" x="240" y="56">Represent family: VEG, W-VEG, Martin et al.</text>
<text class="fig-label" x="240" y="70">scalar per Gaussian, transfer function live,</text>
<text class="fig-label" x="240" y="84">but splatting or emission-absorption only,</text>
<text class="fig-label" x="240" y="98">and mostly scientific, not clinical, data</text>
<path class="fig-bracket" d="M222 146 H228 V188 H222"/>
<text class="fig-label strong" x="240" y="153">the gap</text>
<text class="fig-label" x="240" y="167">cinematic rendering scatters, but through voxels</text>
<text class="fig-label" x="240" y="181">bake / assist: Gaussians store or cache its output</text>
<text class="fig-label" x="240" y="195">Condor 2025: exact Gaussian transmittance, not medical</text>
<path class="fig-bracket" d="M222 206 H228 V248 H222"/>
<text class="fig-label" x="240" y="231">baseline: 3D Slicer ray casting (classic DVR)</text>
<path class="fig-bracket" d="M222 266 H228 V308 H222"/>
<text class="fig-label" x="240" y="284">existing studies: small Likert opinion studies</text>
<text class="fig-label" x="240" y="298">a design to copy: Cardobi et al. 2023</text>
</svg>
</div>

The gap is real but narrowing quickly: three relevant preprints appeared between July and September 2026. Check again before writing related work.

## The three building blocks

### 1. Path tracing of medical volumes ("cinematic rendering")

- **Industry standard.** Siemens Cinematic Rendering ([Engel, GTC 2016](https://on-demand.gputechconf.com/gtc/2016/presentation/s6535-klaus-engel-real-time-monte-carlo-path-tracing-medical-volume-data.pdf); [products](https://www.siemens-healthineers.com/digital-health-solutions/cinematic-rendering)) is a volumetric path tracer with multiple scattering, HDR light probes and progressive accumulation. It is closed source. The original GTC link now redirects; it was read via the Wayback Machine.
- **Open source is thin.**
  - [Exposure Render](https://pmc.ncbi.nlm.nih.gov/articles/PMC3388083) (Kroes 2012) is the open reference design, but its code has been dead since 2018.
  - [NVIDIA Clara Viz](https://github.com/NVIDIA/clara-viz) has an Apache wrapper, but its renderer is a closed binary that runs on Linux only.
  - [MeVisLab Path Tracer](https://www.mevislab.de/pathtracer) is free for academics but closed source.
  - [VolView's "cinematic" mode](https://www.kitware.com/cinematic-volume-rendering/) is not Monte Carlo.
  - [3D Slicer](https://slicer.readthedocs.io/en/latest/user_guide/modules/volumerendering.html) only ray-casts (classic DVR).
  - The only mainstream open path tracer for volumes is ParaView with [OSPRay](https://github.com/RenderKit/ospray).
- **Clinical evidence.** Readers consistently rate cinematic rendering above DVR on Likert scales for depth, realism and anatomy. The studies are small, single-centre and opinion-based, often use weak DVR presets, and show no measured outcome benefit. A study design worth copying: [Cardobi et al. 2023](https://www.mdpi.com/2313-433X/9/2/24).
- **The maths is textbook.** Delta tracking, ratio tracking, a majorant grid, next-event estimation and the Henyey-Greenstein phase function. See [Novák et al. 2018](https://cs.dartmouth.edu/wjarosz/publications/novak18monte.html) and [PBRT, 4th ed.](https://pbr-book.org/4ed/contents)

### 2. Gaussian primitives (general, not medical)

- **Splatting.** [3DGS](https://arxiv.org/abs/2308.04079) (Kerbl 2023) projects each Gaussian to the screen, sorts by centre depth and alpha-blends. It is fast but only approximate: it uses peak opacity, not an integral, and ignores overlap.
- **Ray tracing.** [3DGRT](https://arxiv.org/abs/2407.07090) / [3DGUT](https://arxiv.org/abs/2412.12507) (NVIDIA, 2024–25) put Gaussians into an OptiX BVH. It is still alpha compositing, just in exact ray order.
- **Volumetrically exact.** Condor et al. 2025, [*Don't Splat your Gaussians*](https://arxiv.org/abs/2405.15425). A Gaussian's optical depth along a ray has a closed form (erf). Overlapping Gaussians add their optical depths. Free-flight sampling is analytic for one Gaussian and uses Newton's method for a mixture. This is the paper the thesis path tracer rests on. Parts of it are in [Mitsuba 3](https://github.com/mitsuba-renderer/mitsuba3) from version 3.7.
- **Codebases to build on.** [gsplat](https://arxiv.org/abs/2409.06765), [3dgrut](https://github.com/nv-tlabs/3dgrut), [Brush](https://github.com/ArthurBrussee/brush), [vk_gaussian_splatting](https://github.com/nvpro-samples/vk_gaussian_splatting) and Condor's code are Apache or MIT, so they are reusable. Inria's original 3DGS and its derivatives ([EVER](https://arxiv.org/abs/2410.01804), [StopThePop](https://arxiv.org/abs/2402.00525)) are **non-commercial only**.

### 3. Gaussians applied to volume data: the direct neighbours

| Family | Idea | Who | Limitation |
|---|---|---|---|
| Bake | Path-trace offline, train 3DGS on the images, splat live | [Niedermayr 2024](https://arxiv.org/abs/2404.11285) (TUM/Siemens), [ClipGS 2025](https://arxiv.org/abs/2507.06647), [FactorSplat](https://arxiv.org/abs/2610.02382), [CTBakeGS 2026](https://arxiv.org/abs/2610.37406) | Lighting frozen; each paper adds one knob (clip plane, layers, presets). Crowded. |
| Assist | Live path tracer, Gaussians as a cache or periphery | [GSCache](https://arxiv.org/abs/2507.19718) (VIS 2025), [Kleinbeck 2026](https://arxiv.org/abs/2601.22026) (foveated VR) | Two papers only; strong groups |
| Represent | The volume *is* a Gaussian mixture with a scalar per Gaussian; TF and lighting stay live | [VEG](https://arxiv.org/abs/2504.13339) (TVCG 2026), [W-VEG](https://arxiv.org/abs/2607.01164) (Jul 2026), Martin et al. ([Aug](https://arxiv.org/abs/2608.14112) and [Sep](https://arxiv.org/abs/2609.16024) 2026), [Sharma & Schmalstieg 2025](https://arxiv.org/abs/2509.11377), [Mathur & Sharma 2026](https://arxiv.org/abs/2607.25377) | Mostly scientific data; only splatting or emission-absorption ray marching; no scattering |

## The fit is far behind

The seminar prototype fitted Gaussians at about 1.3× compression. The published scalar-Gaussian encoders reach similar or better PSNR with one to two orders of magnitude more compression.

<div class="fig">
<svg class="fig-svg" viewBox="0 0 640 280" role="img" aria-labelledby="fm-psnr-t">
<title id="fm-psnr-t">PSNR against compression ratio: W-VEG, Martin et al. and the seminar prototype</title>
<text class="fig-label" x="0" y="12">PSNR (dB)</text>
<line class="fig-grid" x1="60" y1="80" x2="610" y2="80"/>
<line class="fig-grid" x1="60" y1="155" x2="610" y2="155"/>
<line class="fig-grid" x1="60" y1="230" x2="610" y2="230"/>
<text class="fig-label" x="52" y="84" text-anchor="end">40</text>
<text class="fig-label" x="52" y="159" text-anchor="end">35</text>
<text class="fig-label" x="52" y="234" text-anchor="end">30</text>
<line class="fig-grid" x1="60" y1="230" x2="60" y2="235"/>
<line class="fig-grid" x1="231.9" y1="230" x2="231.9" y2="235"/>
<line class="fig-grid" x1="403.8" y1="230" x2="403.8" y2="235"/>
<line class="fig-grid" x1="575.6" y1="230" x2="575.6" y2="235"/>
<text class="fig-label" x="60" y="250" text-anchor="middle">1×</text>
<text class="fig-label" x="231.9" y="250" text-anchor="middle">10×</text>
<text class="fig-label" x="403.8" y="250" text-anchor="middle">100×</text>
<text class="fig-label" x="575.6" y="250" text-anchor="middle">1000×</text>
<text class="fig-label" x="335" y="274" text-anchor="middle">compression ratio (log scale)</text>
<line class="fig-radius" x1="88" y1="154" x2="365" y2="145"/>
<text class="fig-label" x="227" y="138" text-anchor="middle">≈ 50× more compression, similar PSNR</text>
<polyline class="fig-line-a" points="370.4,50.3 473.9,92.2 577.4,118.4"/>
<g><title>W-VEG, vertebra CT 512³: 41.98 dB at 64×</title><circle class="fig-hit" cx="370.4" cy="50.3" r="12"/><circle class="fig-pt fig-pt-a" cx="370.4" cy="50.3" r="5"/></g>
<g><title>W-VEG, vertebra CT 512³: 39.19 dB at 256×</title><circle class="fig-hit" cx="473.9" cy="92.2" r="12"/><circle class="fig-pt fig-pt-a" cx="473.9" cy="92.2" r="5"/></g>
<g><title>W-VEG, vertebra CT 512³: 37.44 dB at 1024×</title><circle class="fig-hit" cx="577.4" cy="118.4" r="12"/><circle class="fig-pt fig-pt-a" cx="577.4" cy="118.4" r="5"/></g>
<g><title>Martin et al., Chameleon, 1.4M Gaussians: 35.7 dB at 67×</title><circle class="fig-hit" cx="373.9" cy="144.5" r="12"/><circle class="fig-pt fig-pt-b" cx="373.9" cy="144.5" r="5"/></g>
<g><title>Seminar prototype: 35 dB at 1.3×</title><circle class="fig-hit" cx="79.6" cy="155" r="12"/><circle class="fig-pt fig-pt-c" cx="79.6" cy="155" r="5"/></g>
<text class="fig-label" x="384" y="42">W-VEG · vertebra CT 512³</text>
<text class="fig-label" x="388" y="149">Martin et al. · Chameleon</text>
<text class="fig-label" x="72" y="176">seminar prototype</text>
</svg>
<p class="fig-note">Numbers as reported in each source, on different datasets. The papers may normalise PSNR differently (data range), so this shows the size of the gap, not an exact comparison.</p>
</div>

| Method | Data | PSNR | Compression | Source |
|---|---|---|---|---|
| W-VEG | Vertebra CT, 512³ | 41.98 / 39.19 / 37.44 dB | 64× / 256× / 1024× | [arXiv 2607.01164](https://arxiv.org/abs/2607.01164) |
| Martin et al. (fixed budget) | Chameleon, 1.4M Gaussians | 35.7 dB | 67× | [arXiv 2608.14112](https://arxiv.org/abs/2608.14112) |
| Seminar prototype | — | 35 dB | 1.3× | own seminar work |

Their recipes are published: error-driven densification, structure-tensor initialisation, 5σ truncation and kernel-regression blending. **Reusing a published fitting method looks like the right move**, rather than tuning a custom one.

## What can be built on, and where it runs

| Tool | Use | License | Laptop (GTX 1060) | Desktop (RTX 4060 Ti) |
|---|---|---|---|---|
| [Mitsuba 3](https://github.com/mitsuba-renderer/mitsuba3) | Reference images, heterogeneous volumes, Condor primitives | BSD | CPU (`llvm`) variants; CUDA variant should run, untested | yes |
| [OptiX 9](https://developer.nvidia.com/designworks/optix/download) | Ray tracing Gaussians on RT cores, AI denoiser | NVIDIA SDK license | **no**: 9.1 needs a driver Pascal does not get; 9.0 on Pascal unverified | yes |
| [3dgrut](https://github.com/nv-tlabs/3dgrut) | Reference design for Gaussians in OptiX | Apache-2.0 | no | yes, untested |
| [gsplat](https://arxiv.org/abs/2409.06765) | Splatting (CUDA) | Apache-2.0 | untested (Windows wheels exist) | untested |
| [OIDN](https://www.openimagedenoise.org/) | Denoiser | Apache-2.0 | CPU only (GPU backend needs Turing+) | GPU |
| [3D Slicer](https://slicer.readthedocs.io/en/latest/user_guide/modules/volumerendering.html) | External DVR baseline | BSD-style | yes | yes |
| skimage / [lpips](https://github.com/richzhang/PerceptualSimilarity) / [flip-evaluator](https://research.nvidia.com/publication/2020-07_flip) | PSNR, SSIM, LPIPS, FLIP | open | yes | yes |

Nothing in this table has been run in the thesis repository yet.

## Open questions for the supervisor

1. **Contribution.** The full chain (scalar Gaussian fit, splatting plus a scattering path tracer, live transfer function, on clinical data, with clinician feedback) as a system thesis, or a narrower technical claim?
2. **Fitting.** Reimplement a published method (Martin or W-VEG; neither has released code) instead of developing a custom one?
3. **Clinician study.** A Cardobi-style opinion study (paired images, Likert scale, Wilcoxon test, about 5 readers), or something task-based?

<details>
<summary>Corrections to the earlier notes</summary>

- GSCache is an IEEE VIS 2025 paper; no TVCG DOI was found. Its authors are mostly at UC Davis and NVIDIA, not Groningen.
- The paper listed as "Hofmann et al., TVCG 2021" is actually [Iglesias-Guitian, Mane, Moon, TVCG 28(7), 2022](https://arxiv.org/abs/2106.08034).
- [Multi-Layer Gaussian Splatting for anatomy](https://arxiv.org/abs/2410.16978) is TVCG 2025, not 2024.
- Kleinbeck's Gaussians are generated in "about 1.0–1.1 s", not "under a second".
- The earlier notes missed VEG, W-VEG, Martin's second paper, FactorSplat and CTBakeGS.
- All arXiv IDs in the earlier notes resolve to the claimed papers.

</details>
