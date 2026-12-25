"use strict";

/* ===== Bàn phím và phân ngón ===== */

const FINGERS = {
  lp: "Ngón út trái", lr: "Ngón áp út trái", lm: "Ngón giữa trái", li: "Ngón trỏ trái",
  th: "Ngón cái",
  ri: "Ngón trỏ phải", rm: "Ngón giữa phải", rr: "Ngón áp út phải", rp: "Ngón út phải"
};

// Mỗi phím: [mã phím, ký tự thường, ký tự khi giữ Shift, ngón, độ rộng, nhãn]
const ROWS = [
  [["Backquote", "`", "~", "lp"], ["Digit1", "1", "!", "lp"], ["Digit2", "2", "@", "lr"], ["Digit3", "3", "#", "lm"],
   ["Digit4", "4", "$", "li"], ["Digit5", "5", "%", "li"], ["Digit6", "6", "^", "ri"], ["Digit7", "7", "&", "ri"],
   ["Digit8", "8", "*", "rm"], ["Digit9", "9", "(", "rr"], ["Digit0", "0", ")", "rp"], ["Minus", "-", "_", "rp"],
   ["Equal", "=", "+", "rp"], ["Backspace", "", "", "rp", 2, "Xóa"]],
  [["Tab", "", "", "lp", 1.5, "Tab"], ["KeyQ", "q", "Q", "lp"], ["KeyW", "w", "W", "lr"], ["KeyE", "e", "E", "lm"],
   ["KeyR", "r", "R", "li"], ["KeyT", "t", "T", "li"], ["KeyY", "y", "Y", "ri"], ["KeyU", "u", "U", "ri"],
   ["KeyI", "i", "I", "rm"], ["KeyO", "o", "O", "rr"], ["KeyP", "p", "P", "rp"], ["BracketLeft", "[", "{", "rp"],
   ["BracketRight", "]", "}", "rp"], ["Backslash", "\\", "|", "rp", 1.5]],
  [["CapsLock", "", "", "lp", 1.8, "Caps"], ["KeyA", "a", "A", "lp"], ["KeyS", "s", "S", "lr"], ["KeyD", "d", "D", "lm"],
   ["KeyF", "f", "F", "li"], ["KeyG", "g", "G", "li"], ["KeyH", "h", "H", "ri"], ["KeyJ", "j", "J", "ri"],
   ["KeyK", "k", "K", "rm"], ["KeyL", "l", "L", "rr"], ["Semicolon", ";", ":", "rp"], ["Quote", "'", "\"", "rp"],
   ["Enter", "", "", "rp", 2.2, "Enter"]],
  [["ShiftLeft", "", "", "lp", 2.4, "Shift"], ["KeyZ", "z", "Z", "lp"], ["KeyX", "x", "X", "lr"], ["KeyC", "c", "C", "lm"],
   ["KeyV", "v", "V", "li"], ["KeyB", "b", "B", "li"], ["KeyN", "n", "N", "ri"], ["KeyM", "m", "M", "ri"],
   ["Comma", ",", "<", "rm"], ["Period", ".", ">", "rr"], ["Slash", "/", "?", "rp"], ["ShiftRight", "", "", "rp", 2.6, "Shift"]],
  [["Space", " ", " ", "th", 1, "Phím cách"]]
];

const $ = id => document.getElementById(id);
const keyElements = {};   // mã phím -> ô trên bàn phím ảo
const fingerElements = {}; // ngón -> ô chú thích
const charMap = {};       // ký tự -> { code, finger, shift }

function buildKeyboard() {
  for (const row of ROWS) {
    const rowEl = document.createElement("div");
    rowEl.className = "row";
    for (const [code, normal, shifted, finger, width, label] of row) {
      const el = document.createElement("div");
      el.className = "key" + (label ? " wide" : "") + (code === "KeyF" || code === "KeyJ" ? " bump" : "");
      el.style.background = `var(--${finger})`;
      if (width) el.style.flexGrow = width;
      el.textContent = label || normal.toUpperCase();
      keyElements[code] = el;
      rowEl.append(el);
      if (normal) charMap[normal] = { code, finger, shift: null };
      if (shifted && shifted !== normal) {
        // Chữ hoa: giữ Shift bằng tay đối diện
        charMap[shifted] = { code, finger, shift: finger[0] === "l" ? "ShiftRight" : "ShiftLeft" };
      }
    }
    $("keyboard").append(rowEl);
  }
  keyElements.Space.style.flex = "0 0 46%";
  keyElements.Space.style.margin = "0 auto";

  for (const [finger, name] of Object.entries(FINGERS)) {
    const li = document.createElement("li");
    li.textContent = name.replace("Ngón ", "");
    li.style.background = `var(--${finger})`;
    fingerElements[finger] = li;
    $("legend").append(li);
  }
}

/* ===== Tạo nội dung bài ===== */

const pick = list => list[Math.floor(Math.random() * list.length)];

