import { AfterViewInit, Directive, ElementRef, OnDestroy } from "@angular/core";
@Directive({ selector: "[appManagerReveal]", standalone: true })
export class ManagerRevealDirective implements AfterViewInit, OnDestroy {
  private observer?: IntersectionObserver;
  private mutation?: MutationObserver;
  constructor(private host: ElementRef<HTMLElement>) {}
  ngAfterViewInit() {
    if (typeof IntersectionObserver === "undefined") return;
    this.observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) =>
          e.target.classList.toggle("is-visible", e.isIntersecting),
        ),
      { threshold: 0.12, rootMargin: "0px 0px -5% 0px" },
    );
    this.scan();
    if (typeof MutationObserver !== "undefined") {
      this.mutation = new MutationObserver(() => this.scan());
      this.mutation.observe(this.host.nativeElement, {
        childList: true,
        subtree: true,
      });
    }
  }
  private scan() {
    this.host.nativeElement
      .querySelectorAll<HTMLElement>(
        ".manager-heading,.manager-stat,.manager-card",
      )
      .forEach((e) => {
        if (e.classList.contains("manager-reveal")) return;
        e.classList.add("manager-reveal");
        this.observer?.observe(e);
      });
  }
  ngOnDestroy() {
    this.observer?.disconnect();
    this.mutation?.disconnect();
  }
}
