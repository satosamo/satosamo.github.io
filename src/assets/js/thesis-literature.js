(() => {
  const catalogue = document.querySelector("#catalogue");
  const controls = catalogue.querySelector("form");
  const { search, format, topic, priority, pdf } = controls.elements;
  const results = controls.querySelector("output");
  const empty = catalogue.querySelector(".literature-empty");
  const groups = Array.from(catalogue.querySelectorAll(".literature-format"), (group) => ({
    group,
    sources: Array.from(group.querySelectorAll(".literature-source"), (row) => ({
      row,
      searchText: `${row.textContent} ${row.dataset.search}`.toLowerCase(),
    })),
  }));

  function applyFilters() {
    const terms = search.value.toLowerCase().match(/\S+/g) || [];
    let count = 0;
    for (const { group, sources } of groups) {
      let visible = 0;
      for (const { row, searchText } of sources) {
        row.hidden = (format.value !== "" && format.value !== group.dataset.format)
          || (topic.value !== "" && !row.dataset.topics.split(" ").includes(topic.value))
          || (priority.value !== "" && priority.value !== row.dataset.priority)
          || (pdf.checked && row.dataset.pdf !== "true")
          || !terms.every((term) => searchText.includes(term));
        visible += Number(!row.hidden);
      }
      group.hidden = visible === 0;
      count += visible;
    }
    empty.hidden = count !== 0;
    results.textContent = `${count} ${count === 1 ? "source" : "sources"}`;
  }

  function revealSource(hash) {
    const row = document.getElementById(hash.slice(1));
    if (row?.matches(".literature-source") && row.hidden) {
      controls.reset();
      applyFilters();
      row.scrollIntoView();
    }
  }

  controls.addEventListener("submit", (event) => event.preventDefault());
  controls.addEventListener("input", applyFilters);
  controls.addEventListener("reset", () => setTimeout(applyFilters, 0));
  document.querySelector(".literature").addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link) revealSource(link.hash);
  });
  window.addEventListener("hashchange", () => revealSource(location.hash));
  controls.hidden = false;
  applyFilters();
  revealSource(location.hash);
})();
