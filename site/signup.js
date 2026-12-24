/* The sign-up form (signup.html). First-party, no library, nothing from anywhere else, nothing
   kept in the browser (no cookie, no storage).

   - The switch is the page's data-signup. Unless it says "open", this script stops here: no
     listener, no ticket, nothing sent.
   - The country starts as the browser's own time zone says (New Zealand or Australia, else a
     different country, which sends nothing and points to early access).
   - When someone starts typing, a ticket comes from our checking service (the form's data-gate),
     as for the enquiry form. Sending posts the form as JSON to that service, which checks it and
     passes it on. Whatever goes wrong, everything typed stays in the form.
   - The answer is the same for every address: the page never says who has an account.
   - The service's answers: {ok: true}, or {ok: false, code, error}. The page has its own sentence
     for each code a person can act on; for "field" it shows the service's words, which name the field. */
(function () {
  "use strict";
  if (document.documentElement.getAttribute("data-signup") !== "open") return;
  var form = document.getElementById("signup-form");
  if (!form) return;
  var box = form.closest(".enquiry");
  var error = form.querySelector(".form-error[role=alert]");
  var sent = box.querySelector(".sent");
  var button = form.querySelector("button[type=submit]");
  var gate = form.getAttribute("data-gate");
  var SAID = ["field", "country", "wait", "busy", "closed"];  // (the codes with a sentence of their own; any other is "later")
  var ticket = null;  // a promise of {ticket, at, least}

  function home() {
    var zone = "";
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { /* (an old browser: New Zealand) */ }
    if (!zone || /^(Pacific\/(Auckland|Chatham)|NZ)/.test(zone)) return "NZ";
    if (/^Australia\//.test(zone)) return "AU";
    return "other";
  }
  function country() { box.setAttribute("data-country", form.elements.country.value.toLowerCase()); }

  function state(name, code, words) {
    box.setAttribute("data-state", name);
    button.disabled = name === "sending";
    form.setAttribute("aria-busy", String(name === "sending"));
    if (name === "failed") {
      if (SAID.indexOf(code) < 0 || (code === "field" && !words)) code = "later";
      Array.prototype.forEach.call(error.querySelectorAll("[data-code]"), function (line) {
        if (line.getAttribute("data-code") === "field") line.textContent = code === "field" ? words : "";
        line.hidden = line.getAttribute("data-code") !== code;
      });
    }
    error.hidden = name !== "failed";
    sent.hidden = name !== "sent";
    if (name === "sent") sent.focus();
  }
  function later(ms) { return new Promise(function (done) { setTimeout(done, ms); }); }

  function getTicket() {
    if (!ticket) {
      ticket = fetch(gate + "/v1/ticket", { mode: "cors", credentials: "omit", cache: "no-store" })
        .then(answer)
        .then(function (data) {
          if (!data.ticket) { var failure = new Error(""); failure.code = data.code; throw failure; }
          return { ticket: data.ticket, at: Date.now(), least: (data.least || 4) * 1000 };
        });
      ticket.catch(function () { ticket = null; });  // (asked again at the next try)
    }
    return ticket;
  }

  // Only our service's own answers are read: anything else (a challenge page, a proxy's error) is a failure.
  function answer(response) {
    if ((response.headers.get("Content-Type") || "").indexOf("application/json") !== 0) throw new Error("");
    return response.json();
  }

  function send(again) {
    var got;
    return getTicket().then(function (t) {
      got = t;
      return later(Math.max(0, t.least + 300 - (Date.now() - t.at)));
    }).then(function () {
      var f = form.elements;
      return fetch(gate + "/v1/signup", {
        method: "POST", mode: "cors", credentials: "omit", cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: f.name.value, email: f.email.value, organisation: f.organisation.value, country: f.country.value,
                               website: f.website.value, ticket: got.ticket }),
      });
    }).then(answer).then(function (data) {
      if (data.ok) return;
      if (data.code !== "quick") ticket = null;  // (used, or no good: a new one for the next try)
      if (!again && (data.code === "quick" || data.code === "ticket")) return send(true);
      var failure = new Error("");
      failure.code = data.code;
      failure.words = typeof data.error === "string" ? data.error : "";
      throw failure;
    }, function (problem) {
      ticket = null;
      throw problem;
    });
  }

  form.elements.country.value = home();
  country();
  form.addEventListener("change", function (e) { if (e.target.name === "country") country(); });
  form.addEventListener("focusin", function () { getTicket().catch(function () {}); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.elements.country.value === "other") return;  // (nothing is sent: the words point to early access)
    state("sending");
    send(false).then(function () {
      sent.querySelector(".sent-to").textContent = form.elements.email.value.trim();
      state("sent");
    }, function (problem) {
      state("failed", problem && problem.code, problem && problem.words);  // (never the browser's own, such as "Failed to fetch")
      getTicket().catch(function () {});  // (ready for the next try)
    });
  });

  // Send it again: the form back, with everything still in it.
  sent.querySelector(".again").addEventListener("click", function () {
    state("idle");
    form.elements.email.focus();
  });
})();
