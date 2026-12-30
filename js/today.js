// Daily to-do list

function today() {
  const tasks = data.days[day] || [];
  const input = make("input", {
    placeholder: "Add a to-do and press Enter",
    className: "grow",
    id: "new",
  });
  input.onkeydown = (e) => {
    if (e.key === "Enter" && input.value.trim()) {
      (data.days[day] = tasks).push({ text: input.value.trim() });
      change();
      $("#new").focus();
    }
  };
  const pick = make("input", { type: "date", value: day });
  pick.onchange = () => {
    if (pick.value) {
      day = pick.value;
      render();
    }
  };
  const done = tasks.filter((t) => t.done).length;
  const carry = () => {
    for (const k of Object.keys(data.days)
      .filter((k) => k < day)
      .sort()) {
      tasks.push(...data.days[k].filter((t) => !t.done));
      data.days[k] = data.days[k].filter((t) => t.done);
    }
    data.days[day] = tasks;
    change();
  };
  return [
    make("h1", {
      textContent: new Date(day + "T12:00").toLocaleDateString("en", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }),
    }),
    make(
      "div",
      { className: "row" },
      makeButton("‹", () => {
        day = shift(day, -1);
        render();
      }),
      pick,
      makeButton("›", () => {
        day = shift(day, 1);
        render();
      }),
      makeButton("Today", () => {
        day = key(new Date());
        render();
      }),
      makeButton("Bring over unfinished", carry),
    ),
    make("p", {
      className: "muted",
      textContent: tasks.length
        ? `${done} of ${tasks.length} done ${done === tasks.length ? "🎉" : "🌸"}`
        : "A fresh page ✨",
    }),
    make("progress", { max: tasks.length || 1, value: done }),
    ...tasks.map((t, i) => {
      const c = make("input", { type: "checkbox", checked: !!t.done });
      c.onchange = () => {
        t.done = c.checked;
        change();
      };
      const x = make("input", { value: t.text, className: "grow" + (t.done ? " done" : "") });
      x.onchange = () => {
        t.text = x.value;
        save();
      };
      return make(
        "div",
        { className: "row" },
        c,
        x,
        makeButton(t.star ? "⭐" : "☆", () => {
          t.star = !t.star;
          change();
        }),
        makeButton("✕", () => {
          tasks.splice(i, 1);
          change();
        }),
      );
    }),
    make("div", { className: "row" }, input),
  ];
}
