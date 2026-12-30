// Draws the current tab and starts the app

function render() {
  document.documentElement.dataset.theme = data.theme;
  side();
  const notePage = data.pages.find((x) => x.id === view);
  const main = $("#main");
  const scroll = main.scrollTop;
  const views = { habits, diary, focus: focusView, today };
  main.replaceChildren(...(notePage ? page(notePage) : (views[view] || today)()));
  if (view !== "diary") addHeader(currentId());
  else if (opened) $("#main .desk")?.prepend(formatBar());
  drawRightbar();
  main.scrollTop = scroll;
}

(async () => {
  try {
    const r = await fetch("/data");
    if (!r.ok) throw 0;
    data = Object.assign({ pages: [], habits: [], days: {}, theme: "strawberry" }, await r.json());
  } catch (e) {
    $("#main").textContent =
      "Couldn't load your data. Start app.py and reload. If it persists, check data.json (data.bak holds the previous save).";
    return;
  }
  day = key(new Date());
  render();
})();
