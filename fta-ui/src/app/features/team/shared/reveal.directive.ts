import { AfterViewInit, Directive, ElementRef, OnDestroy } from "@angular/core";

@Directive({ selector: "[appReveal]", standalone: true })
export class RevealDirective implements AfterViewInit, OnDestroy {
  private observer?: IntersectionObserver;
  constructor(private readonly element: ElementRef<HTMLElement>) {}
  ngAfterViewInit(): void {
    const target = this.element.nativeElement;
    target.classList.add("reveal");
    if (typeof IntersectionObserver === "undefined") {
      target.classList.add("is-visible");
      return;
    }
    this.observer = new IntersectionObserver(
      ([entry]) => {
        target.classList.toggle("is-visible", entry.isIntersecting);
      },
      { threshold: 0.12, rootMargin: "0px 0px -5% 0px" },
    );
    this.observer.observe(target);
  }
  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
