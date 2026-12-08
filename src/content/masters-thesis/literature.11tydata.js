const fs = require("node:fs");
const path = require("node:path");

const formats = {
  local: "Thesis assignment",
  paper: "Published papers and reviews",
  preprint: "Preprints",
  book: "Books",
  chapter: "Book chapters",
  thesis: "Theses",
  course: "Courses and tutorials",
  talk: "Talks and slides",
  standard: "Standards",
  patent: "Patents",
  docs: "Technical documentation",
  software: "Software and formats",
  dataset: "Datasets",
  engineering: "Engineering blogs and releases",
  discussion: "Discussions",
};

const topics = {
  positioning: "Closest work and positioning",
  volume: "Volume rendering and transport",
  splats: "Gaussian fitting and rendering",
  clipping: "Layers, clipping and editing",
  xr: "Consumer XR and performance",
  imaging: "Medical data and geometry",
  evaluation: "Image and clinician evaluation",
  math: "Mathematics and CS foundations",
  live: "Live updates and streaming",
  relighting: "Relighting",
};

module.exports = () => {
  const assets = "/assets/thesis-literature";
  const catalogue = JSON.parse(fs.readFileSync(
    path.join(__dirname, "../../assets/thesis-literature/catalogue.json"),
    "utf8",
  ));
  const grouped = {};
  for (const source of catalogue.sources) {
    const topicLabels = source.topics.map((topic) => topics[topic]).join(" · ");
    const pdfUrl = source.format === "local"
      ? `${assets}/${source.archive.path}`
      : source.archive?.url || source.pdf_candidates?.[0];
    const authors = source.creators.slice(0, 7).join(", ");
    const metadata = [
      source.creators.length > 7 ? `${authors}, et al.` : authors,
      source.year,
      source.venue,
    ].filter(Boolean).join(" · ");
    const doiUrl = source.doi && `https://doi.org/${source.doi.split("/").map(encodeURIComponent).join("/")}`;
    (grouped[source.format] ??= []).push({
      ...source, topicLabels, pdfUrl, metadata, doiUrl,
      search: [source.id, source.doi, source.arxiv, ...source.creators].filter(Boolean).join(" "),
    });
  }
  const groups = Object.entries(formats)
    .filter(([id]) => grouped[id]?.length)
    .map(([id, label]) => ({
      id, label,
      sources: grouped[id].sort((a, b) =>
        a.priority - b.priority || (b.year || 0) - (a.year || 0) || a.title.localeCompare(b.title, "en")),
    }));
  const checkedOn = catalogue.last_research_date;
  return {
    literature: {
      assets, groups, topics, checkedOn,
      referenceCount: catalogue.sources.length - (grouped.local?.length || 0),
      checkedOnLabel: checkedOn && new Intl.DateTimeFormat("en-GB", {
        day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
      }).format(new Date(checkedOn)),
    },
  };
};
