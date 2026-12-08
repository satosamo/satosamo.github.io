---
title: Delta Tracking with a Global Majorant
summary: How the path tracer samples free-flight distances through a CT volume, and why the estimator is unbiased.
---

*Drafted by Claude, reviewed by Matej (2026-12-07).*

The path tracer in `render.py` samples how far light travels through
the CT volume by delta tracking (also called Woodcock tracking or the null-collision algorithm).
This page derives it and names, for each step, the line of the kernel that does it. The survey by
[Novák et al.](/masters-thesis/literature/#novak-survey) (section 4.2.1) is the main reference, the optical
model is from [Max](/masters-thesis/literature/#max), and [Hofmann and Evans](/masters-thesis/literature/#ray-tracing-gems-volume)
show how far the same loop can be pushed on a GPU.

## The medium

The transfer function maps the Hounsfield value at a point $\mathbf{x}$ to an extinction
coefficient $\sigma_t(\mathbf{x})$ per mm and an RGB albedo $\alpha(\mathbf{x}) \in [0,1]^3$, so the
scattering coefficient is $\sigma_s = \alpha\,\sigma_t$ and the rest, $(1-\alpha)\,\sigma_t$, is
absorbed. The kernel reads both with one medium query (`render.py:61`). The medium
emits nothing; light comes only from a constant environment $L_e$ outside the volume box.

Along a ray $\mathbf{x}_t = \mathbf{o} + t\,\boldsymbol{\omega}$ the transmittance, which Max calls
the transparency of the absorption-only model, is

$$
T(t) = \exp\!\left(-\int_0^t \sigma_t(\mathbf{x}_s)\,\mathrm{d}s\right).
$$

## The integral to estimate

With $d$ the distance to where the ray leaves the box (clipped to it, `render.py:46`)
and an isotropic phase function $f_p = 1/(4\pi)$, the radiance arriving at $\mathbf{o}$ from
direction $-\boldsymbol{\omega}$ is

$$
L(\mathbf{o}, \boldsymbol{\omega}) = \int_0^d T(t)\,\sigma_s(\mathbf{x}_t) \int_{S^2} f_p\, L(\mathbf{x}_t, \boldsymbol{\omega}')\,\mathrm{d}\boldsymbol{\omega}'\,\mathrm{d}t \;+\; T(d)\, L_e .
$$

If a distance $t$ is drawn with density $p(t) = \sigma_t(\mathbf{x}_t)\,T(t)$ on $[0, d)$, the
probability that no distance is drawn before $d$ is exactly $T(d)$. The one-sample estimator is then

$$
\langle L \rangle =
\begin{cases}
\alpha(\mathbf{x}_t)\, \langle L(\mathbf{x}_t, \boldsymbol{\omega}') \rangle & t < d,\ \boldsymbol{\omega}' \sim f_p, \\
L_e & \text{otherwise,}
\end{cases}
$$

because $T\,\sigma_s / (\sigma_t\,T) = \alpha$ and $f_p / p(\boldsymbol{\omega}') = 1$. The
transmittance cancels, so it never has to be computed. What remains is to sample $t$ from
$\sigma_t T$ when $\sigma_t$ varies from voxel to voxel and has no closed-form integral.

## Sampling with a majorant

Pick a constant $\bar\sigma \ge \sigma_t(\mathbf{x})$ for every $\mathbf{x}$ in the box, the
majorant, and add a fictitious null medium $\sigma_n = \bar\sigma - \sigma_t \ge 0$ that neither
absorbs nor scatters. The combined medium is homogeneous, so its free flights are exponential
and sampled by inversion, with $\xi$ uniform on $[0, 1)$:

$$
t \leftarrow t - \frac{\ln(1-\xi)}{\bar\sigma}.
$$

This is the free-flight step (`render.py:56`). At the tentative collision the
collision is real with probability $\sigma_t(\mathbf{x}_t)/\bar\sigma$ (the test, `render.py:62`),
otherwise it is null and the path flies on from $t$ in the same direction. If $t$ passes $d$ the
path escapes (`render.py:57`) and returns the throughput times $L_e$.

Why the first real collision has density $\sigma_t T$: the tentative collisions form a Poisson
process of rate $\bar\sigma$ along the ray. Keeping each point independently with probability
$\sigma_t(\mathbf{x}_t)/\bar\sigma$ thins it into an inhomogeneous Poisson process of rate
$\sigma_t(\mathbf{x}_t)$. The first point of that process lies in $[t, t + \mathrm{d}t)$ with
probability $\sigma_t(\mathbf{x}_t)\,T(t)\,\mathrm{d}t$, and the process has no point in $[0, d)$
with probability $T(d)$. Both are what the estimator above needs, so delta tracking is unbiased
for any majorant that is a true upper bound. The survey notes the catch: the density of a sample
is correct but its value cannot be evaluated, which rules out combining delta tracking with other
distance samplers by multiple importance sampling.

## The global majorant

The renderer uses one majorant for the whole box, the largest $\sigma_t$ of any transfer function knot (`transfer.py:47`),
uploaded with the scene (`model.py:67`) and read once per path
(majorant query, `render.py:45`). It is an exact bound for every volume: between
knots $\sigma_t$ is a convex combination of two knot values and outside them it is clamped to an end
knot, so $\sigma_t(\mathbf{x}) \le \max_k \sigma_{t,k}$ whatever Hounsfield value the volume lookup
returns. When the transfer function changes, the majorant changes with it (`render.py:141`)
and the volume does not have to be read again. A majorant of zero means the box is empty, and the
path sees the environment directly (`render.py:49`).

The price is speed, not correctness. A segment of length $\ell$ in which nothing real is hit costs
on average $\bar\sigma \ell$ tentative collisions, each a volume lookup. In a CT the air around the
patient has $\sigma_t \approx 0$ but a transfer function that shows bone has a large $\bar\sigma$,
so most lookups there end in null collisions. Hofmann and Evans replace the global bound with
local majorants over bricks of voxels, stepped through by a DDA, and name this as one of the main
sources of their speedup over a baseline that uses delta tracking with a global majorant, as here.

## After a real collision

At a real collision the path scatters, which is the first case of the estimator:

- The throughput is multiplied by the albedo (`render.py:66`), one factor per colour
  channel. This works because $\sigma_t$ is the same for all three channels, so one distance
  sample serves all of them.
- Russian roulette keeps the path (`render.py:67`) with probability
  $q = \min(\max_c \beta_c, 1)$, where $\beta$ is the throughput, and
  divides by $q$ (`render.py:70`) when it survives, so the
  expected value is unchanged. Nothing else ends a path: with albedo 1 the throughput stays 1 and
  the path ends only when it escapes.
- The new direction is drawn uniformly on the sphere (`render.py:72`), so $f_p/p = 1$.

Delta tracking then starts again from the collision point inside the box.

## Alpha and depth from the same paths

The first segment of a path lies on the camera ray, so its first real collision, if any, is
recorded (`render.py:65`) as the distance from the eye. The share of a pixel's
samples that had one estimates the opacity $1 - T(d)$ along the camera ray, and the mean recorded
distance over those samples estimates the expected depth of the first real collision given that
there is one (the per-pixel averages, `render.py:103`).

*From the thesis monorepo at commit `c42b290`. The code it refers to is in that repository, which is private.*
