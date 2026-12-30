// Note pages

const marks = { "# ": "h", "- ": "bullet", "[] ": "todo", "> ": "quote" };
function page(p) {
  const focus = (i) => {
    render();
    document.querySelectorAll("textarea")[i]?.focus();
  };
  const icon = make("input", { value: p.icon, size: 3, ariaLabel: "Page icon" });
  icon.onchange = () => {
    p.icon = icon.value || "🌷";
    change();
  };
  const title = make("input", { value: p.title, placeholder: "Untitled", className: "title" });
  title.oninput = () => {
    p.title = title.value;
    save();
    side();
  };
  const blocks = p.blocks.map((b, i) => {
    const t = make("textarea", {
      value: b.text,
      rows: 1,
      placeholder: "Write, or start with # - [] >",
      className: b.done ? "done" : "",
    });
    const size = () => {
      t.style.height = "auto";
      t.style.height = t.scrollHeight + "px";
    };
    setTimeout(size);
    t.oninput = () => {
      for (const m in marks)
        if (b.type === "p" && t.value.startsWith(m)) {
          b.type = marks[m];
          b.text = t.value.slice(m.length);
          save();
          return focus(i);
        }
      b.text = t.value;
      size();
      save();
    };
    t.onkeydown = (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        p.blocks.splice(i + 1, 0, {
          type: ["todo", "bullet"].includes(b.type) ? b.type : "p",
          text: t.value.slice(t.selectionEnd),
        });
        b.text = t.value.slice(0, t.selectionStart);
        save();
        focus(i + 1);
        document.querySelectorAll("textarea")[i + 1].setSelectionRange(0, 0);
      } else if (e.key === "Backspace" && !t.selectionStart && !t.selectionEnd) {
        if (b.type !== "p") {
          e.preventDefault();
          b.type = "p";
          save();
          focus(i);
        } else if (i && !b.text) {
          e.preventDefault();
          p.blocks.splice(i, 1);
          save();
          focus(i - 1);
        }
      }
    };
    const row = make("div", { className: "row " + b.type });
    if (b.type === "todo") {
      const c = make("input", { type: "checkbox", checked: !!b.done });
      c.onchange = () => {
        b.done = c.checked;
        change();
      };
      row.append(c);
    }
    if (b.type === "bullet") row.append("•");
    row.append(make("div", { className: "grow" }, t));
    return row;
  });
  return [
    make(
      "div",
      { className: "row" },
      icon,
      makeButton(p.fav ? "⭐ Favorite" : "☆ Favorite", () => {
        p.fav = !p.fav;
        change();
      }),
      makeButton("Delete page", () => {
        if (confirm("Delete this page?")) {
          data.pages = data.pages.filter((x) => x !== p);
          delete data.headers?.[p.id];
          view = "today";
          change();
        }
      }),
    ),
    title,
    ...blocks,
  ];
}
