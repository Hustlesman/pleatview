// The parts of the site to try: the TV that shows a place, a day at a school, the price for your screens
// (home), one message to the sites you choose (console), a connection that stops (technical). They are
// drawings of what PleatView does: nothing is sent or kept. Pictures come from img/scenes.svg.
// Without this script the pages read the same, and these controls stay out of sight.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const SVG = "http://www.w3.org/2000/svg";
  const make = (tag, props) => Object.assign(document.createElement(tag), props);

  function drawn(scene) {
    const svg = document.createElementNS(SVG, "svg");
    const use = document.createElementNS(SVG, "use");
    svg.setAttribute("viewBox", "0 0 320 180");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", `img/scenes.svg#${encodeURIComponent(scene)}`);  // (a name, never markup)
    svg.append(use);
    return svg;
  }
  // A screen changes the way the logo folds: three pleats open, then the picture is whole.
  function show(glass, scene, picture = drawn(scene)) {
    if (glass.dataset.scene === scene) return;
    glass.dataset.scene = scene;
    const old = glass.now || glass.firstElementChild;
    glass.now = picture;
    if (calm.matches || !old) { glass.replaceChildren(picture); return; }
    const pleats = make("div", { className: "folds" });
    for (let i = 0; i < 3; i++) {
      const fold = make("div", {});
      fold.append(picture.cloneNode(true));
      pleats.append(fold);
    }
    pleats.lastElementChild.addEventListener("animationend", () => { if (glass.now === picture) glass.replaceChildren(picture); });
    glass.replaceChildren(old, pleats);
  }

  // Home: choose a place, and the TV shows a screen for it.
  const places = document.querySelector("#uses .cards");
  if (places) {
    const tv = document.querySelector(".tv");
    const glass = make("div", { className: "glass over" });
    const photo = tv.querySelector("img");
    const says = tv.querySelector("figcaption");
    const real = says.textContent;
    const tabs = make("div", { className: "places" });
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", "Choose a place to see its screen");
    const rows = [...places.querySelectorAll("[data-scene]")].map((row) => {
      const head = row.querySelector("h3");
      const name = head.textContent;
      const button = make("button", { type: "button", textContent: name });
      const tab = make("button", { type: "button", textContent: row.dataset.short || name });
      tabs.append(tab);
      return { row, head, name, buttons: [button, tab] };
    });
    // Beside the TV, the names are the buttons. Stacked, the tabs under the TV are, and the names are text.
    const beside = matchMedia("(min-width: 1041px)");
    const place = () => { for (const { head, name, buttons } of rows) head.replaceChildren(beside.matches ? buttons[0] : name); };
    beside.addEventListener("change", place);
    place();
    let hover = 0;
    const choose = (one) => {
      const { scene } = one.row.dataset;
      for (const { row, buttons } of rows) {
        row.classList.toggle("chosen", row === one.row);
        for (const b of buttons) b.setAttribute("aria-pressed", String(row === one.row));
      }
      if (scene !== "photo" && !glass.isConnected) { glass.append(photo.cloneNode()); tv.querySelector(".tv-screen").append(glass); }
      if (glass.isConnected) show(glass, scene, scene === "photo" ? photo.cloneNode() : undefined);
      photo.alt = scene === "photo" ? one.row.dataset.alt || photo.alt : "";
      says.textContent = scene === "photo" ? real : `An example: ${one.row.dataset.says}`;
    };
    rows.find(({ row }) => row.dataset.scene === "photo").row.dataset.alt = photo.alt;
    for (const one of rows) {
      one.buttons[1].addEventListener("click", () => choose(one));
      one.row.addEventListener("click", () => { if (beside.matches) choose(one); });  // (its button is in it)
      one.row.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && beside.matches) hover = setTimeout(choose, 160, one); });
      one.row.addEventListener("pointerleave", () => clearTimeout(hover));
    }
    says.setAttribute("aria-live", "polite");
    tv.insertBefore(tabs, says);
    places.classList.add("live");
    choose(rows.find(({ row }) => row.dataset.scene === "photo"));
  }

  // Home: a day at a school. The schedule is the one written in the page.
  const day = document.getElementById("day");
  if (day) {
    const time = day.querySelector("input[type=range]");
    const clock = day.querySelector("[data-clock]");
    const rain = day.querySelector("[data-rain]");
    const play = day.querySelector("[data-play]");
    const lanes = [...day.querySelectorAll(".lane")].map((lane, i) => ({
      name: lane.querySelector("strong").textContent,
      items: [...lane.querySelectorAll("li")].map((li) => ({ li, from: +li.dataset.from, to: +li.dataset.to, scene: li.dataset.scene, what: li.querySelector("b").textContent })),
      glass: day.querySelectorAll(".glass")[i],
      says: day.querySelectorAll(".seen figcaption span")[i],
    }));
    const wet = { from: 12, to: 14, scene: "wet", what: "Wet lunch" };
    const hhmm = (t) => `${String(Math.floor(t)).padStart(2, "0")}:${String((t % 1) * 60).padStart(2, "0")}`;
    let told = "";
    const at = () => {
      day.style.setProperty("--t", time.value);
      const t = Math.floor(time.value * 4) / 4;
      if (told === `${t} ${rain.checked}`) return;
      told = `${t} ${rain.checked}`;
      const said = [];
      clock.textContent = hhmm(t);
      for (const { name, items, glass, says } of lanes) {
        const due = items.find(({ from, to }) => t >= from && t < to);
        const now = rain.checked && t >= wet.from && t < wet.to ? wet : due;
        for (const { li } of items) li.classList.toggle("on", !!now && now.li === li);
        show(glass, now ? now.scene : "off");
        says.textContent = now ? now.what : "Asleep";
        said.push(`${name}: ${says.textContent}`);
      }
      time.setAttribute("aria-valuetext", `${hhmm(t)}. ${said.join(". ")}`);
    };
    let frame = 0;
    const stop = () => { cancelAnimationFrame(frame); frame = 0; time.step = 0.25; at(); play.textContent = "Play the day"; };
    const start = () => {
      let last = performance.now();
      if (+time.value >= +time.max) time.value = time.min;
      let t = +time.value;
      time.step = "any";
      play.textContent = "Pause";
      const step = (now) => {
        t += Math.min(now - last, 100) / 1000;  // (an hour a second)
        last = now;
        time.value = t;
        at();
        if (t < +time.max) frame = requestAnimationFrame(step); else stop();
      };
      frame = requestAnimationFrame(step);
    };
    time.addEventListener("input", () => { stop(); at(); });
    rain.addEventListener("change", () => {
      day.classList.toggle("wet", rain.checked);
      if (rain.checked && !frame) time.value = 12.5;
      at();
    });
    play.addEventListener("click", () => { auto.disconnect(); if (frame) stop(); else start(); });
    // It plays once by itself, when it's in view, for people who don't ask for less motion.
    const auto = new IntersectionObserver(([seen]) => {
      if (seen.isIntersecting) { auto.disconnect(); if (!calm.matches && !frame) { time.value = time.min; start(); } }
    }, { threshold: 0.7 });
    for (const event of ["pointerdown", "keydown"]) day.addEventListener(event, () => auto.disconnect());
    for (const el of day.querySelectorAll("[data-with-script]")) el.hidden = false;
    day.querySelector("[data-no-script]").hidden = true;
    auto.observe(day.querySelector(".seen"));
    at();
  }

  // Home: the prices for the number of screens, from the prices on the plans.
  const count = document.getElementById("screens");
  if (count) {
    const STEPS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 75, 100, 150, 200, 250];
    const section = document.getElementById("pricing");
    const shown = section.querySelector("[data-count]");
    const money = (sign, sum) => sign + sum.toLocaleString("en-NZ", { minimumFractionDigits: sum % 1 ? 2 : 0, maximumFractionDigits: 2 });
    const work = () => {
      const n = STEPS[count.value];
      const many = n === 1 ? "1 screen" : n >= 250 ? "250 screens or more" : `${n} screens`;
      const monthly = document.getElementById("bill-monthly").checked;
      shown.textContent = n >= 250 ? "250 or more" : many;
      count.setAttribute("aria-valuetext", many);
      for (const line of section.querySelectorAll("[data-total]")) {
        const plan = line.closest(".plan");
        const each = +plan.querySelector(monthly ? ".price .monthly" : ".price .yearly").textContent;
        const sign = plan.querySelector("[data-sign]").textContent;
        const [sum, note] = n >= 250 ? ["Talk to us", "We give you a price for the quantity"]
          : [`${money(sign, each * n)} a month`, n <= 2 ? "Or use the Console free on 2 screens" : monthly ? `for ${many}, before tax` : `for ${many}: ${money(sign, each * n * 12)} a year, before tax`];
        line.querySelector("strong").textContent = sum;
        line.querySelector("span").textContent = note;
      }
    };
    count.addEventListener("input", work);
    section.addEventListener("change", () => setTimeout(work));  // (after prices.js has changed the currency)
    for (const el of section.querySelectorAll("[data-with-script]")) el.hidden = false;
    work();
  }

  // The business page: one message, the sites you choose.
  const alert = document.getElementById("message");
  if (alert) {
    const send = alert.querySelector("[data-send]");
    const says = alert.querySelector("[role=status]");
    const sites = [...alert.querySelectorAll(".site")].map((site) => ({ site, box: site.querySelector("input"), screens: [...site.querySelectorAll(".glass")] }));
    const usual = new Map(sites.flatMap(({ screens }) => screens.map((glass) => [glass, glass.dataset.scene])));
    const kinds = [...alert.querySelectorAll("[name=what]")];
    let on = false;
    const look = () => {
      const chosen = sites.filter(({ box }) => box.checked);
      const scene = kinds.find((kind) => kind.checked).value;
      if (!chosen.length) on = false;
      for (const { site, box, screens } of sites) {
        site.classList.toggle("reached", on && box.checked);
        for (const glass of screens) show(glass, on && box.checked ? scene : usual.get(glass));
      }
      send.textContent = on ? "Clear the message" : "Send the message";
      send.disabled = !chosen.length;
      const n = chosen.length * 3;
      says.textContent = !chosen.length ? "Choose one site or more."
        : on ? `The message is on ${n} screens at ${chosen.length === 1 ? "1 site" : `${chosen.length} sites`}. It stays until a person clears it.`
          : `${n} screens show their usual content.`;
    };
    send.addEventListener("click", () => { on = !on; look(); });
    for (const input of alert.querySelectorAll("input")) input.addEventListener("change", look);
    alert.hidden = false;
    look();
  }

  // The technical page: the connection stops, the screen goes on, and its records wait for the connection.
  const cut = document.getElementById("cut");
  if (cut) {
    const flow = cut.closest(".flow-panel");
    const glass = cut.querySelector(".glass");
    const [head, body] = cut.querySelectorAll("[role=status] > *");
    const button = cut.querySelector("button");
    const DAY = [["welcome", "08:00"], ["notices", "10:00"], ["lunch", "12:00"], ["buses", "15:00"]];
    const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const when = cut.querySelector("[data-when]");
    const waits = cut.querySelector("[data-waits]");
    let timer = 0, step = 0, waiting = 0;
    const tick = () => {
      step += 1;
      const [scene, hour] = DAY[step % 4];
      show(glass, scene);
      when.textContent = `${DAYS[Math.floor(step / 4)]}, ${hour}`;
      waiting += 1;
      waits.textContent = waiting;
      if (step >= 27) { clearInterval(timer); timer = 0; body.textContent = "A week without a connection. The screen still follows its schedule. It does this for weeks."; }
    };
    button.addEventListener("click", () => {
      const off = flow.classList.toggle("cut");
      clearInterval(timer);
      timer = 0;
      if (off) {
        step = -1; waiting = 0;
        head.textContent = "No connection";
        body.textContent = "The screen follows its schedule. Its records wait on the screen.";
        button.textContent = "Connect again";
        tick();
        timer = setInterval(tick, 850);
      } else {
        head.textContent = "Connected again";
        body.textContent = `The screen sent ${waiting === 1 ? "1 record" : `${waiting} records`} of proof of play. The Console has the full record.`;
        waits.textContent = waiting = 0;
        button.textContent = "Stop the connection";
      }
    });
    cut.hidden = false;
  }
})();
