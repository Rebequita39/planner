// Header images (replace, reposition, fill or show whole) and page icons

let headerCache = null;
let movingHeader = null;

function makeHeader(id) {
  const src = data.headers?.[id] || "";
  const settings = ((data.headerSettings ||= {})[id] ||= { fit: "cover", x: 50, y: 50 });
  const moving = movingHeader === id;
  const stamp = [id, settings.fit, moving, src].join("|");
  if (headerCache?.stamp === stamp) return headerCache.node; // keeps GIFs running

  const node = make("div", { className: "head" + (src ? "" : " empty") + (moving ? " moving" : "") });
  const setSource = (value) => {
    (data.headers ||= {})[id] = value;
    Object.assign(settings, { x: 50, y: 50 });
    change();
  };
  const toggleMoving = (value) => {
    movingHeader = value;
    render();
  };
  const tools = make("div", { className: "tools" });
  if (moving) {
    tools.append(makeButton("Done", () => toggleMoving(null)));
  } else {
    tools.append(imagePicker(src ? "Replace header" : "Add header", setSource));
    if (src)
      tools.append(
        makeButton("Reposition", () => toggleMoving(id)),
        makeButton(settings.fit === "cover" ? "Show whole image" : "Fill the space", () => {
          settings.fit = settings.fit === "cover" ? "contain" : "cover";
          change();
        }),
        makeButton("Remove", () => setSource("")),
      );
  }
  if (src) {
    const img = make("img", { src, alt: "", draggable: false });
    img.style.objectFit = settings.fit;
    const place = () => (img.style.objectPosition = `${settings.x}% ${settings.y}%`);
    place();
    if (moving) enableDrag(img, settings, place);
    node.append(img);
  }
  node.append(tools);
  headerCache = { stamp, node };
  return node;
}

function enableDrag(img, settings, place) {
  img.onpointerdown = (start) => {
    start.preventDefault();
    img.setPointerCapture(start.pointerId);
    const from = { x: settings.x, y: settings.y };
    const ratios = [img.clientWidth / img.naturalWidth, img.clientHeight / img.naturalHeight];
    const scale = settings.fit === "cover" ? Math.max(...ratios) : Math.min(...ratios);
    // free space (or overflow, if negative) in each direction
    const slackX = img.clientWidth - img.naturalWidth * scale;
    const slackY = img.clientHeight - img.naturalHeight * scale;
    const limit = (v) => Math.max(0, Math.min(100, v));
    img.onpointermove = (e) => {
      if (Math.abs(slackX) > 1) settings.x = limit(from.x + ((e.clientX - start.clientX) / slackX) * 100);
      if (Math.abs(slackY) > 1) settings.y = limit(from.y + ((e.clientY - start.clientY) / slackY) * 100);
      place();
    };
    img.onpointerup = () => {
      img.onpointermove = null;
      save();
    };
  };
}

function makeIcon(id) {
  const notePage = data.pages.find((p) => p.id === id);
  const saved = (data.icons ||= {})[id] || (notePage?.icon ? { text: notePage.icon } : {});
  const set = (value) => {
    data.icons[id] = value;
    if (notePage) notePage.icon = value.text || "";
    change();
  };
  const emoji = make("input", { size: 6, placeholder: "Emoji", ariaLabel: "Icon emoji" });
  emoji.onchange = () => emoji.value && set({ text: emoji.value });
  const icon = saved.src
    ? make("img", { className: "icon", src: saved.src, alt: "" })
    : make("span", { className: "icon", textContent: saved.text || "", hidden: !saved.text });
  const controls = make("div", { className: "controls" }, emoji,
    imagePicker("Icon image", (src) => set({ src })),
    makeButton("Remove icon", () => set({})));
  return make("div", { className: "icon-area" }, icon, controls);
}

function addHeader(id) {
  $("#main").prepend(makeHeader(id), makeIcon(id));
}
