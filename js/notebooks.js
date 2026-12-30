// Notebooks: shelf, open book, page flips and stickers

let spreadIndex = null,
  selectedSticker = null,
  activePage = null,
  opened = false,
  bookScale = 1.25,
  shelfIndex = 0,
  wheelAt = 0,
  slide = null;
const turnTo = (deg) => ({ transform: `rotateY(${deg}deg)` });
function flip(dir, move) {
  const L = $(".leaf.l")?.cloneNode(true),
    R = $(".leaf.r")?.cloneNode(true);
  move();
  selectedSticker = activePage = null;
  render();
  const book = $(".book");
  if (!L || !R || !book) return;
  const keep = dir > 0 ? L : R,
    turn = dir > 0 ? R : L,
    next = $(dir > 0 ? ".leaf.l" : ".leaf.r");
  keep.style.pointerEvents = turn.style.pointerEvents = "none";
  book.append(keep, turn);
  next.style.zIndex = 3;
  turn.animate([turnTo(0), turnTo(-90 * dir)], {
    duration: 300,
    easing: "ease-in",
    fill: "forwards",
  }).onfinish = () => turn.remove();
  next.animate([turnTo(90 * dir), turnTo(0)], {
    duration: 300,
    delay: 300,
    easing: "ease-out",
    fill: "backwards",
  }).onfinish = () => {
    keep.remove();
    next.style.zIndex = "";
  };
}
function loadPng(file, max, done) {
  const img = new Image(),
    url = URL.createObjectURL(file);
  img.onload = () => {
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const c = make("canvas", {
      width: Math.round(img.width * k),
      height: Math.round(img.height * k),
    });
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    done(c.toDataURL("image/png"));
  };
  img.onerror = () => alert("Couldn't read that image.");
  img.src = url;
}
function picker(label, max, done) {
  const file = make("input", { type: "file", accept: "image/png", hidden: true });
  file.onchange = () => file.files[0] && loadPng(file.files[0], max, done);
  return make(
    "span",
    {},
    makeButton(label, () => file.click()),
    file,
  );
}
function cover(nb) {
  const c = make("button", { className: "cover", ariaLabel: "Open " + nb.name });
  c.style.background = nb.cover.color;
  if (nb.cover.img) c.append(make("img", { src: nb.cover.img, alt: "", draggable: false }));
  return c;
}
function leaf(pages, n, side) {
  const e = pages[n];
  const page = make("div", { className: "leaf " + side });
  if (!e) {
    page.append(make("div", { className: "date", textContent: "Blank page" }));
    return page;
  }
  page.onpointerdown = () => (activePage = e);
  const text = createEditor(e);
  page.append(
    make("div", {
      className: "date",
      textContent: new Date(e.date + "T12:00").toLocaleDateString("en", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    }),
    text,
    make("div", { className: "num", textContent: String(n + 1) }),
  );
  e.stickers.forEach((st, i) => {
    const im = make("img", {
      src: st.src,
      alt: "sticker",
      draggable: false,
      className:
        "sticker" +
        (selectedSticker && selectedSticker.e === e && selectedSticker.i === i ? " sel" : ""),
    });
    const put = () =>
      Object.assign(im.style, { left: st.x + "px", top: st.y + "px", width: st.w + "px" });
    put();
    im.onpointerdown = (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      im.setPointerCapture(ev.pointerId);
      selectedSticker = { e, i };
      activePage = e;
      const x = ev.clientX,
        y = ev.clientY,
        sx = st.x,
        sy = st.y;
      im.onpointermove = (m) => {
        st.x = Math.max(-20, Math.min(sx + (m.clientX - x) / bookScale, 440));
        st.y = Math.max(-20, Math.min(sy + (m.clientY - y) / bookScale, 600));
        put();
      };
      im.onpointerup = () => {
        im.onpointermove = null;
        change();
      };
    };
    page.append(im);
  });
  return page;
}
function migrate() {
  if (!data.books) {
    data.books =
      data.diary?.length || data.cover
        ? [
            {
              id: uid(),
              name: "My Diary",
              cover: data.cover || { color: "#d9779f", img: "" },
              pages: data.diary || [],
            },
          ]
        : [];
    delete data.diary;
    delete data.cover;
  }
}
function newBook() {
  data.books.push({
    id: uid(),
    name: `Notebook ${data.books.length + 1}`,
    cover: { color: "#d9779f", img: "" },
    pages: [],
  });
  shelfIndex = data.books.length - 1;
  spreadIndex = null;
  change();
  $("#bookname").select();
}
function shelf() {
  slide = null;
  if (!data.books.length)
    return [
      make(
        "div",
        { className: "desk" },
        make("p", { textContent: "No notebooks yet." }),
        makeButton("New notebook", newBook, "on"),
      ),
    ];
  const box = make("div", { className: "shelf" }),
    panel = make("div", { className: "row" });
  box.style.height = 690 * bookScale + "px";
  const open = () => {
    const nb = data.books[shelfIndex];
    opened = true;
    spreadIndex = null;
    if (!nb.pages.length) {
      nb.pages.push({ date: key(new Date()), text: "", stickers: [] });
      save();
    }
    render();
    const lid = cover(nb);
    lid.style.left = "480px";
    lid.style.pointerEvents = "none";
    $(".book").append(lid);
    lid.animate([turnTo(0), turnTo(-180)], {
      duration: 800,
      easing: "ease-in-out",
      fill: "forwards",
    }).onfinish = () => lid.remove();
  };
  const items = data.books.map((nb, i) => {
    const c = cover(nb);
    c.onclick = () => (i === shelfIndex ? open() : select(i));
    const item = make(
      "div",
      { className: "item" },
      c,
      make("div", { className: "label", textContent: nb.name }),
    );
    item.style.top = (690 * bookScale - 690) / 2 + "px";
    return item;
  });
  const place = () =>
    items.forEach((item, i) => {
      const d = i - shelfIndex,
        far = Math.abs(d);
      item.style.transform = `translateX(${d * 430 * bookScale}px) scale(${bookScale * (d ? 0.65 : 1)})`;
      item.style.opacity = far > 2 ? 0 : d ? 0.65 : 1;
      item.style.visibility = far > 2 ? "hidden" : "visible";
      item.style.zIndex = data.books.length - far;
    });
  const controls = () => {
    const nb = data.books[shelfIndex];
    const name = make("input", { id: "bookname", value: nb.name, ariaLabel: "Notebook name" });
    name.oninput = () => {
      nb.name = name.value;
      items[shelfIndex].lastChild.textContent = nb.name;
      save();
    };
    const color = make("input", { type: "color", value: nb.cover.color, title: "Cover color" });
    color.onchange = () => {
      nb.cover.color = color.value;
      change();
    };
    const prev = makeButton("‹", () => select(shelfIndex - 1)),
      next = makeButton("›", () => select(shelfIndex + 1));
    prev.disabled = shelfIndex === 0;
    next.disabled = shelfIndex === data.books.length - 1;
    prev.style.opacity = prev.disabled ? 0.3 : 1;
    next.style.opacity = next.disabled ? 0.3 : 1;
    panel.replaceChildren(
      prev,
      name,
      next,
      color,
      picker("Use PNG cover", 1000, (src) => {
        nb.cover.img = src;
        change();
      }),
      ...(nb.cover.img
        ? [
            makeButton("Plain cover", () => {
              nb.cover.img = "";
              change();
            }),
          ]
        : []),
      makeButton("New notebook", newBook),
      makeButton("Delete notebook", () => {
        if (confirm(`Delete "${nb.name}" and its ${nb.pages.length} pages?`)) {
          data.books.splice(shelfIndex, 1);
          shelfIndex = Math.max(0, shelfIndex - 1);
          change();
        }
      }),
    );
  };
  const select = (i) => {
    const n = Math.max(0, Math.min(i, data.books.length - 1));
    if (n !== shelfIndex) {
      shelfIndex = n;
      place();
      controls();
    }
  };
  slide = (step) => select(shelfIndex + step);
  box.onwheel = (e) => {
    e.preventDefault();
    const move = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (move && Date.now() - wheelAt > 300) {
      wheelAt = Date.now();
      slide(Math.sign(move));
    }
  };
  box.onscroll = () => (box.scrollLeft = 0);
  box.append(...items);
  place();
  controls();
  return [make("div", { className: "desk" }, box, panel)];
}
document.addEventListener("keydown", (e) => {
  if (view !== "diary" || opened || !slide || e.target.matches("input,textarea,select")) return;
  if (e.key === "ArrowLeft") slide(-1);
  if (e.key === "ArrowRight") slide(1);
});
function diary() {
  migrate();
  bookScale = Math.min(1.25, ($("#main").clientWidth * 0.86) / 960);
  shelfIndex = Math.max(0, Math.min(shelfIndex, data.books.length - 1));
  if (!opened || !data.books.length) {
    opened = false;
    return shelf();
  }
  const nb = data.books[shelfIndex],
    pages = nb.pages;
  const last = () => Math.max(0, Math.ceil(pages.length / 2) - 1);
  const add = () =>
    flip(1, () => {
      pages.push({ date: key(new Date()), text: "", stickers: [] });
      spreadIndex = last();
      save();
    });
  spreadIndex ??= last();
  spreadIndex = Math.max(0, Math.min(spreadIndex, last()));
  const target = () =>
    pages.includes(activePage) ? activePage : pages[spreadIndex * 2 + 1] || pages[spreadIndex * 2];
  const st = selectedSticker && selectedSticker.e.stickers[selectedSticker.i];
  const tools = st
    ? [
        makeButton("Bigger", () => {
          st.w = Math.min(400, st.w + 20);
          change();
        }),
        makeButton("Smaller", () => {
          st.w = Math.max(40, st.w - 20);
          change();
        }),
        makeButton("Remove sticker", () => {
          selectedSticker.e.stickers.splice(selectedSticker.i, 1);
          selectedSticker = null;
          change();
        }),
        makeButton("Done", () => {
          selectedSticker = null;
          render();
        }),
      ]
    : [];
  const book = make(
    "div",
    { className: "book" },
    leaf(pages, spreadIndex * 2, "l"),
    leaf(pages, spreadIndex * 2 + 1, "r"),
  );
  book.style.zoom = bookScale;
  return [
    make(
      "div",
      { className: "desk" },
      make(
        "div",
        { className: "row" },
        makeButton("Close book", () => {
          opened = false;
          selectedSticker = null;
          render();
        }),
        makeButton("‹ Previous", () => spreadIndex > 0 && flip(-1, () => spreadIndex--)),
        makeButton("Next ›", () => spreadIndex < last() && flip(1, () => spreadIndex++)),
        makeButton("＋ New page", add),
        picker("Add sticker", 400, (src) => {
          const e = target();
          if (!e) return;
          e.stickers.push({ src, x: 300, y: 40, w: 120 });
          selectedSticker = { e, i: e.stickers.length - 1 };
          change();
        }),
        makeButton("Delete page", () => {
          const e = target();
          if (e && confirm(`Delete page ${pages.indexOf(e) + 1}?`)) {
            pages.splice(pages.indexOf(e), 1);
            selectedSticker = activePage = null;
            change();
          }
        }),
      ),
      make("h2", { textContent: nb.name }),
      make("div", { className: "row" }, ...tools),
      book,
    ),
  ];
}
