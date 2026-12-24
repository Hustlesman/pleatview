// The site's clips. One plays at a time: the one most in view. None plays by itself for people who ask
// their device for less motion or less data, or once someone pauses one; the button plays it.
// Without this script, the browser's own controls stay.
(() => {
  const clips = [...document.querySelectorAll(".clip")].map((box) => ({ clip: box.querySelector("video"), button: box.querySelector("button"), share: 0 }));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData;
  let auto = !calm;
  const only = (one) => {
    for (const { clip } of clips) if (clip !== one?.clip) clip.pause();
    if (one?.clip.paused) one.clip.play().catch(() => {});  // (a phone that saves power says no: the still stays)
  };
  const look = new IntersectionObserver((entries) => {
    for (const entry of entries) clips.find(({ clip }) => clip === entry.target).share = entry.intersectionRatio;
    if (auto) only(clips.filter(({ share }) => share >= 0.3).sort((a, b) => b.share - a.share)[0]);
    else for (const { clip, share } of clips) if (share < 0.3) clip.pause();
  }, { threshold: [0, 0.3, 0.5, 0.7, 0.9, 1] });
  for (const one of clips) {
    const { clip, button } = one;
    const say = () => {
      button.classList.toggle("playing", !clip.paused);
      button.setAttribute("aria-label", clip.paused ? "Play the animation" : "Pause the animation");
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
})();