function randomGroup(lesson) {
  const size = 3 + Math.floor(Math.random() * 2);
  let group = "";
  while (group.length < size) {
    const c = pick(Math.random() < 0.5 ? lesson.newKeys : lesson.keys);
    if (!group.endsWith(c + c)) group += c; // không lặp một phím quá 2 lần
  }
  return group;
}

function buildText(lesson) {
  const [a, b] = lesson.newKeys;
  // Mở đầu bằng riêng phím mới để làm quen, sau đó mới trộn
  const groups = [a + a + a, b + b + b, a + b + a, b + a + b];
  let length = groups.join(" ").length;
  while (length < lesson.length) {
    const useWord = Math.random() < lesson.wordRatio;
    const group = useWord ? pick(lesson.words) : randomGroup(lesson);
    if (group === groups[groups.length - 1]) continue;
    groups.push(group);
    length += group.length + 1;
  }
  return groups.join(" ");
}

/* ===== Công thức chấm điểm ===== */

const calcWpm = (correctChars, ms) => ms > 0 ? (correctChars / 5) / (ms / 60000) : 0;
const calcAccuracy = (good, total) => total > 0 ? good / total * 100 : 100;

// Làm tròn xuống để 94,96% không hiện thành 95%
const formatAccuracy = value => (Math.floor(value * 10 + 1e-9) / 10).toLocaleString("vi-VN") + "%";
const formatTime = ms => {
  const s = Math.floor(ms / 1000);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};

/* ===== Một lượt luyện ===== */

const PASS_ACCURACY = 95;
let lessonIndex = 0;
let run; // trạng thái lượt đang tập
let capsOn = false;

function startLesson(index) {
  lessonIndex = index;
  const lesson = LESSONS[index];
  const text = buildText(lesson);
  run = {
    text,
    typed: [],       // từng ký tự đã gõ: true đúng, false sai
    spans: [],
    good: 0,         // số lần gõ đúng
    total: 0,        // tổng số lần gõ ký tự
    errors: {},      // ký tự cần gõ -> số lần sai
    elapsed: 0,      // thời gian đã tính trước lần tạm dừng gần nhất
    since: null,     // mốc đồng hồ đang chạy; null là đang dừng
    finished: false
  };

  $("lessonTitle").textContent = `Bài ${lesson.id}: ${lesson.name}`;
  [...$("lessonNav").children].forEach((b, i) => b.setAttribute("aria-current", i === index));
  $("practice").hidden = false;
  $("result").hidden = true;
  renderText();
  updateTarget();
  updateStats();
  updateStatus();
}

const elapsedMs = () => run.elapsed + (run.since === null ? 0 : performance.now() - run.since);
const correctChars = () => run.typed.filter(Boolean).length;
const isPaused = () => !run.finished && run.since === null && run.total > 0;

function pause() {
  if (run.finished || run.since === null) return;
  run.elapsed = elapsedMs();
  run.since = null;
  updateStats();
  updateStatus();
}

function typeChar(char) {
  if (run.since === null) run.since = performance.now(); // ký tự đầu tiên, hoặc gõ tiếp sau khi dừng
  const pos = run.typed.length;
  const expected = run.text[pos];
  const ok = char === expected;
  run.total++;
  if (ok) run.good++;
  else run.errors[expected] = (run.errors[expected] || 0) + 1;
  run.typed.push(ok);
  run.spans[pos].className = "ch " + (ok ? "ok" : "bad");

  if (run.typed.length === run.text.length) finish();
  else updateTarget();
  updateStats();
  updateStatus();
}

function eraseChar() {
  if (!run.typed.length) return;
  if (run.since === null) run.since = performance.now();
  run.spans[run.typed.length].className = "ch";
  run.typed.pop();
  updateTarget();
  updateStatus();
}

function finish() {
  run.elapsed = elapsedMs();
  run.since = null;
  run.finished = true;

  const accuracy = calcAccuracy(run.good, run.total);
  const passed = accuracy >= PASS_ACCURACY;
  const isLast = lessonIndex === LESSONS.length - 1;

  $("resultTitle").textContent = passed ? "Đạt bài" : "Chưa đạt, thử lại nhé";
  $("resultNote").textContent = passed
    ? (isLast ? "Bạn đã xong bài cuối hiện có." : "Bạn có thể sang bài tiếp.")
    : `Cần chính xác từ ${PASS_ACCURACY}%. Hãy gõ chậm lại, đúng trước rồi nhanh sau.`;
  $("resWpm").textContent = Math.round(calcWpm(correctChars(), run.elapsed));
  $("resAcc").textContent = formatAccuracy(accuracy);
  $("resTime").textContent = formatTime(run.elapsed);

  const weak = Object.entries(run.errors).sort((x, y) => y[1] - x[1]).slice(0, 5);
  $("weakKeys").textContent = weak.length ? "Phím hay sai:" : "Không sai phím nào.";
  for (const [char, count] of weak) {
    const kbd = document.createElement("kbd");
    kbd.textContent = `${keyName(char)} ×${count}`;
    $("weakKeys").append(kbd);
  }

  $("next").disabled = isLast;
  $("next").className = passed && !isLast ? "primary" : "";
  $("retry").className = passed && !isLast ? "" : "primary";
  $("practice").hidden = true;
  $("result").hidden = false;
}

