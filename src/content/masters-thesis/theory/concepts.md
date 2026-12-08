---
title: Concepts
summary: Short definitions of the rendering and VR terms the thesis code depends on.
---

### Single-Pass rendering
- Renders both eyes of a stereo (VR) frame in one pass over the scene, instead of one pass per eye.
- In Unity the current form is Single-Pass Instanced: each draw call is issued once with doubled instance count, and each instance writes to its eye's slice of a two-layer texture array.
- Shaders must be stereo-aware (Unity's stereo macros select the eye's view/projection matrix and target slice), otherwise only one eye renders correctly.

### Multi-Pass rendering in Unity for VR
- Renders the scene twice per frame, once for the left eye and once for the right eye, each into its own render target.
- Culling and shadow work can be shared, but every draw call, state change and render pass is repeated for the second eye.
- Most compatible mode: ordinary shaders, compute passes and post-processing work unchanged, as for a regular camera.

### Single-Pass vs Multi-Pass rendering in Unity for VR
- Single-Pass roughly halves CPU-side cost (draw calls, state changes, pass setup); pixel shading work on the GPU stays about the same, since both eyes still cover the same pixels.
- Multi-Pass costs more CPU time but needs no shader changes, so it is the safe choice for custom shaders, compute-based renderers and third-party effects.
- Choose Single-Pass when CPU-bound and every shader in the pipeline supports instanced stereo; fall back to Multi-Pass when a shader renders to one eye only or breaks.

### SplatXR
- Unity toolkit for 3D Gaussian splats in XR ([catalogue entry](/masters-thesis/literature/#splatxr)), from Princeton (UIST 2026). Built for standalone Quest 3 and tested up to 200k splats per scene.
- Each splat is a quad in an ordinary mesh with a transparent shader. The CPU sorts the splats far to near about once a second.
- After each sort it rebuilds and re-uploads the whole mesh, on the main thread everywhere except Android. Large models freeze: 0.5 s for 952k splats, 2–3 s for 4.8M on a GTX 1060.

### SplatXR with the order-buffer fix
- SplatXR changed so the splat data goes to the GPU once and the mesh holds only static quad corners.
- After each sort only the new order is uploaded, 4 B per splat instead of 328 B. The vertex shader finds its splat through `SV_VertexID` and the order buffer.
- Removes the freeze and keeps Single-Pass Instanced stereo. The sort stays on the CPU, so the draw order can lag behind for multi-million-splat models.

### UnityGaussianSplatting
- Gaussian splat renderer for Unity by Aras Pranckevičius (MIT). Built for desktop GPUs on D3D12, Vulkan or Metal, for scenes of millions of splats.
- Splats stay in GPU buffers and are radix-sorted on the GPU, about 1 ms for 6M splats on an RTX 3080 Ti. Keeps spherical harmonics up to degree 3 and has a sort-free stochastic mode.
- XR is documented for Multi-Pass only. The author plans no significant further development (Nov 2026).

*From the thesis monorepo at commit `c42b290`.*
