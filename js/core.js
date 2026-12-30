// Shared state, small helpers and saving

let data,
  view = "today",
  day,
  year = new Date().getFullYear(),
  query = "",
  saveT,
  left = 1500,
  timer = 0;
const $ = (s) => document.querySelector(s);
const make = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
};
const makeButton = (text, onclick, cls = "") =>
  make("button", { textContent: text, onclick, className: cls });
const key = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const shift = (k, n) => {
  const d = new Date(k + "T12:00");
  d.setDate(d.getDate() + n);
  return key(d);
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const status = (t) => {
  const s = $("#status");
  if (s) s.textContent = t;
};
function save() {
  status("Saving…");
  clearTimeout(saveT);
  saveT = setTimeout(async () => {
    try {
      const r = await fetch("/data", { method: "PUT", body: JSON.stringify(data) });
      if (!r.ok) throw 0;
      status("Saved ♡");
    } catch (e) {
      status("⚠ Not saved. Is app.py running?");
    }
  }, 250);
}
const change = () => {
  save();
  render();
};
function go(v) {
  view = v;
  opened = false;
  render();
}

// image buttons: the file is stored as-is, so GIFs stay animated
function imagePicker(label, done) {
  const file = make("input", { type: "file", accept: "image/*", hidden: true });
  file.onchange = () => {
    const f = file.files[0];
    if (!f) return;
    if (!f.type.startsWith("image/") || f.size > 5e6) return alert("Choose an image under 5 MB.");
    const reader = new FileReader();
    reader.onload = () => done(reader.result);
    reader.readAsDataURL(f);
  };
  return make("span", {}, makeButton(label, () => file.click()), file);
}

const currentId = () =>
  data.pages.some((p) => p.id === view) || ["habits", "focus", "diary"].includes(view) ? view : "today";
