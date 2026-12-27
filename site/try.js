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

  // Home: the prices for the number of screens, from the prices on the plans. The slider goes from 1 to 250 (or
  // more) by the same share each step, so 2, 10 and 100 are as easy to find; it holds on to the common numbers.
  const slider = document.getElementById("screens");
  if (slider) {
    const COMMON = [2, 5, 10, 25, 50, 100, 250], MOST = 250;
    const section = document.getElementById("pricing");
    const [says, count, presets] = ["[data-fits]", "[data-count]", ".presets"].map((what) => section.querySelector(what));
    const [less, more] = section.querySelectorAll("[data-step]");
    const place = (n) => Math.log(n) / Math.log(MOST);  // 0 to 1
    const money = (sign, sum) => sign + sum.toLocaleString("en-NZ", { minimumFractionDigits: sum % 1 ? 2 : 0, maximumFractionDigits: 2 });
    // A number changes the way a counter does: only the digits that are new move, up for more, down for less.
    const value = (text) => +text.replace(/[^\d.]/g, "");
    const roll = (el, text) => {
      const was = el.textContent;
      if (was === text) return;
      clearTimeout(el.rolled);
      if (calm.matches || !was) { el.textContent = text; return; }
      const way = value(text) < value(was) ? "roll down" : "roll";
      el.replaceChildren(...[...text].map((c, i) => c === was.at(i - text.length) && was.length >= text.length - i ? c : make("span", { className: way, textContent: c })));
      el.rolled = setTimeout(() => { el.textContent = text; }, 320);  // (one word again, for who reads it aloud)
    };
    let n = 10;
    const buttons = COMMON.map((many) => {
      const button = make("button", { type: "button", textContent: many < MOST ? many : `${MOST}+` });
      button.style.setProperty("--at", place(many));
      button.setAttribute("aria-label", many < MOST ? `${many} screens` : `${MOST} screens or more`);
      button.addEventListener("click", () => set(many));
      return button;
    });
    presets.append(...buttons);
    const work = () => {
      const lots = n >= MOST, screens = n === 1 ? "1 screen" : lots ? `${MOST} screens or more` : `${n} screens`;
      const monthly = document.getElementById("bill-monthly").checked;
      roll(count.querySelector("b"), lots ? `${MOST}+` : String(n));
      count.lastElementChild.textContent = n === 1 ? "screen" : "screens";
      slider.setAttribute("aria-valuetext", screens);
      slider.style.setProperty("--at", slider.value / slider.max);
      less.disabled = n === 1;
      more.disabled = lots;
      buttons.forEach((button, i) => button.setAttribute("aria-pressed", COMMON[i] === n));
      section.classList.toggle("lots", lots);
      const left = n - 5;
      says.textContent = lots ? `For ${MOST} screens or more, we agree a price for the quantity with you.`
        : n <= 2 ? `${n === 1 ? "1 screen" : "2 screens"} can stay free. After the trial, the Console's Free plan holds 2 screens.`
        : n <= 5 ? `All ${n} screens fit in the 30-day trial of Pro.`
        : `Start the 30-day trial with 5 screens. Add the other ${left === 1 ? "screen" : left} when you choose a plan.`;
      for (const box of section.querySelectorAll("[data-total]")) {
        const plan = box.closest(".plan");
        const [year, month] = ["yearly", "monthly"].map((how) => +plan.querySelector(`.price .${how}`).textContent * n);
        const sign = plan.querySelector("[data-sign]").textContent, saved = money(sign, (month - year) * 12);
        const [sum, line, note] = lots ? ["Talk to us", "We give you a price for the quantity", ""]
          : [`${money(sign, monthly ? month : year)} a month`, `for ${screens}, before tax`,
            monthly ? `Billed yearly, you save ${saved} a year` : `${money(sign, year * 12)} a year. You save ${saved}`];
        roll(box.querySelector("strong"), sum);
        box.children[1].textContent = line;
        box.children[2].textContent = note;
      }
      const free = section.querySelector("[data-free]");
      roll(free.querySelector("strong"), `${free.closest(".plan").querySelector("[data-sign]").textContent}0 a month`);
    };
    const set = (many, keep) => {
      n = Math.min(MOST, Math.max(1, many));
      if (!keep) slider.value = Math.round(place(n) * slider.max);
      work();
    };
    slider.addEventListener("input", () => {
      const at = slider.value / slider.max;
      const near = COMMON.find((many) => Math.abs(place(many) - at) < 0.012);
      set(near || Math.round(MOST ** at), !near);
    });
    slider.addEventListener("keydown", (event) => {  // one screen at a time; Page Up and Page Down go to the common numbers
      const to = { ArrowRight: n + 1, ArrowUp: n + 1, ArrowLeft: n - 1, ArrowDown: n - 1, Home: 1, End: MOST,
        PageUp: COMMON.find((many) => many > n) || MOST, PageDown: COMMON.findLast((many) => many < n) || 1 }[event.key];
      if (!to && to !== 0) return;
      event.preventDefault();
      set(to);
    });
    for (const button of [less, more]) button.addEventListener("click", () => set(n + +button.dataset.step));
    section.addEventListener("change", (event) => { if (event.target !== slider) setTimeout(work); });  // (after prices.js has changed the currency)
    for (const el of section.querySelectorAll("[data-with-script]")) el.hidden = false;
    set(n);
    // The plans come in one after the other, once, when they are reached.
    const offer = section.querySelector(".offer");
    if (!calm.matches && offer.getBoundingClientRect().top > innerHeight) {
      offer.classList.add("wait");
      const seen = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        offer.classList.replace("wait", "come");
      }, { threshold: 0.08 });
      seen.observe(offer);
    }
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
