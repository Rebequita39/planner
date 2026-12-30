// Focus timer

const clock = () =>
  `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
function stop() {
  clearInterval(timer);
  timer = 0;
}
function start(mins) {
  stop();
  if (mins) left = mins * 60;
  const end = Date.now() + left * 1000;
  timer = setInterval(() => {
    left = Math.max(0, Math.round((end - Date.now()) / 1000));
    document.title = clock() + " · Planner";
    if ($("#clock")) $("#clock").textContent = clock();
    if (!left) {
      stop();
      alert("Time's up! 🍵");
    }
  }, 250);
}
function focusView() {
  return [
    make("h1", { textContent: "Focus" }),
    make("h1", { id: "clock", textContent: clock(), style: "font-size:6rem" }),
    make(
      "div",
      { className: "row" },
      makeButton("Focus 25", () => start(25), "on"),
      makeButton("Break 5", () => start(5), "on"),
      makeButton("Pause", stop),
      makeButton("Resume", () => {
        if (left && !timer) start();
      }),
    ),
  ];
}
