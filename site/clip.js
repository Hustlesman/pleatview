// The site's clips. One plays at a time: the one most in view. None plays by itself for people who ask
// their device for less motion or less data, or once someone pauses one; the button plays it.
// In the home page's reel the clips take turns. One chosen by its name, or by its own address, stays.
// Without this script, the browser's own controls stay, and the reel's names still work.
(() => {
  const clips = [...document.querySelectorAll(".clip")].map((box) => ({ clip: box.querySelector("video"), button: box.querySelector("button"), slide: box.closest(".slide"), share: 0 }));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData;
  let auto = !calm;
  const shown = ({ slide }) => !slide || slide.classList.contains("on");
  const only = (one) => {
    for (const { clip } of clips) if (clip !== one?.clip) clip.pause();
    if (one?.clip.paused) one.clip.play().catch(() => {});  // (a phone that saves power says no: the still stays)
  };
  const settle = () => {
    if (auto) only(clips.filter((one) => shown(one) && one.share >= 0.3).sort((a, b) => b.share - a.share)[0]);
    else for (const one of clips) if (!shown(one) || one.share < 0.3) one.clip.pause();
  };
  const look = new IntersectionObserver((entries) => {
    for (const entry of entries) clips.find(({ clip }) => clip === entry.target).share = entry.intersectionRatio;
    settle();
  }, { threshold: [0, 0.3, 0.5, 0.7, 0.9, 1] });
  for (const one of clips) {
    const { clip, button } = one;
    const say = () => {
      button.classList.toggle("playing", !clip.paused);
      button.setAttribute("aria-label", clip.paused ? "Play the clip" : "Pause the clip");
    };
    clip.controls = false;
    button.hidden = false;
    clip.addEventListener("play", say);
    clip.addEventListener("pause", say);
    button.addEventListener("click", () => {
      auto = clip.paused && !calm;
      only(clip.paused ? one : null);
    });
    look.observe(clip);
    say();
  }

  const reel = document.querySelector(".reel");
  if (!reel) return;
  const turns = clips.filter(({ slide }) => slide && reel.contains(slide));
  const names = [...reel.querySelectorAll(".picks a")];
  const still = ({ clip }) => { if (clip.dataset.poster) { clip.poster = clip.dataset.poster; delete clip.dataset.poster; } };
  let stays = calm;
  const show = (n) => {
    turns.forEach((one, i) => {
      one.slide.classList.toggle("on", i === n);
      one.clip.loop = stays;
      if (i === n) names[i].setAttribute("aria-current", "true"); else names[i].removeAttribute("aria-current");
    });
    names[n].style.setProperty("--done", calm ? 1 : 0);
    still(turns[n]);
    if (turns[n].clip.readyState) turns[n].clip.currentTime = 0;
    settle();
  };
  const choose = (n) => { stays = true; auto = !calm; show(n); };
  const asked = () => turns.findIndex(({ slide }) => `#${slide.id}` === location.hash);
  turns.forEach((one, n) => {
    const next = (n + 1) % turns.length, { clip } = one;
    clip.addEventListener("timeupdate", () => {
      if (!shown(one) || !clip.duration) return;
      names[n].style.setProperty("--done", clip.currentTime / clip.duration);
      if (!stays && clip.currentTime > clip.duration / 2) { still(turns[next]); turns[next].clip.preload = "auto"; }  // (ready for its turn)
    });
    clip.addEventListener("ended", () => { if (shown(one)) show(next); });
    names[n].addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();  // (the clip changes where it is: the page does not move)
      history.replaceState(null, "", names[n].hash);
      choose(n);
    });
  });
  addEventListener("hashchange", () => { if (asked() >= 0) choose(asked()); });
  reel.classList.add("live");
  if (asked() >= 0) choose(asked()); else show(0);
})();