const nextLesson = () => { if (lessonIndex < LESSONS.length - 1) startLesson(lessonIndex + 1); };

/* ===== Hiển thị ===== */

const keyName = char => char === " " ? "Phím cách" : char.toUpperCase();

function renderText() {
  $("text").textContent = "";
  // Gom theo từ để không bị xuống dòng giữa từ
  for (const word of run.text.match(/\S+ ?/g)) {
    const wordEl = document.createElement("span");
    wordEl.className = "word";
    for (const c of word) {
      const span = document.createElement("span");
      span.className = "ch";
      span.textContent = c;
      run.spans.push(span);
      wordEl.append(span);
    }
    $("text").append(wordEl);
  }
}

function updateTarget() {
  document.querySelectorAll(".key.target, .legend .active").forEach(el => el.classList.remove("target", "active"));
  const pos = run.typed.length;
  const char = run.text[pos];
  const { code, finger, shift } = charMap[char];
  run.spans[pos].className = "ch now";
  keyElements[code].classList.add("target");
  fingerElements[finger].classList.add("active");
  let fingerText = FINGERS[finger];
  if (shift) {
    keyElements[shift].classList.add("target");
    fingerElements[shift === "ShiftLeft" ? "lp" : "rp"].classList.add("active");
    fingerText += shift === "ShiftLeft" ? " + Shift trái" : " + Shift phải";
  }
  $("hintKey").textContent = keyName(char);
  $("hintFinger").textContent = fingerText;
}

function updateStats() {
  const ms = elapsedMs();
  // Vài giây đầu số nhảy lung tung nên chưa hiện
  $("liveWpm").textContent = ms >= 3000 || run.finished ? Math.round(calcWpm(correctChars(), ms)) : "–";
  $("liveAcc").textContent = run.total ? formatAccuracy(calcAccuracy(run.good, run.total)) : "–";
  $("liveTime").textContent = formatTime(ms);
}

function updateStatus() {
  let message = "", warn = false;
  if (capsOn) {
    message = "Caps Lock đang bật. Nhấn Caps Lock để tắt.";
    warn = true;
  } else if (isPaused()) {
    message = "Đang tạm dừng. Gõ tiếp để chạy lại đồng hồ.";
    warn = true;
  } else if (!run.total) {
    message = "Đặt hai ngón trỏ lên F và J (phím có gờ), ngón cái ở phím cách. Chuyển Unikey sang chế độ E, rồi bắt đầu gõ.";
  }
  if ($("status").textContent !== message) $("status").textContent = message;
  $("status").classList.toggle("warn", warn);
}

function checkCaps(event) {
  const on = event.getModifierState("CapsLock");
  if (on !== capsOn) {
    capsOn = on;
    updateStatus();
  }
}

/* ===== Sự kiện ===== */

document.addEventListener("keydown", event => {
  checkCaps(event);
  if (event.ctrlKey || event.altKey || event.metaKey) return;

  // Đang chọn nút bằng phím Tab thì để Enter và phím cách bấm nút đó
  const onButton = document.activeElement.tagName === "BUTTON";
  if (onButton && (event.key === "Enter" || event.key === " ")) return;

  if (event.key === "Escape") {
    event.preventDefault();
    if (!event.repeat) startLesson(lessonIndex);
  } else if (run.finished) {
    if (event.key === "Enter" && !event.repeat) nextLesson();
  } else if (event.key === "Backspace") {
    event.preventDefault();
    if (!event.repeat) eraseChar();
  } else if (event.key.length === 1) {
    event.preventDefault(); // chặn cuộn trang (phím cách) và tìm nhanh (/ và ')
    if (!event.repeat) typeChar(event.key);
  }
});
document.addEventListener("keyup", checkCaps);

window.addEventListener("blur", pause);
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
setInterval(() => { if (run.since !== null) updateStats(); }, 500);

// Bấm nút xong thì trả tiêu điểm về trang để gõ được ngay
document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (button) button.blur();
});

$("retry").addEventListener("click", () => startLesson(lessonIndex));
$("next").addEventListener("click", nextLesson);
$("toggleKeyboard").addEventListener("click", () => {
  const hide = !$("keyboardArea").hidden;
  $("keyboardArea").hidden = hide;
  $("toggleKeyboard").textContent = hide ? "Hiện bàn phím" : "Ẩn bàn phím";
});

LESSONS.forEach((lesson, i) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Bài " + lesson.id;
  button.title = lesson.name;
  button.addEventListener("click", () => startLesson(i));
  $("lessonNav").append(button);
});

buildKeyboard();
startLesson(0);
