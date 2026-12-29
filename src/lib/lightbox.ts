const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const SWIPE_DISTANCE = 50;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const thumbnailOf = (shot: HTMLAnchorElement) => shot.querySelector("img")!;

function createLightbox(dialog: HTMLDialogElement) {
  const root = document.documentElement;
  const find = <T extends HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!;
  const view = find("[data-view]");
  const image = find<HTMLImageElement>("[data-image]");
  const caption = find("[data-caption]");
  const count = find("[data-count]");
  const zoom = find("[data-zoom]");
  const steps = dialog.querySelectorAll<HTMLButtonElement>("[data-step]");

  let shots: HTMLAnchorElement[] = [];
  let index = 0;
  let closing = false;
  let leaving: HTMLElement | null = null;
  let touchStart: { x: number; y: number } | null = null;

  const zoomed = () => view.classList.contains("zoomed");

  function setZoom(on: boolean) {
    view.classList.toggle("zoomed", on);
    zoom.setAttribute("aria-pressed", String(on));
    if (on) {
      view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
      view.scrollTop = (view.scrollHeight - view.clientHeight) / 2;
    }
  }

  function show(next: number) {
    index = (next + shots.length) % shots.length;
    const shot = shots[index];
    const thumbnail = thumbnailOf(shot);
    const width = Number(shot.dataset.width);
    const height = Number(shot.dataset.height);
    setZoom(false);
    image.width = width;
    image.height = height;
    image.style.setProperty("--ratio", String(width / height));
    image.style.setProperty("--natural", `${width}px`);
    image.style.backgroundImage = `url("${thumbnail.currentSrc || thumbnail.src}")`;
    // Clearing src first shows the thumbnail background, not the last screenshot, while this one loads.
    image.removeAttribute("src");
    image.src = shot.href;
    image.alt = thumbnail.alt;
    caption.textContent = shot.dataset.caption ?? "";
    count.textContent = `${index + 1} / ${shots.length}`;
    [index + 1, index - 1].forEach((near) => {
      new Image().src = shots[(near + shots.length) % shots.length].href;
    });
  }

  function step(by: number) {
    if (closing || shots.length < 2) return;
    setZoom(false);
    leaving?.remove();
    if (reducedMotion()) {
      show(index + by);
      return;
    }

    const box = image.getBoundingClientRect();
    const old = image.cloneNode() as HTMLImageElement;
    old.removeAttribute("data-image");
    old.alt = "";
    old.classList.add("lightbox-leaving");
    Object.assign(old.style, {
      left: `${box.left}px`,
      top: `${box.top}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
    });
    dialog.append(old);
    leaving = old;
    show(index + by);

    const distance = window.innerWidth * by;
    const options = { duration: 480, easing: EASE };
    old.animate(
      [{ transform: "none", opacity: 1 }, { transform: `translateX(${-distance}px)`, opacity: 0 }],
      options,
    ).finished.finally(() => old.remove());
    image.getAnimations().forEach(animation => animation.cancel());
    image.animate(
      [{ transform: `translateX(${distance}px)`, opacity: 0 }, { transform: "none", opacity: 1 }],
      options,
    );
  }

  function flight() {
    const from = thumbnailOf(shots[index]).getBoundingClientRect();
    const to = image.getBoundingClientRect();
    const visible = from.width > 0 && from.bottom > 0 && from.top < window.innerHeight
      && from.right > 0 && from.left < window.innerWidth;
    if (!visible || !to.width) return "scale(0.96)";
    return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`;
  }

  function open(group: string) {
    if (dialog.open) return;
    shots = [...document.querySelectorAll<HTMLAnchorElement>("a[data-lightbox]")]
      .filter(shot => shot.dataset.lightbox === group);
    steps.forEach(button => (button.disabled = shots.length < 2));
    shots[0].focus({ preventScroll: true });
    root.style.setProperty("--scrollbar", `${window.innerWidth - document.body.offsetWidth}px`);
    root.classList.add("lightbox-open");
    dialog.showModal();
    show(0);
    if (!reducedMotion()) {
      image.animate([{ transform: flight() }, { transform: "none" }], { duration: 450, easing: EASE });
    }
  }

  async function close() {
    if (closing || !dialog.open) return;
    closing = true;
    setZoom(false);
    leaving?.remove();
    image.getAnimations().forEach(animation => animation.cancel());
    if (!reducedMotion()) {
      const options = { duration: 260, easing: EASE, fill: "forwards" } as const;
      const animations = [
        image.animate([{ transform: "none" }, { transform: flight() }], options),
        dialog.animate([{ opacity: 1 }, { opacity: 0 }], options),
      ];
      await Promise.allSettled(animations.map(animation => animation.finished));
      dialog.close();
      animations.forEach(animation => animation.cancel());
    } else {
      dialog.close();
    }
    closing = false;
  }

  steps.forEach(button => button.addEventListener("click", () => step(Number(button.dataset.step))));
  find("[data-close]").addEventListener("click", close);
  zoom.addEventListener("click", () => setZoom(!zoomed()));
  image.addEventListener("click", () => setZoom(!zoomed()));
  dialog.addEventListener("click", (event) => {
    if (event.target === view || event.target === dialog) close();
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener("close", () => root.classList.remove("lightbox-open"));
  dialog.addEventListener("keydown", (event) => {
    if (zoomed()) return;
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  });
  view.addEventListener("touchstart", (event) => {
    const touch = event.touches[0];
    touchStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }, { passive: true });
  view.addEventListener("touchend", (event) => {
    if (!touchStart || zoomed()) return;
    const x = event.changedTouches[0].clientX - touchStart.x;
    const y = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(x) > SWIPE_DISTANCE && Math.abs(x) > Math.abs(y)) step(x < 0 ? 1 : -1);
  });

  return { open };
}

const lightboxes = new WeakMap<HTMLDialogElement, ReturnType<typeof createLightbox>>();

// Listening on the document works whenever this script runs, and after client-side navigation.
document.addEventListener("click", (event) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const trigger = (event.target as Element).closest<HTMLAnchorElement>("a[data-lightbox]");
  const dialog = document.querySelector<HTMLDialogElement>("#lightbox");
  if (!trigger || !dialog) return;
  event.preventDefault();
  let lightbox = lightboxes.get(dialog);
  if (!lightbox) {
    lightbox = createLightbox(dialog);
    lightboxes.set(dialog, lightbox);
  }
  lightbox.open(trigger.dataset.lightbox!);
}, { capture: true });
