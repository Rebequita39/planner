// Year-long habit trackers

function habits() {
  const now = key(new Date());
  const cards = data.habits.map((h, i) => {
    const toggle = (k) => {
      h.log[k] ? delete h.log[k] : (h.log[k] = 1);
      change();
    };
    let streak = 0,
      k = h.log[now] ? now : shift(now, -1);
    while (h.log[k]) {
      streak++;
      k = shift(k, -1);
    }
    const grid = make("div", { className: "year" });
    for (let n = (new Date(year, 0, 1).getDay() + 6) % 7; n > 0; n--) grid.append(make("i"));
    for (let d = `${year}-01-01`; d.startsWith(year + "-"); d = shift(d, 1)) {
      const c = make("button", {
        title: d,
        ariaLabel: d,
        disabled: d > now,
        onclick: () => toggle(d),
      });
      if (h.log[d]) c.style.background = h.color;
      if (d === now) c.style.outline = "2px solid var(--acc)";
      grid.append(c);
    }
    const color = make("input", { type: "color", value: h.color });
    color.onchange = () => {
      h.color = color.value;
      change();
    };
    const name = make("input", { value: h.name, className: "grow" });
    name.onchange = () => {
      h.name = name.value;
      save();
    };
    const total = Object.keys(h.log).filter((d) => d.startsWith(year + "-")).length;
    return make(
      "div",
      { className: "card" },
      make(
        "div",
        { className: "row" },
        name,
        color,
        makeButton(
          h.log[now] ? "✓ Done today" : "Mark today",
          () => toggle(now),
          h.log[now] ? "on" : "",
        ),
        makeButton("✕", () => {
          if (confirm(`Delete "${h.name}" and its history?`)) {
            data.habits.splice(i, 1);
            change();
          }
        }),
      ),
      grid,
      make("small", {
        className: "muted",
        textContent: `🔥 ${streak} day streak · ${total} days in ${year}`,
      }),
    );
  });
  return [
    make("h1", { textContent: "Habits" }),
    make(
      "div",
      { className: "row" },
      makeButton("‹", () => {
        year--;
        render();
      }),
      make("b", { textContent: year }),
      makeButton("›", () => {
        year++;
        render();
      }),
      makeButton("＋ New habit", () => {
        data.habits.push({ name: "New habit", color: "#e06c9f", log: {} });
        change();
      }),
    ),
    ...cards,
  ];
}
