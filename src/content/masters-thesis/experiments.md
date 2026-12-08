---
title: Experiments
summary: What was tried, measured and concluded, from the first path-traced sphere to the VR viewer's freeze fix.
---

Each experiment answers one question, with the command that produced the result and the conclusion drawn from it. All runs are on a GTX 1060 unless stated otherwise.

## 001 Sphere demo render

**Question.** Does the first path tracer produce a sensible image end to end, and is it reproducible?

**Setup.** A synthetic volume: a sphere of radius 30 mm at 1000 HU in air (−1000 HU), 64³ voxels of 1 mm. The transfer function leaves air empty and gives the sphere $\sigma_t = 0.1$ /mm and albedo (0.9, 0.6, 0.4). White environment, camera 200 mm away, vertical field of view 25°, 256 × 192 pixels, 256 samples per pixel.

**Result.** 0.055 s per frame after the kernel loads. The centre pixel is (0.67, 0.26, 0.14) in linear RGB and the background is exactly 1.

![A soft-edged, warm orange disc on a white background: the path-traced sphere.](/assets/thesis-experiments/001-sphere-demo.png)

*The sphere demo, sRGB preview.*

**Conclusion.** The image is a warm disc with soft edges on white. The same seed gives bit-identical output, which a test checks.

## 002 CT Lung v2 render

**Question.** Does a CT scan prepared by the data-prep stage render from the front, the right way up and the right way round?

**Setup.** A chest CT of 512 × 512 × 280 voxels (0.785 × 0.785 × 1.25 mm) in the LPS frame. First-try transfer function: air and lung empty, fat faint yellow, soft tissue faint red, bone dense and near white. One frontal shot, then a ring of 8 shots 45° apart around the vertical axis, 512 × 384 pixels at 256 samples per pixel.

**Result.** One frontal shot takes 10.4 s for the whole command, 7.1 s of it the render call including the volume upload. The ring of 8 takes 57.9 s.

**Conclusion.** The frontal shot shows ribs, sternum and clavicles, head up. Left and right cannot be seen in the image but follow from the data and the camera: the scan is LPS, so the patient's left is on the image's right. The ring turns the chest in 45° steps, and the scanner couch shows as flat slabs behind the back. The default camera distance fits the whole box, couch and air included, so the body fills only about half the frame.

*No images here: the source and licence of this scan are not yet recorded.*

## 003 Why the VR viewer freezes

**Question.** The Gaussian-splat viewer, built in Unity on SplatXR, freezes every few seconds, both in a desktop window and in a Quest 2 over Link. Is the cause SplatXR rebuilding its whole mesh on the main thread after every sort?

**Setup.** Unity Profiler captures in a 1280 × 720 window and over Link, for a whole-body model of 952,532 Gaussians and a brain model of 4,844,869.

**Result.** In the window the body froze every 1.76 s for about 0.8 s, in three spike frames of roughly 520, 280 and 60 ms. The brain froze every 8.4 s for about 4.4 s. Nearly all of the first spike is SplatXR's `Update`: it rebuilds the mesh, sets the vertices, five UV channels and the indices again, and the render thread then creates and uploads new GPU buffers. Over Link the cause is the same, and the headset shows each freeze as the model stopping while head tracking stays smooth.

[![Unity Profiler timeline of one 1.63 s frame: the main thread is almost entirely inside BaseRendererSplatXR.Update, most of it in five CopyChannels calls.](/assets/thesis-experiments/003-body-first-mesh-timeline.png)](/assets/thesis-experiments/003-body-first-mesh-timeline.png)

*Before the fix, whole body: the mesh build right after the load, a 1.63 s frame with 1.19 s in `CopyChannels`. Each later rebuild costs about 0.5 s in the same calls.*

**Conclusion.** The cause is the rebuild. Every sort rewrites all vertex data in sorted order, even though the index buffer never changes. The freeze period is not SplatXR's 1 s sorting rate but sort plus rebuild, because a new sort starts only after the last mesh was set.

## 004 The freeze fix

**Question.** Does uploading the splats to the GPU once, and then only the sort order after each sort, remove the freeze without changing the image? See [SplatXR with the order-buffer fix](/masters-thesis/theory/concepts/#splatxr-with-the-order-buffer-fix).

**Setup.** As in 003, in the window. The vertex shader looks each splat up through `SV_VertexID` and the order buffer, so a sort uploads 4 bytes per splat instead of 328.

**Result.**

| | body, before | body, after | brain, before | brain, after |
|---|---|---|---|---|
| Spike frames after the first mesh | 43, every 1.76 s | none, longest 15 ms | 26, every 8.44 s | none, longest 26 ms |
| Ordinary frame (median) | 4.69 ms | 4.16 ms | 13.65 ms | 13.40 ms |
| Main-thread `Update` in a frame with an upload | 473 ms | 2.29 ms at most | 2030 ms | 10.37 ms at most |
| Worst frame | ~520 ms | 7 ms | ~2200 ms | 35 ms |

Worst frame: before the fix, the first spike frame in the capture; after it, the worst reading of the frame-time overlay in the window. Screenshots from the front and from behind are pixel-identical before and after the fix (mean and maximum difference 0).

[![Unity Profiler timeline of the longest frame after the fix: 14.85 ms, the main thread mostly waiting on the swap chain.](/assets/thesis-experiments/004-body-longest-frame-timeline.png)](/assets/thesis-experiments/004-body-longest-frame-timeline.png)

*After the fix, whole body: the longest frame of the capture, 14.85 ms, most of it the main thread waiting for the GPU.*

**Conclusion.** In the window the fix removes the freeze, and ordinary frames got slightly faster. Each sort now costs one upload of an order buffer: about 1 ms of main thread for the body and 5–10 ms for the brain, which fits inside the brain's GPU-bound 13.4 ms frame. The sort itself is still on the CPU, so for multi-million-splat models the draw order can lag behind the camera. The headset measurement over Link is still to come.

*From the thesis monorepo at commit `c42b290`.*
