// Right-hand picture panel, saved per tab and page

let shownPanel = "";
function drawRightbar() {
  const id = currentId();
  data.sidebars ||= {};
  const item = data.sidebars[id];
  const stamp = id + (item ? item.turn + item.src : "");
  if (stamp === shownPanel) return; // keeps GIFs from restarting
  shownPanel = stamp;
  const media = make("div", { className: "media" });
  if (item) {
    const img = make("img", { src: item.src, alt: "", className: item.turn % 180 ? "side" : "" });
    img.style.transform = `translate(-50%, -50%) rotate(${item.turn}deg)`;
    media.append(img);
  }
  $("#rightbar").replaceChildren(media,
    imagePicker(item ? "Replace" : "Add picture", (src) => { data.sidebars[id] = { src, turn: 0 }; change(); }),
    ...(item ? [
      makeButton("Rotate 90°", () => { item.turn = (item.turn + 90) % 360; change(); }),
      makeButton("Remove", () => { delete data.sidebars[id]; change(); }),
    ] : []));
}
