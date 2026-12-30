// Top bar: page search, new page, theme and backups

const THEMES = ["strawberry", "mint", "lavender", "night", "vamp"];

function newPage() {
  const p = { id: uid(), icon: "🌷", title: "", blocks: [{ type: "p", text: "" }] };
  data.pages.push(p);
  view = p.id;
  change();
  $(".title").focus();
}

// pages only show up once you start typing
function searchBox() {
  const input = make("input", { placeholder: "Type a page name", value: query });
  const results = make("div");
  const fill = () =>
    results.replaceChildren(
      ...data.pages
        .filter((p) => (p.title || "Untitled").toLowerCase().includes(input.value.toLowerCase()))
        .sort((a, b) => !!b.fav - !!a.fav)
        .map((p) =>
          make("div", {}, makeButton(`${p.icon} ${p.title || "Untitled"}`, () => {
            query = "";
            go(p.id);
          })),
        ),
    );
  input.oninput = () => {
    query = input.value;
    fill();
  };
  input.onkeydown = (e) => {
    if (e.key === "Enter" && input.value) results.querySelector("button")?.click();
    if (e.key === "Escape") input.blur();
  };
  fill();
  return make("div", { className: "search" }, input, results);
}

function downloadBackup() {
  const href = URL.createObjectURL(new Blob([JSON.stringify(data)]));
  make("a", { href, download: `planner-${key(new Date())}.json` }).click();
}

function restorePicker() {
  const file = make("input", { type: "file", accept: ".json", hidden: true });
  file.onchange = async () => {
    try {
      const restored = JSON.parse(await file.files[0].text());
      if (!Array.isArray(restored.pages) || !Array.isArray(restored.habits) || !restored.days) throw 0;
      if (!confirm("Replace everything with this backup?")) return;
      data = restored;
      view = "today";
      change();
    } catch (e) {
      alert("That file isn't a planner backup.");
    }
  };
  return make("span", {}, makeButton("Restore backup", () => file.click()), file);
}

function drawTopbar() {
  const theme = make("select", {}, ...THEMES.map((t) => make("option", { textContent: t })));
  theme.value = data.theme;
  theme.onchange = () => {
    data.theme = theme.value;
    change();
  };
  $("#topbar").replaceChildren(
    searchBox(),
    makeButton("＋ New page", newPage),
    theme,
    makeButton("Download backup", downloadBackup),
    restorePicker(),
    make("small", { id: "status", className: "muted" }),
  );
}
