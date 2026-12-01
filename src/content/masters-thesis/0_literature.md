---
title: "Literature"
summary: "Reading guide and source catalogue for cinematic medical volume rendering with Gaussian splatting in consumer VR."
templateEngineOverride: njk
---
<link rel="stylesheet" href="/assets/css/thesis-literature.css">
<div class="literature">
  <p class="literature-meta">{{ literature.referenceCount }} references{% if literature.checkedOn %} · Research checked <time datetime="{{ literature.checkedOn | escape }}">{{ literature.checkedOnLabel | escape }}</time>{% endif %}</p>
  <nav class="literature-nav" aria-label="Literature page sections">
    <a href="#reading">Reading path</a>
    <a href="#positioning">Prior work</a>
    <a href="#catalogue">Source catalogue</a>
    <a href="{{ literature.assets }}/catalogue.json" download>Catalogue JSON</a>
    <a href="{{ literature.assets }}/literature.bib" download>BibTeX</a>
  </nav>
  <section id="reading">
    <h2>Reading path</h2>
    <p>The thesis specification starts with CT or MRI scans, traces reference views on a preparation GPU, and fits a compact Gaussian model for VR playback. It then adds server-driven updates after edits and leaves on-headset lighting updates as an optional research direction. The assignment establishes the rendering and qualitative evaluation goals. The VR-specific implementation comes from the thesis research specification. <a href="#assignment">Thesis assignment</a></p>
    <p>The four works named in the assignment are <a href="#jacques">Jacques on tissue optics</a>, <a href="#kerbl-3dgs">Kerbl et al. on 3D Gaussian splatting</a>, <a href="#engel-gtc">Engel’s GTC talk</a> and <a href="#pbrt-book">Pharr, Jakob and Humphreys on physically based rendering</a>.</p>
    <div class="literature-reading">
      <div>
        <h3>Rendering and math</h3>
        <p>Start with emission, absorption, scattering and transmittance. Learn how delta tracking samples distances, then follow covariance projection and alpha compositing into the rasterizer.</p>
        <p class="literature-links"><a href="#max">Max</a><a href="#pbrt-book">PBRT</a><a href="#novak-survey">Novák et al.</a><a href="#ewa-volume">EWA</a><a href="#kerbl-3dgs">3DGS</a></p>
      </div>
      <div>
        <h3>Scan geometry and reference images</h3>
        <p>Keep voxel-to-world transforms and CT units through ingestion. Use a homogeneous medium to check transmittance, then compare a heterogeneous scene with an independent renderer before fitting reference views.</p>
        <p class="literature-links"><a href="#dicom-geometry">DICOM geometry</a><a href="#nibabel-coordinates">NiBabel affines</a><a href="#mitsuba">Mitsuba</a><a href="#totalseg-ct-data">CT dataset</a><a href="#totalseg-mri-data">MRI dataset</a></p>
      </div>
      <div>
        <h3>Gaussian fitting under a fixed budget</h3>
        <p>Compare density control and pruning at matched primitive counts. Keep held-out close-ups and clip planes, and include fine vessels and translucent structures in the quality sweep.</p>
        <p class="literature-links"><a href="#gsplat-paper">gsplat</a><a href="#taming-3dgs">Taming 3DGS</a><a href="#fixed-budget-volume">Fixed-budget encoding</a><a href="#label-allocation">Label-aware allocation</a><a href="#label-aware-gs">LAGS</a></p>
      </div>
      <div>
        <h3>Standalone VR</h3>
        <p>Start from anatomy-specific headset measurements. Profile stereo sorting and overdraw independently, and record frame-time percentiles, resolution, refresh rate, and device/runtime versions.</p>
        <p class="literature-links"><a href="#multilayer-anatomy">Multi-Layer GS</a><a href="#vrsplat">VRSplat</a><a href="#splatxr">SplatXR</a><a href="#meta-webxr">Meta profiling</a></p>
      </div>
      <div>
        <h3>Baseline and clinician assessment</h3>
        <p>Match camera, transfer function, compositing and display transforms for conventional ray marching, path tracing and splatting. Image metrics quantify reference fidelity. Clinician ratings address perceived clarity, depth, artifacts and usefulness.</p>
        <p class="literature-links"><a href="#gpu-gems-volume">GPU Gems</a><a href="#flip">FLIP</a><a href="#cinematic-binder">Anatomy study</a><a href="#itu-p812">ITU-T P.812</a></p>
      </div>
      <div>
        <h3>Live updates and edit-dependent lighting</h3>
        <p>Track time to the first visible change and to the final proxy. A plane can clip the rendered primitive directly. Updating the shadows and indirect light of the remaining anatomy adds a separate transport problem.</p>
        <p class="literature-links"><a href="#hybrid-foveated">Hybrid foveated tracing</a><a href="#streamed-proxy">Streaming proxies</a><a href="#xclipgs">XClipGS</a><a href="#renderfm-next">RenderFM-Next</a><a href="#low-frequency-lights">Precomputed cinematic lighting</a></p>
      </div>
    </div>
  </section>
  <section id="positioning">
    <h2>What the prior work establishes</h2>
    <div>
      <div>
        <h3>Static cinematic anatomy is an established pipeline</h3>
        <p>Niedermayr et al. fit compressed Gaussians to path-traced medical imagery for static presets. Their Table 3 reports 65–226 FPS on RTX 4070 Ti Super and 68–341 FPS on RTX A5000 at 2048 × 2048, and 12–42 FPS on a Ryzen 9 7900X iGPU at 1024 × 1024. The quoted 226 and 341 FPS come from the same body scene on different GPUs. The device, preset, resolution and stereo workload matter when comparing with headset data. <a href="https://arxiv.org/html/2404.11285">Paper and Table 3</a></p>
      </div>
      <div>
        <h3>Layered anatomy and clipping already run on a mobile headset</h3>
        <p>Kleinbeck et al. report mean render times of 10.2–26.6 ms for the leg scene on Quest 3 across four sorting and quality configurations. ClipGS-VR also evaluates standalone Quest 3 and uses original ClipGS output as the reference for its single-axis slicing metrics. Match the reference and workload when making a comparison. <a href="https://arxiv.org/html/2410.16978">Multi-Layer GS, Table 4</a> · <a href="https://arxiv.org/html/2601.19310">ClipGS-VR, §2</a></p>
      </div>
      <div>
        <h3>The closest live systems evaluate different parts of the update problem</h3>
        <p>Kleinbeck et al.’s hybrid sends a desktop-rendered foveal view and draws a Gaussian periphery. Their prototype manually applied improved peripheral models during evaluation. RenderFM-Next predicts Gaussian proxies for CT and MRI and edits transfer functions or clipping with fixed reference lighting. Its timings are single-A100 measurements. GSCache has a public Apache-2.0 implementation and uses Gaussians inside its running volume path tracer. <a href="https://arxiv.org/html/2601.22026">Hybrid foveated tracing, §3–4</a> · <a href="https://arxiv.org/html/2611.34478">RenderFM-Next, §4.6–5</a> · <a href="https://github.com/DBauer15/gscache">GSCache implementation</a></p>
      </div>
      <div>
        <h3>Where this thesis can add evidence</h3>
        <p>A focused contribution is a reproducible scan-to-headset pipeline with matched desktop and standalone benchmarks, quality curves at fixed Gaussian budgets, and separate reporting on close-ups, clipping and translucent anatomy. Stage 2 can quantify whole-view edit-to-visible latency and the quality of intermediate updates. For stage 3, compare clipped or edited lighting directly to an independently rendered edited reference. These are research questions to test against the closest sources. <a href="#cinematic-anatomy">Cinematic Anatomy</a> · <a href="#multilayer-anatomy">Multi-Layer GS</a> · <a href="#renderfm-next">RenderFM-Next</a></p>
      </div>
    </div>
  </section>
  <section id="catalogue">
    <h2>Source catalogue</h2>
    <p>Sources are grouped by format and ordered by reading priority. PDF links open at the source. Access and provenance records document the original checks and archived copies.</p>
    {% set priorities = { "1": "Read first", "2": "Design and writing", "3": "Reference and optional work" } %}
    <form class="literature-controls" role="search" aria-label="Filter thesis sources" data-pagefind-ignore hidden>
      <div class="literature-fields">
        <label>Search
          <input name="search" type="search" placeholder="Title, author, topic, DOI…">
        </label>
        <label>Format
          <span class="literature-select"><select name="format">
            <option value="">All formats</option>
            {% for group in literature.groups %}<option value="{{ group.id }}">{{ group.label | escape }}</option>{% endfor %}
          </select></span>
        </label>
        <label>Topic
          <span class="literature-select"><select name="topic">
            <option value="">All topics</option>
            {% for id, label in literature.topics %}<option value="{{ id }}">{{ label | escape }}</option>{% endfor %}
          </select></span>
        </label>
        <label>Priority
          <span class="literature-select"><select name="priority">
            <option value="">All priorities</option>
            {% for id, label in priorities %}<option value="{{ id }}">P{{ id }} · {{ label | escape }}</option>{% endfor %}
          </select></span>
        </label>
      </div>
      <div class="literature-actions">
        <label><input name="pdf" type="checkbox"> PDF link</label>
        <button type="reset">Reset</button>
        <output aria-live="polite"></output>
      </div>
    </form>
    <p class="literature-empty" data-pagefind-ignore hidden>No sources match these filters.</p>
    {% for group in literature.groups %}
    <section class="literature-format" data-format="{{ group.id }}">
      <h3>{{ group.label | escape }}</h3>
      {% for source in group.sources %}
      <article id="{{ source.id | escape }}" class="literature-source"
        data-topics="{{ source.topics | join(' ') | escape }}" data-priority="{{ source.priority }}"
        data-pdf="{{ 'true' if source.pdfUrl else 'false' }}" data-search="{{ source.search | escape }}">
        <h4>{{ source.title | escape }}</h4>
        <p class="literature-meta">P{{ source.priority }} · {{ source.topicLabels | escape }}</p>
        {% if source.metadata %}<p class="literature-meta">{{ source.metadata | escape }}</p>{% endif %}
        {% if source.note %}<p>{{ source.note | escape }}</p>{% endif %}
        <div class="literature-links">
          {% if source.pdfUrl %}<a href="{{ source.pdfUrl | escape }}">PDF</a>{% endif %}
          {% if source.format != "local" and source.url != source.pdfUrl %}<a href="{{ source.url | escape }}">Source</a>{% endif %}
          {% if source.doiUrl %}<a href="{{ source.doiUrl | escape }}">DOI</a>{% endif %}
          {% if source.related_url %}<a href="{{ source.related_url | escape }}">Related resource</a>{% endif %}
        </div>
        {% if source.evidence.checked_on or source.arxiv or source.archive or source.evidence.pdf_attempts %}
        <details data-pagefind-ignore>
          <summary>Access and provenance</summary>
          {% if source.evidence.checked_on %}
          <p>Automated access check on {{ source.evidence.checked_on | escape }} · {{ source.evidence.link_status | escape }}</p>
          {% endif %}
          {% if source.arxiv %}<p>arXiv {{ source.arxiv | escape }}</p>{% endif %}
          {% if source.archive %}
          {% if source.archive.url %}<p><a href="{{ source.archive.url | escape }}">Archived PDF origin</a>{% if source.archive.arxiv_version %} · arXiv {{ source.archive.arxiv_version | escape }}{% endif %}</p>{% endif %}
          <p>SHA-256 <code>{{ source.archive.sha256 | escape }}</code></p>
          {% endif %}
          {% for url, reason in source.evidence.pdf_attempts %}<p><a href="{{ url | escape }}">PDF candidate</a> · {{ reason | escape }}</p>{% endfor %}
        </details>
        {% endif %}
      </article>
      {% endfor %}
    </section>
    {% endfor %}
  </section>
  <section>
    <h2>Additional reading leads</h2>
    <ul>
      <li><a href="https://cgl.ethz.ch/teaching/former/scivis_07/Notes/stuff/StuttgartCourse/VIS-Modules-06-Direct_Volume_Rendering.pdf">Direct Volume Rendering course notes</a></li>
      <li><cite>Real-Time Rendering</cite>, CRC Press</li>
      <li><cite>Mathematical Basics of Monte Carlo Rendering Algorithms</cite></li>
      <li><a href="https://github.com/MrNeRF/awesome-3D-gaussian-splatting">Awesome 3D Gaussian Splatting</a></li>
      <li><a href="https://arxiv.org/pdf/2311.17977">3D Gaussian splatting with shading functions</a></li>
      <li><a href="https://arxiv.org/pdf/2507.20512">3D Gaussian splatting with complex shadows</a></li>
      <li><a href="https://arxiv.org/pdf/2412.19282">Reflective 3D Gaussian splatting</a></li>
    </ul>
  </section>
</div>
<script src="/assets/js/thesis-literature.js" defer></script>
