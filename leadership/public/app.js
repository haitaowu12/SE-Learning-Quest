import { Board, cellName } from "./board.js";
const app = document.querySelector("#app"),
  mast = document.querySelector("#mast-status"),
  notice = document.querySelector("#notice");
const escape = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const heading = {
  floor: "The floor",
  relay: "The relay",
  control: "Control",
  coordinator: "Coordinator",
};
const roomService = document.querySelector('meta[name="room-service"]')?.content;
// Only the bundled client sits under SE Learning Quest. The standalone
// workshop server serves Signal Floor itself at / and has no catalogue.
if (roomService && /\/signal-floor\/(?:index\.html)?$/.test(location.pathname)) {
  const games = document.createElement("a");
  games.className = "games-link";
  games.href = "../#games";
  games.textContent = "All games";
  mast.after(games);
}
const roomCode = (new URLSearchParams(location.search).get("room") || "")
  .trim()
  .toUpperCase();
let code = roomCode,
  token = "",
  view = null,
  lastPage = "",
  board = null,
  selection = "",
  busy = false,
  generation = 0,
  networkOrigins = [],
  linkBase = location.origin;
let entryMode = code ? "join" : "create",
  noticeTimer = 0,
  pollTimer = 0;
const cacheKey = (c) => "signal-floor.room." + c;
const localGet = (k) => {
  try {
    return sessionStorage.getItem(k) || "";
  } catch {
    return "";
  }
};
const localSet = (k, v) => {
  try {
    if (v) sessionStorage.setItem(k, v);
    else sessionStorage.removeItem(k);
  } catch {}
};
const $ = (id) => document.getElementById(id);
function tell(message) {
  notice.textContent = message;
  notice.classList.toggle("show", Boolean(message));
  clearTimeout(noticeTimer);
  if (message)
    noticeTimer = setTimeout(() => notice.classList.remove("show"), 5200);
}
function put(id, text) {
  const el = $(id);
  if (el && el.textContent !== String(text ?? "")) el.textContent = text ?? "";
}
function updateHTML(id, html) {
  const el = $(id);
  if (el && el.dataset.signature !== html) {
    el.innerHTML = html;
    el.dataset.signature = html;
  }
}
function visible(id, yes) {
  const node = $(id);
  if (node) node.hidden = !yes;
}
function destroyView() {
  if (board) {
    board.destroy();
    board = null;
  }
}
async function request(path, options = {}) {
  const url = roomService ? roomService + path.slice("/api".length) : path;
  const res = await fetch(url, {
    ...options,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(token ? (roomService ? { "x-seat-token": token } : { Authorization: "Bearer " + token }) : {}),
      ...options.headers,
    },
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.error || "Request failed.");
    err.status = res.status;
    throw err;
  }
  return data;
}
function entry() {
  destroyView();
  lastPage = "entry";
  view = null;
  mast.textContent = "Multiplayer tabletop";
  app.innerHTML = `<section class="home"><div class="home-copy"><p class="overline"><span class="light-dot"></span> Live tabletop · 3–18 players</p><h1>Signal<br><em>Floor.</em></h1>
  <p class="dek">Lead a shift with two other teams. Each team sees a different part of the same situation.</p></div>
  <div class="home-scene"><div class="table-glow"></div><canvas id="table" role="img" aria-label="A miniature checkerboard with standing figures, a red circle and a triangle"></canvas></div>
  <section class="entry-panel" aria-label="Enter the game"><div class="tabs" aria-label="Room access"><button type="button" id="create-tab">Create room</button><button type="button" id="join-tab">Join room</button></div>
  <form id="entry-form"><label>Display name<input id="display-name" name="name" autocomplete="nickname" placeholder="Your name" maxlength="32" required></label>
  <label id="code-row">Room code<input id="room-code" name="code" placeholder="Room code" value="${escape(code)}" autocomplete="off" autocapitalize="characters" maxlength="10"></label>
  <button id="enter" class="primary"></button><p class="error" id="entry-error" role="alert"></p></form></section></section>`;
  board = new Board($("table"));
  board.update(null);
  $("display-name").value = localGet("signal-floor.name");
  $("create-tab").onclick = () => setMode("create");
  $("join-tab").onclick = () => setMode("join");
  $("entry-form").onsubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const name = $("display-name").value.trim(),
      joinCode = $("room-code").value.trim().toUpperCase();
    if (!name) return;
    if (entryMode === "join" && !joinCode) {
      $("room-code").focus();
      return;
    }
    busy = true;
    const enter = $("enter");
    const label = enter.textContent;
    const controls = [$("create-tab"), $("join-tab"), ...enter.form.elements];
    for (const control of controls) control.disabled = true;
    enter.setAttribute("aria-busy", "true");
    enter.textContent = entryMode === "create" ? "Opening room…" : "Joining room…";
    put("entry-error", "");
    try {
      const result = await request(
        entryMode === "create"
          ? "/api/rooms"
          : "/api/rooms/" + encodeURIComponent(joinCode) + "/join",
        { method: "POST", body: JSON.stringify({ name }) },
      );
      code = result.code;
      token = result.token;
      localSet(cacheKey(code), token);
      localSet("signal-floor.name", name);
      history.replaceState(null, "", "?room=" + encodeURIComponent(code));
      receive(result.view);
      startPolling();
      loadNetwork();
    } catch (err) {
      put("entry-error", err.message);
    } finally {
      busy = false;
      if (enter.isConnected) {
        for (const control of controls) control.disabled = false;
        enter.removeAttribute("aria-busy");
        enter.textContent = label;
      }
    }
  };
  setMode(entryMode);
}
function setMode(mode) {
  entryMode = mode;
  visible("code-row", mode === "join");
  $("room-code").required = mode === "join";
  put("enter", mode === "join" ? "Enter room →" : "Open a room →");
  for (const [id, m] of [
    ["join-tab", "join"],
    ["create-tab", "create"],
  ])
    $(id).setAttribute("aria-pressed", String(mode === m));
  put("entry-error", "");
}
function startPolling() {
  clearTimeout(pollTimer);
  const tick = async () => {
    if (token && !busy) {
      const current = generation;
      try {
        const v = await request("/api/rooms/" + code);
        if (current === generation && !busy) {
          receive(v);
          $("network-error")?.remove();
        }
      } catch (e) {
        if (e.status === 401 || e.status === 404) {
          localSet(cacheKey(code), "");
          token = "";
          entry();
          put("entry-error", e.message);
          return;
        }
        if (!$("network-error")) {
          const n = document.createElement("p");
          n.id = "network-error";
          n.className = "network-error";
          n.setAttribute("role", "status");
          n.textContent = "Reconnecting to the room…";
          app.prepend(n);
        }
      }
    }
    pollTimer = setTimeout(tick, roomService ? 2000 : 850);
  };
  pollTimer = setTimeout(tick, roomService ? 2000 : 850);
}
// A player's next decision can arrive while their previous move is crossing the network.
let lastWrite = Promise.resolve();
const pendingWrites = new Map();
function action(type, extras = {}) {
  if (!token) return Promise.resolve(false);
  const { phase, round } = view;
  const key = JSON.stringify([type, extras, phase, round]);
  if (pendingWrites.has(key)) return pendingWrites.get(key);
  const result = lastWrite.then(() => {
    if (!token || view.round !== round || view.phase !== phase) return false;
    return sendAction(type, extras, round);
  }).finally(() => pendingWrites.delete(key));
  pendingWrites.set(key, result);
  lastWrite = result;
  return result;
}
async function sendAction(type, extras, round) {
  busy = true;
  generation++;
  try {
    receive(
      await request("/api/rooms/" + code + "/actions", {
        method: "POST",
        body: JSON.stringify({
          type,
          ...extras,
          round,
          requestId:
            globalThis.crypto?.randomUUID?.() ??
            Date.now() + "-" + Math.random().toString(36).slice(2),
        }),
      }),
    );
    return true;
  } catch (err) {
    tell(err.message);
    return false;
  } finally {
    generation++;
    busy = false;
  }
}
async function loadNetwork() {
  if (
    roomService || !view?.me.host ||
    !["localhost", "127.0.0.1", "::1", "[::1]"].includes(location.hostname)
  )
    return;
  try {
    const data = await request("/api/network");
    networkOrigins = (data.origins || []).filter((s) => /^https?:\/\//.test(s));
    if (networkOrigins.length) linkBase = networkOrigins[0];
    else if ($("net-options"))
      put("net-options", "This room is running on this device only.");
    if (view?.phase === "lobby") updateLobby();
  } catch {}
}
function clock(n) {
  return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
}
function invite() {
  const url = new URL(location.pathname, linkBase);
  url.searchParams.set("room", code);
  return url.href;
}
function receive(v) {
  view = v;
  const page =
    v.phase === "playing" ? v.phase + "-" + v.me.role + "-" + v.round : v.phase;
  const entered = page !== lastPage;
  if (entered) {
    destroyView();
    lastPage = page;
    selection = "";
    if (v.phase === "lobby") lobby();
    else if (v.phase === "playing")
      v.me.role === "coordinator" ? gallery() : game();
    else debrief();
  }
  mast.textContent =
    v.phase === "playing"
      ? "Room " + v.code + "  /  Round " + v.round
      : "Room " + v.code;
  if (v.phase === "lobby") updateLobby();
  else if (v.phase === "playing")
    v.me.role === "coordinator" ? updateGallery() : updateGame();
  else updateDebrief();
  if (entered) {
    const title = app.querySelector("h1");
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}
function narrator() {
  return '<div class="narrator"><span class="voice" aria-hidden="true">▮▥▮</span><div><strong id="speaker">Room narrator</strong><p id="narration" role="status"></p></div></div>';
}
function lobby() {
  app.innerHTML = `<section class="inner"><div class="page-header"><div><p class="overline">Room ${escape(code)}</p><h1>Assembly</h1></div><strong class="count" id="players"></strong></div>
  <div class="lobby-grid"><div class="lobby-scene"><canvas id="table" aria-label="Waiting room tabletop" role="img"></canvas></div><div class="lobby-details">
  <div class="invite-box"><span class="overline">Invite players</span><div class="code-line"><strong id="code-big"></strong><button type="button" class="quiet" id="copy-link">Copy invite</button></div>
  <label class="sr-only" for="share-url">Room invite link</label><input readonly id="share-url" class="share-url"><div id="net-options"></div></div>
  <div class="roster-line" id="roster"></div><div id="setup" class="session-setup"><label>Group size<select id="size"><option value="0">Use the people here</option><option value="4">4 people</option><option value="6">6 people</option><option value="10">10 people</option></select></label><label>Facilitation<select id="mode"><option value="auto">Automatic narrator</option><option value="human">I’ll coordinate</option></select></label></div><p id="team-plan"></p><p id="host-seat"></p><button type="button" class="primary" id="start">Start round →</button></div></div></section>`;
  board = new Board($("table"));
  board.update(null);
  $("start").onclick = () => action("start");
  async function configure() {
    const success = await action("setup", {
      size: Number($("size").value),
      mode: $("mode").value,
    });
    if (!success) updateLobby();
  }
  $("size").onchange = configure;
  $("mode").onchange = configure;
  $("copy-link").onclick = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw Error();
      await navigator.clipboard.writeText(invite());
      put("copy-link", "Copied");
      setTimeout(() => {
        put("copy-link", "Copy invite");
      }, 2000);
    } catch {
      $("share-url").focus();
      $("share-url").select();
      tell("Select and copy the invite link.");
    }
  };
}
function rosterMarkup(players, allRoles = false) {
  return players
    .map(
      (p) =>
        `<span class="person"><i aria-hidden="true"></i>${escape(p.name)}${p.host ? " <small>host</small>" : ""}${allRoles ? " <small>" + escape(heading[p.role] || "") + "</small>" : ""}</span>`,
    )
    .join("");
}
function updateLobby() {
  const v = view;
  const minimum = v.mode === "human" ? 4 : 3;
  put(
    "players",
    v.roster.length + (v.size ? " / " + v.size + " here" : " here"),
  );
  visible("setup", v.me.host);
  $("size").value = String(v.size);
  $("mode").value = v.mode;
  for (const option of $("size").options)
    option.disabled =
      Number(option.value) > 0 && Number(option.value) < v.roster.length;
  const plan = v.plan;
  put(
    "team-plan",
    "Opening teams · " +
      plan.floor +
      " floor / " +
      plan.relay +
      " relay / " +
      plan.control +
      " control" +
      (plan.coordinator ? " / 1 coordinator" : ""),
  );
  put(
    "host-seat",
    v.mode === "human"
      ? "The host observes both rooms, sends prompts and leads the debrief."
      : "The host plays. The narrator guides the round and the discussion.",
  );
  put("code-big", v.code);
  $("share-url").value = invite();
  updateHTML("roster", rosterMarkup(v.roster));
  visible("start", v.me.host);
  $("start").disabled = !v.canStart;
  put(
    "start",
    v.canStart
      ? "Start round →"
      : "Start round · waiting for " +
          ((v.size || minimum) - v.roster.length) +
          " more",
  );
  if (networkOrigins.length > 1 && !$("network-choice")) {
    $("net-options").innerHTML =
      '<label>Network address<select id="network-choice">' +
      networkOrigins.map((o) => "<option>" + escape(o) + "</option>").join("") +
      "</select></label>";
    $("network-choice").onchange = (e) => {
      linkBase = e.target.value;
      $("share-url").value = invite();
    };
  }
}
function chatMarkup() {
  return `<section class="chat"><div class="section-title"><h2 id="chat-title">Room conversation</h2></div><p id="listeners" class="listeners"></p><ol id="messages" class="messages" aria-label="Room messages" aria-live="polite"></ol>${view.debrief ? '<label class="reply-target">Reply to<select id="reply-stage"></select></label>' : ""}<form id="say-form" class="send-form"><label class="sr-only" for="message">Message</label><input id="message" name="message" maxlength="280" placeholder="Message this room…" autocomplete="off" required><button class="small-primary" type="submit">Send</button></form></section>`;
}
function wireChat() {
  const f = $("say-form");
  const submit = f.querySelector("button");
  const target = $("reply-stage");
  if (target) {
    target.onchange = () => { target.dataset.chosen = "yes"; };
    $("message").oninput = () => {
      if (!$("message").value.trim()) {
        delete target.dataset.chosen;
        target.value = String(view.debrief.promptIndex);
      }
    };
  }
  f.onsubmit = async (e) => {
    e.preventDefault();
    const input = $("message"),
      message = input.value.trim();
    if (!message || submit.disabled) return;
    submit.disabled = true;
    submit.setAttribute("aria-busy", "true");
    submit.textContent = "Sending…";
    const sent = await action("say", {
      text: message,
      stage: target ? Number(target.value) : undefined,
      location: view.location,
    });
    if (!f.isConnected) return;
    submit.removeAttribute("aria-busy");
    submit.textContent = "Send";
    submit.disabled = view.location === "transit";
    if (sent) {
      if (input.value.trim() === message) {
        input.value = "";
        if (target) {
          delete target.dataset.chosen;
          target.value = String(view.debrief.promptIndex);
        }
      }
      if (document.activeElement === document.body || document.activeElement === submit) input.focus();
    }
  };
}
function chatUpdate() {
  const v = view;
  const list = $("messages");
  const pinned = list.scrollHeight - list.scrollTop - list.clientHeight < 15;
  const prev = list.dataset.signature;
  const isRunner = v.phase === "playing" && v.me.role === "relay";
  if (v.debrief) {
    const target = $("reply-stage");
    const { prompts, promptIndex } = v.debrief;
    const drafting = $("message").value.trim() || target.dataset.chosen;
    const selected = drafting ? target.value : String(promptIndex);
    updateHTML("reply-stage", prompts.slice(0, promptIndex + 1).map((prompt, index) =>
      `<option value="${index}">Q${index + 1} · ${escape(prompt)}</option>`
    ).join(""));
    target.value = selected;
  }
  const items = v.messages.map((m) => {
    let source = "";
    if (isRunner) {
      const room = m.location === "floor" ? "Floor" : "Control";
      source = `<small class="heard">${room} · ${clock(m.t)}</small>`;
    } else if (v.phase === "playing") {
      source = `<small class="message-time">${clock(m.t)}</small> `;
    } else if (Number.isInteger(m.stage)) {
      source = `<small class="heard">Q${m.stage + 1}</small>`;
    }
    return `<li>${source}<strong>${escape(m.sender)}</strong> ${escape(m.text)}</li>`;
  }).join("");
  updateHTML("messages", items || '<li class="muted">No messages yet.</li>');
  if (prev !== list.dataset.signature && pinned)
    list.scrollTop = list.scrollHeight;
  const underway = v.phase === "playing" && v.location === "transit";
  $("message").disabled = underway;
  const submit = $("say-form").querySelector("button");
  submit.disabled = underway || submit.hasAttribute("aria-busy");
  $("message").placeholder = isRunner
    ? underway ? "In transit…" : v.location === "floor" ? "Message the floor…" : "Message control…"
    : "Message this room…";
  const audience = v.phase === "debrief" ? v.roster : v.present || [];
  const others = audience
    .filter((p) => p.id !== v.me.id)
    .map((p) => v.debrief ? p.name : p.name + " (" + p.callSign + ")");
  put(
    "listeners",
    underway
      ? "In transit. Your notebook travels with you."
      : others.length
        ? (isRunner ? (v.location === "floor" ? "Floor" : "Control") + " · " : "Here with you · ") + others.join(", ")
        : "You are here alone. Only you will see messages sent now.",
  );
  put(
    "chat-title",
    v.phase === "debrief"
      ? "Common room conversation"
      : isRunner
        ? "Messages heard"
        : v.location === "control"
          ? "Control conversation"
          : "Floor conversation",
  );
}
function hostTools() {
  return `<div class="host-tools" id="host-tools"><button id="end-open" class="text-button">End round</button><div id="end-confirm" hidden><span>Bring everyone back now?</span> <button class="quiet" id="end-now">End and regroup</button> <button class="text-button" id="end-cancel">Keep playing</button></div></div>`;
}
function wireHost() {
  visible("host-tools", view.me.host);
  $("end-open").onclick = () => {
    visible("end-open", false);
    visible("end-confirm", true);
    $("end-cancel").focus();
  };
  $("end-cancel").onclick = () => {
    visible("end-open", true);
    visible("end-confirm", false);
    $("end-open").focus();
  };
  $("end-now").onclick = () => action("end");
}
function stationMarkup() {
  return `<div class="station" id="station"><div class="station-line" aria-hidden="true"></div><div class="station-location first"><i class="floor-icon"></i><span>Floor</span></div><div class="station-location last"><i class="desk-icon"></i><span>Control</span></div><div class="runner" id="runner" aria-hidden="true"><i></i></div><strong id="travel-status"></strong></div>`;
}
function game() {
  const r = view.me.role;
  const notePrompt = r === "control"
    ? "What can the floor decide? What do you need the next runner to confirm?"
    : "What do you want to carry back?";
  const notebook = r === "floor" ? "" :
    `<label class="notes">Private notebook<textarea id="notebook" rows="3" maxlength="1000" placeholder="${notePrompt}"></textarea></label>`;
  app.innerHTML = `<section class="inner game role-${r}"><div class="page-header"><div><p class="overline" id="call-sign"></p><h1>${heading[r]}</h1></div><div class="clock" aria-label="Time remaining"><span>Round clock</span><strong id="clock"></strong></div></div>
  ${narrator()}<div class="game-grid"><section class="stage" id="stage">
  <div id="board-wrap"><div class="board-stage"><canvas id="table" tabindex="0" role="img" aria-label="Checkerboard floor"></canvas></div><div id="board-description" class="board-description"></div></div>
  <div id="station-wrap">${stationMarkup()}</div><div class="brief" id="brief"></div>
  <div id="move-controls"><div id="owned"><label for="pawn">Your unit</label><select id="pawn" aria-label="Your unit"></select><span id="unit-pos" aria-live="polite"></span></div>
  <div class="directions" aria-label="Move selected unit"><button data-dir="up" aria-label="Move up">↗ <small>Row −</small></button><button data-dir="left" aria-label="Move left">↖ <small>Col −</small></button><button data-dir="right" aria-label="Move right">↘ <small>Col +</small></button><button data-dir="down" aria-label="Move down">↙ <small>Row +</small></button></div></div>
  <div id="travels"><button id="travel" class="primary"></button></div></section>
  <aside class="communications">${chatMarkup()}<div id="signal-controls" class="signal-controls"><span>Signal this room</span><button class="quiet" id="need-context">Need more context</button><button class="quiet" id="changed">Conditions changed</button></div><p id="station-signal" role="status"></p>${notebook}${hostTools()}</aside></div></section>`;
  board = new Board($("table"), r === "floor" ? tapCell : null);
  $("table").onkeydown = (e) => {
    const d = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key];
    if (d && r === "floor") {
      e.preventDefault();
      move(...d);
    }
  };
  const dirs = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
  for (const b of app.querySelectorAll("[data-dir]"))
    b.onclick = () => move(...dirs[b.dataset.dir]);
  $("pawn").onchange = () => {
    selection = $("pawn").value;
    updateGame();
  };
  $("travel").onclick = async () => {
    const travel = $("travel");
    travel.disabled = true;
    travel.textContent = "Leaving…";
    const sent = await action("travel", { to: view.location === "floor" ? "control" : "floor" });
    if (!sent && travel.isConnected) updateGame();
  };
  if (notebook) {
    const key = cacheKey(code) + ".round." + view.round + ".notes";
    $("notebook").value = localGet(key);
    $("notebook").oninput = (e) => localSet(key, e.target.value);
  }
  $("need-context").onclick = () => action("react", { kind: "context" });
  $("changed").onclick = () => action("react", { kind: "changed" });
  wireChat();
  wireHost();
}
let pendingMove = "";
function tapCell(x, y) {
  if (pendingMove) return;
  const v = view;
  const clicked = v.board.pawns.find(
    (p) => !p.checkedIn && p.x === x && p.y === y && p.owner === v.me.id,
  );
  if (clicked) {
    selection = clicked.id;
    updateGame();
    return;
  }
  const p = v.board.pawns.find((p) => p.id === selection && !p.checkedIn);
  if (p && Math.abs(x - p.x) + Math.abs(y - p.y) === 1) move(x - p.x, y - p.y);
  else tell("Choose one square directly beside your unit.");
}
async function move(dx, dy) {
  if (!selection || pendingMove) return;
  if (!view.board?.released) {
    tell("Wait for the relay to brief the floor.");
    return;
  }
  const pawn = view.board.pawns.find((p) => p.id === selection);
  const x = pawn.x + dx, y = pawn.y + dy;
  if (x < 0 || x >= view.board.size || y < 0 || y >= view.board.size) {
    tell("That square is outside the floor.");
    return;
  }
  pendingMove = "Moving to " + cellName(x, y) + "…";
  updateGame();
  await action("move", { pawn: selection, dx, dy });
  pendingMove = "";
  if ($("move-controls")) updateGame();
}
function tableInfo(b) {
  const occupied = b.pawns
    .map(
      (p) =>
        "Unit " +
        p.id +
        (p.checkedIn ? " checked in" : " at " + cellName(p.x, p.y)),
    )
    .join(", ");
  const marks = b.markers
    .map((m) => m.shape + " at " + cellName(m.x, m.y))
    .join(", ");
  return (
    occupied +
    ". " +
    marks +
    ". Cart at " +
    cellName(b.obstacle.x, b.obstacle.y) +
    "."
  );
}
function updateBoard(b, interactive) {
  board.update(b, selection);
  const desc = tableInfo(b);
  $("table").setAttribute(
    "aria-label",
    desc + (interactive ? " Use arrow keys to move your selected unit." : ""),
  );
  put("board-description", desc);
}
function routeDiagram() {
  const v = view,
    transit = v.location === "transit",
    loc = v.location === "control" ? "control" : "floor",
    dest = transit ? v.travelTo : loc;
  $("station").dataset.place = dest;
  $("station").classList.toggle("in-transit", transit);
  put(
    "travel-status",
    transit
      ? "In transit · " + v.travelSeconds + "s"
      : v.me.role === "relay"
        ? loc === "control"
          ? "You are in control"
          : "You are on the floor"
        : "Control room",
  );
}
function updateGame() {
  const v = view,
    r = v.me.role,
    b = v.board;
  put("call-sign", v.me.callSign + " · Round " + v.round);
  put("narration", v.narration);
  put("clock", clock(v.secondsLeft));
  put(
    "speaker",
    v.mode === "human"
      ? v.coordinatorCue
        ? "Coordinator"
        : "Station brief"
      : "Room narrator",
  );
  visible("signal-controls", v.location !== "transit");
  put("station-signal", v.signal || "");
  visible("board-wrap", !!b);
  visible("station-wrap", r === "relay");
  visible("move-controls", r === "floor");
  visible("brief", !!v.objective);
  visible("travels", r === "relay");
  if (b) {
    const mine = b.pawns.filter((p) => p.owner === v.me.id && !p.checkedIn);
    if (r === "floor") {
      if (!mine.some((p) => p.id === selection)) selection = mine[0]?.id || "";
      updateHTML(
        "pawn",
        mine
          .map(
            (p) =>
              '<option value="' +
              escape(p.id) +
              '">Unit ' +
              escape(p.id) +
              "</option>",
          )
          .join(""),
      );
      $("pawn").value = selection;
      $("pawn").disabled = !mine.length || !!pendingMove;
      const p = mine.find((p) => p.id === selection);
      put("unit-pos", pendingMove || (p ? cellName(p.x, p.y) : "Checked in"));
      for (const btn of app.querySelectorAll("[data-dir]"))
        btn.disabled = !b.released || !p || !!pendingMove;
    }
    updateBoard(b, r === "floor");
  }
  if (!b) {
    board.clear();
    put("board-description", "");
    $("table").setAttribute("aria-label", "Checkerboard floor");
  }
  if (v.objective) updateHTML("brief", briefMarkup(v));
  if (r === "relay") routeDiagram();
  if (r === "relay") {
    const t = v.location === "transit";
    put(
      "travel",
      t
        ? "Travelling…"
        : v.location === "floor"
          ? "Travel to control →"
          : "Travel to the floor →",
    );
    $("travel").disabled = t;
  }
  chatUpdate();
}
function briefMarkup(v) {
  return `<p class="overline">Mission brief</p><h2>${escape(v.objective)}</h2><ul class="rules">${(v.rules || []).map((s) => "<li>" + escape(s) + "</li>").join("")}</ul><div class="assignments">${(v.assignments || []).map((a) => "<span>Unit " + escape(a.pawn) + ' <b class="shape ' + (a.shape === "circle" ? "circle" : "triangle") + '" aria-hidden="true"></b> ' + escape(a.shape) + "</span>").join("")}</div>`;
}
function cueForm(live) {
  return `<form id="cue-form" class="cue-form"><h2>${live ? "Prompt a team" : "Ask a follow-up"}</h2>
  ${live ? '<label>Audience<select id="cue-to"><option value="all">Everyone</option><option value="floor">Floor team</option><option value="relay">Runners</option><option value="control">Control team</option></select></label>' : ""}
  <label>Your question<input id="cue-text" required maxlength="280" placeholder="What would you like them to consider?"></label><button class="small-primary">Send prompt</button><small id="cue-receipt" role="status"></small></form>`;
}
function wireCue() {
  $("cue-form").onsubmit = async (e) => {
    e.preventDefault();
    const input = $("cue-text"),
      text = input.value.trim();
    if (
      text &&
      (await action("cue", {
        to: $("cue-to")?.value,
        text,
        stage: view.debrief?.promptIndex,
      }))
    ) {
      input.value = "";
      put("cue-receipt", "Prompt delivered.");
    }
  };
}
function gallery() {
  app.innerHTML = `<section class="inner"><div class="page-header"><div><p class="overline">Round ${view.round}</p><h1>Coordinator</h1></div><div class="clock"><span>Round clock</span><strong id="clock"></strong></div></div><div class="game-grid"><section><div class="board-stage"><canvas id="table" role="img" aria-label="Live floor"></canvas></div><p id="board-description"></p><div id="brief" class="brief"></div></section><aside class="communications">${cueForm(true)}<h2>At each station</h2><div id="roster" class="roster-line"></div><h2>Round activity</h2><ol id="events" class="events"></ol>${hostTools()}</aside></div></section>`;
  board = new Board($("table"));
  wireCue();
  wireHost();
}
function updateGallery() {
  put("clock", clock(view.secondsLeft));
  updateBoard(view.board, false);
  updateHTML("brief", briefMarkup(view));
  updateHTML("roster", rosterMarkup(view.roster, true));
  updateHTML("events", eventItems(view.observations));
}
function eventItems(events) {
  return events
    .map(
      (e) => "<li><time>" + clock(e.t) + "</time> " + escape(e.text) + "</li>",
    )
    .join("");
}
function notesText(n) {
  const paragraphs = ["Signal Floor · Round " + n.round, n.summary];
  for (const [stage, prompt] of n.prompts.entries()) {
    paragraphs.push(prompt);
    const entries = n.entries.filter((e) => e.stage === stage);
    paragraphs.push(
      ...(entries.length
        ? entries.map(
            (e) =>
              e.name +
              " (" +
              heading[e.role] +
              ")" +
              (e.kind === "prompt" ? " asked" : "") +
              " — " +
              e.text,
          )
        : ["No written responses."]),
    );
  }
  return paragraphs.join("\n\n");
}
function downloadNotes() {
  const d = view.debrief;
  const text = [...d.history, d.notes].map(notesText).join("\n\n────────\n\n");
  const url = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "Signal-Floor-round-" + view.round + "-notes.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function notesBody(n) {
  return (
    n.prompts
      .map((p, index) => {
        const entries = n.entries.filter((e) => e.stage === index);
        if (!entries.length) return "";
        return (
          "<h3>" +
          escape(p) +
          "</h3><ul>" +
          entries
            .map(
              (e) =>
                "<li><strong>" +
                escape(e.name) +
                "</strong> · " +
                escape(heading[e.role]) +
                (e.kind === "prompt" ? " asked" : "") +
                " — " +
                escape(e.text) +
                "</li>",
            )
            .join("") +
          "</ul>"
        );
      })
      .join("") || "<p>No written responses yet.</p>"
  );
}
function debrief() {
  app.innerHTML = `<section class="inner common"><div class="page-header"><div><p class="overline">Round ${view.round} · Group debrief</p><h1>Common room</h1></div></div>
  ${narrator()}<div class="game-grid"><section><div class="conversation-card"><p class="overline" id="prompt-num"></p><h2 id="prompt" aria-live="polite"></h2><p id="followup" role="status"></p><p id="discussion-progress" class="listeners"></p><button class="quiet" id="pass">Pass this question</button> <button class="quiet" id="next">Next prompt →</button></div><div class="round-record"><h2>Round record</h2><p id="summary"></p><details><summary>Reveal the floor and the brief</summary><div class="board-stage"><canvas id="table" role="img" aria-label="Final board"></canvas></div><p id="board-description" class="board-description"></p><div class="brief" id="brief"></div></details><ol id="events" class="events"></ol></div></section>
  <aside class="communications">${chatMarkup()}${view.me.role === "coordinator" ? cueForm(false) : ""}<details id="shared-notes" class="shared-notes"><summary>Shared learning notes</summary><div id="notes-body"></div></details><button class="quiet" id="download-notes">Download group notes</button><section class="group-reveal"><h2>At each station</h2><div class="roster-line" id="roster"></div></section><button id="replay" class="primary">Play again →</button></aside></div></section>`;
  board = new Board($("table"));
  $("next").onclick = () =>
    action("nextPrompt", { stage: view.debrief.promptIndex });
  $("pass").onclick = () => action("pass", { stage: view.debrief.promptIndex });
  $("download-notes").onclick = downloadNotes;
  if ($("cue-form")) wireCue();
  $("replay").onclick = () => action("replay");
  wireChat();
}
function updateDebrief() {
  const v = view,
    d = v.debrief;
  put("narration", v.narration);
  put("summary", d.summary);
  put(
    "prompt-num",
    "Discussion " + (d.promptIndex + 1) + " of " + d.prompts.length,
  );
  const custom = d.notes.entries.findLast(
    (e) => e.stage === d.promptIndex && e.kind === "prompt",
  );
  put("speaker", v.mode === "auto" ? "Room narrator" : "Common room");
  put("prompt", d.done ? "What we’ll take away" : d.prompts[d.promptIndex]);
  if (d.done) put("prompt-num", "Discussion complete");
  put(
    "followup",
    !d.done && custom ? custom.name + " asks · " + custom.text : "",
  );
  visible("next", v.me.host && !d.done);
  put(
    "next",
    d.promptIndex === d.prompts.length - 1
      ? "Finish discussion"
      : "Next prompt →",
  );
  const automatic = v.mode === "auto" && !d.done;
  visible("discussion-progress", automatic);
  if (automatic) {
    const remaining = d.secondsLeft == null ? "" : " · Up to " + clock(d.secondsLeft) + " left";
    put("discussion-progress", d.responseCount + " of " + v.roster.length + " replied or passed" + remaining);
  }
  visible("pass", automatic);
  $("pass").disabled = d.participated;
  put("pass", d.participated ? "Response recorded" : "Pass this question");
  if ($("cue-form")) visible("cue-form", !d.done);
  const notes =
    d.history
      .map((n) => "<h2>Round " + n.round + "</h2>" + notesBody(n))
      .join("") +
    (d.history.length ? "<h2>This round</h2>" : "") +
    notesBody(d.notes);
  updateHTML("notes-body", notes);
  if (d.done && !$("shared-notes").dataset.completed) {
    $("shared-notes").open = true;
    $("shared-notes").dataset.completed = "yes";
  }
  visible("replay", v.me.host);
  updateHTML("roster", rosterMarkup(v.roster, true));
  updateHTML(
    "events",
    d.events
      .map(
        (e) =>
          "<li><time>" + clock(e.t) + "</time> " + escape(e.text) + "</li>",
      )
      .join(""),
  );
  if (v.board) updateBoard(v.board, false);
  updateHTML("brief", briefMarkup(v));
  chatUpdate();
}
async function boot() {
  if (code && localGet(cacheKey(code))) {
    token = localGet(cacheKey(code));
    try {
      receive(await request("/api/rooms/" + code));
      startPolling();
      loadNetwork();
      return;
    } catch (e) {
      if (e.status !== 401 && e.status !== 404) {
        app.innerHTML =
          '<section class="inner"><h1>Connection interrupted</h1><p>Reconnect to the room host, then reload to return to your seat.</p></section>';
        return;
      }
      localSet(cacheKey(code), "");
      token = "";
    }
  }
  entry();
}
window.render_game_to_text = () =>
  JSON.stringify(
    view
      ? {
          phase: view.phase,
          role: view.me.role,
          location: view.location,
          board: view.board,
          secondsLeft: view.secondsLeft,
          prompt: view.debrief?.prompts[view.debrief.promptIndex],
        }
      : { phase: "entry" },
  );
boot();
