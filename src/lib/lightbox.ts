const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const SWIPE_DISTANCE = 50;

export function setupLightbox() {
  const dialog = document.querySelector<HTMLDialogElement>("#lightbox");
  if (!dialog || dialog.dataset.ready) return;
  dialog.dataset.ready = "true";

  const find = <T extends HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!;
  const view = find("[data-view]");
  const image = find<HTMLImageElement>("[data-image]");
  const caption = find("[data-caption]");
  const count = find("[data-count]");
  const thumbs = find("[data-thumbs]");
  const zoom = find("[data-zoom]");
  const arrows = dialog.querySelectorAll<HTMLElement>("[data-step]");

  let shots: HTMLAnchorElement[] = [];
  let index = 0;
  let closing = false;
  let touchStart: { x: number; y: number } | null = null;

  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const thumbnailOf = (shot: HTMLAnchorElement) => shot.querySelector("img")!;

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
    setZoom(false);
    const width = Number(shot.dataset.width);
    const height = Number(shot.dataset.height);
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
    count.textContent = `${index + 1} of ${shots.length}`;
    [...thumbs.children].forEach((thumb, i) => {
      if (i === index) {
        thumb.setAttribute("aria-current", "true");
        thumb.scrollIntoView({ block: "nearest", inline: "center" });
      } else {
        thumb.removeAttribute("aria-current");
      }
    });
    if (shots.length > 1) {
      new Image().src = shots[(index + 1) % shots.length].href;
    }
  }

  function step(by: number) {
    if (closing || shots.length < 2) return;
    show(index + by);
    if (!reducedMotion()) {
      image.animate(
        [{ opacity: 0.3, transform: `translateX(${by * 32}px)` }, { opacity: 1, transform: "none" }],
        { duration: 320, easing: EASE },
      );
    }
  }

  function flight() {
    const from = thumbnailOf(shots[index]).getBoundingClientRect();
    const to = image.getBoundingClientRect();
    const visible = from.width > 0 && from.bottom > 0 && from.top < window.innerHeight
      && from.right > 0 && from.left < window.innerWidth;
    if (!visible || !to.width) return "scale(0.96)";
    return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`;
  }

  function open(trigger: HTMLAnchorElement) {
    shots = [...document.querySelectorAll<HTMLAnchorElement>("a[data-lightbox]")]
      .filter(shot => shot.dataset.lightbox === trigger.dataset.lightbox);
    thumbs.replaceChildren(...shots.map((shot, i) => {
      const button = document.createElement("button");
      const picture = document.createElement("img");
      const source = thumbnailOf(shot);
      button.type = "button";
      button.setAttribute("aria-label", `Show screenshot ${i + 1}: ${shot.dataset.caption}`);
      picture.srcset = source.srcset;
      picture.sizes = "96px";
      picture.src = source.src;
      picture.alt = "";
      button.append(picture);
      button.addEventListener("click", () => show(i));
      return button;
    }));
    thumbs.hidden = shots.length < 2;
    arrows.forEach(arrow => (arrow.hidden = shots.length < 2));
    trigger.focus({ preventScroll: true });
    dialog!.showModal();
    document.documentElement.classList.add("lightbox-open");
    show(shots.indexOf(trigger));
    if (!reducedMotion()) {
      image.animate([{ transform: flight() }, { transform: "none" }], { duration: 450, easing: EASE });
    }
  }

  async function close() {
    if (closing || !dialog!.open) return;
    closing = true;
    setZoom(false);
    if (!reducedMotion()) {
      const options = { duration: 260, easing: EASE, fill: "forwards" } as const;
      const animations = [
        image.animate([{ transform: "none" }, { transform: flight() }], options),
        dialog!.animate([{ opacity: 1 }, { opacity: 0 }], options),
      ];
      await Promise.allSettled(animations.map(animation => animation.finished));
      dialog!.close();
      animations.forEach(animation => animation.cancel());
    } else {
      dialog!.close();
    }
    closing = false;
  }

  document.querySelectorAll<HTMLAnchorElement>("a[data-lightbox]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      open(document.querySelector<HTMLAnchorElement>(`a[data-lightbox="${trigger.dataset.lightbox}"]`)!);
    });
  });

  arrows.forEach(arrow => arrow.addEventListener("click", () => step(Number(arrow.dataset.step))));
  find("[data-close]").addEventListener("click", close);
  zoom.addEventListener("click", () => setZoom(!view.classList.contains("zoomed")));
  image.addEventListener("click", () => setZoom(!view.classList.contains("zoomed")));
  view.addEventListener("click", (event) => {
    if (event.target === view) close();
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener("close", () => document.documentElement.classList.remove("lightbox-open"));
  dialog.addEventListener("keydown", (event) => {
    if (view.classList.contains("zoomed")) return;
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  });
  view.addEventListener("touchstart", (event) => {
    const touch = event.touches[0];
    touchStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }, { passive: true });
  view.addEventListener("touchend", (event) => {
    if (!touchStart || view.classList.contains("zoomed")) return;
    const x = event.changedTouches[0].clientX - touchStart.x;
    const y = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(x) > SWIPE_DISTANCE && Math.abs(x) > Math.abs(y)) step(x < 0 ? 1 : -1);
  });
}
