// Rich text for notebook pages

const ALLOWED = ["B", "I", "U", "S", "STRIKE", "EM", "STRONG", "DIV", "BR", "SPAN", "FONT", "UL", "OL", "LI"];
// strips anything except simple formatting
function clean(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.body.querySelectorAll("script, style").forEach((n) => n.remove());
  [...doc.body.querySelectorAll("*")].reverse().forEach((node) => {
    if (!ALLOWED.includes(node.tagName)) return node.replaceWith(...node.childNodes);
    for (const { name, value } of [...node.attributes])
      if (!["style", "color", "size", "face"].includes(name) || /url\(/i.test(value)) node.removeAttribute(name);
  });
  return doc.body.innerHTML;
}

function createEditor(entry) {
  const editor = make("div", { className: "editor", contentEditable: "true", ariaLabel: "Diary text" });
  if (entry.html === undefined) editor.textContent = entry.text;
  else editor.innerHTML = clean(entry.html);
  let good = editor.innerHTML;
  editor.onfocus = () => (activePage = entry);
  editor.oninput = () => {
    if (editor.scrollHeight > editor.clientHeight + 2) {
      editor.innerHTML = good;
      getSelection().selectAllChildren(editor);
      getSelection().collapseToEnd();
      status("This page is full. Start a new one");
      return;
    }
    good = entry.html = editor.innerHTML;
    entry.text = editor.innerText;
    save();
  };
  editor.onpaste = (e) => {
    e.preventDefault();
    document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
  };
  return editor;
}

let textRange = null;
document.addEventListener("selectionchange", () => {
  const s = getSelection();
  if (s.rangeCount && s.anchorNode?.parentElement?.closest(".editor")) textRange = s.getRangeAt(0).cloneRange();
});
function format(command, value) {
  const editor = textRange?.startContainer.parentElement?.closest(".editor");
  if (!editor?.isConnected) return status("Click inside a page first");
  editor.focus();
  getSelection().removeAllRanges();
  getSelection().addRange(textRange);
  document.execCommand(command, false, value);
  editor.dispatchEvent(new Event("input"));
}

function formatBar() {
  const tool = (label, command, value) => {
    const b = makeButton(label, () => format(command, value));
    b.onmousedown = (e) => e.preventDefault(); // keep the text selected
    return b;
  };
  const color = (title, command, start) => {
    const input = make("input", { type: "color", value: start, title });
    input.onchange = () => format(command, input.value);
    return make("label", {}, title + " ", input);
  };
  return make("div", { className: "row format-bar" },
    tool("B", "bold"), tool("I", "italic"), tool("U", "underline"), tool("S", "strikeThrough"),
    tool("Small", "fontSize", 2), tool("Normal", "fontSize", 3), tool("Large", "fontSize", 5),
    tool("Left", "justifyLeft"), tool("Center", "justifyCenter"), tool("Right", "justifyRight"),
    tool("• List", "insertUnorderedList"), tool("1. List", "insertOrderedList"),
    color("Text", "foreColor", "#47324a"), color("Highlight", "hiliteColor", "#ffd6e8"),
    tool("Clear", "removeFormat"));
}

