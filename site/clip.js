// The clip in the home page's lead: it plays only while it's in view, and never by itself for people
// who ask their device for less motion or less data; they keep its still, and the button plays it.
// Without this script, the browser's own controls stay.
(() => {
  const clip = document.querySelector(".hero-clip video");
  const button = document.querySelector(".hero-clip button");
  if (!clip || !button) return;
  clip.controls = false;
  button.hidden = false;
  let wanted = !(matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData);
  const say = () => {
    button.classList.toggle("playing", !clip.paused);
    button.setAttribute("aria-label", clip.paused ? "Play the animation" : "Pause the animation");
  };
  const set = (on) => { if (on) clip.play().catch(() => {}); else clip.pause(); };  // (a phone that saves power says no: the still stays)
  clip.addEventListener("play", say);
  clip.addEventListener("pause", say);
  button.addEventListener("click", () => { wanted = clip.paused; set(wanted); });
  new IntersectionObserver(([entry]) => set(wanted && entry.isIntersecting), { threshold: 0.3 }).observe(clip);
  say();
})();
