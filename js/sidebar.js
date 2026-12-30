// Side panel: the four main tabs

function side() {
  const tab = (label, id) => makeButton(label, () => go(id), "glossy" + (view === id ? " on" : ""));
  $("#side").replaceChildren(
    make("h2", { textContent: "Planner" }),
    tab("Today's To-do", "today"),
    tab("Notebooks", "diary"),
    tab("Habit tracker", "habits"),
    tab("Focus timer", "focus"),
  );
  drawTopbar();
}
