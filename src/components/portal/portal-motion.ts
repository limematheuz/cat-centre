import { gsap } from "gsap";

const preferMotion = window.matchMedia("(prefers-reduced-motion: no-preference)");
const screens =
  ".cat-dashboard, .cat-login, [data-slot=dialog-content], .cat-steps + div, .cat-player > .overflow-y-auto";

function enter(screen: Element) {
  if (!preferMotion.matches) return;
  const items = screen.matches(".cat-dashboard")
    ? screen.querySelectorAll(":scope > div > :is(section,article,div,form,button,details)")
    : screen.children;
  const visible = Array.from(items)
    .filter((el) => el.getClientRects().length)
    .slice(0, 8);
  if (visible.length)
    gsap.from(visible, {
      y: 14,
      opacity: 0,
      duration: 0.38,
      ease: "power3.out",
      stagger: 0.035,
      clearProps: "transform,opacity",
    });
  const ring = screen.querySelector<SVGCircleElement>("[data-ring]");
  if (ring)
    gsap.from(ring, {
      strokeDashoffset: ring.getTotalLength(),
      duration: 0.8,
      ease: "power2.out",
      clearProps: "strokeDashoffset",
    });
}

document.querySelectorAll(screens).forEach(enter);
const observer = new MutationObserver((records) => {
  for (const record of records)
    for (const node of record.addedNodes) {
      if (!(node instanceof HTMLElement)) continue;
      if (node.matches(screens)) enter(node);
      else node.querySelectorAll(screens).forEach(enter);
    }
});
observer.observe(document.body, { childList: true, subtree: true });

function animateIcon(event: Event) {
  if (!preferMotion.matches || !(event.target instanceof Element)) return;
  const button = event.target.closest("button,a,summary");
  if (
    !button ||
    !button.closest(
      ".cat-dashboard,[data-slot=sidebar],[data-slot=sidebar-inset] > .sticky,.cat-login,[data-slot=dialog-content]",
    )
  )
    return;
  if (
    event instanceof PointerEvent &&
    event.relatedTarget instanceof Node &&
    button.contains(event.relatedTarget)
  )
    return;
  const icon = button.querySelector("svg.lucide:not(.animate-spin)");
  if (!icon) return;
  gsap.fromTo(
    icon,
    { scale: 0.88, rotate: -9 },
    {
      scale: 1,
      rotate: 0,
      duration: 0.52,
      ease: "back.out(3)",
      transformOrigin: "50% 50%",
      overwrite: true,
      clearProps: "transform,transformOrigin",
    },
  );
}
document.addEventListener("pointerover", animateIcon);
document.addEventListener("focusin", animateIcon);
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    observer.disconnect();
    document.removeEventListener("pointerover", animateIcon);
    document.removeEventListener("focusin", animateIcon);
  });
