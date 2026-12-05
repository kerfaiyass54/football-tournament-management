import { AfterViewInit, Directive, ElementRef, OnDestroy } from "@angular/core";
@Directive({ selector: "[appOrganizerReveal]", standalone: true })
export class OrganizerRevealDirective implements AfterViewInit, OnDestroy {
  private intersection?: IntersectionObserver;
  private mutation?: MutationObserver;
  private readonly observed = new WeakSet<Element>();
  constructor(private readonly host: ElementRef<HTMLElement>) {}
  ngAfterViewInit(): void {
    if (typeof IntersectionObserver === "undefined") {
      this.host.nativeElement
        .querySelectorAll<HTMLElement>(
          ".page-heading,.stats-grid,.hero-match,.panel-card,.entity-grid,.entity-card,.fixture-row,.schedule-list,.manager-heading,.manager-stats,.manager-stat,.manager-card,.supporter-heading,.supporter-stats,.supporter-card,.supporter-grid,.player-heading,.player-stats,.player-card",
        )
        .forEach((e) => e.classList.add("is-visible"));
      return;
    }
    this.intersection = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) =>
          entry.target.classList.toggle("is-visible", entry.isIntersecting),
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
  private scan(): void {
    const selector =
      ".page-heading,.stats-grid,.hero-match,.panel-card,.entity-grid,.entity-card,.fixture-row,.schedule-list,.manager-heading,.manager-stats,.manager-stat,.manager-card,.supporter-heading,.supporter-stats,.supporter-card,.supporter-grid,.player-heading,.player-stats,.player-card,.transfer-heading,.transfer-stats,.transfer-card,.lookup-hint";
    this.host.nativeElement
      .querySelectorAll<HTMLElement>(selector)
      .forEach((element) => {
        if (this.observed.has(element) || element.classList.contains("reveal"))
          return;
        this.observed.add(element);
        element.classList.add("reveal");
        this.intersection?.observe(element);
      });
  }
  ngOnDestroy(): void {
    this.intersection?.disconnect();
    this.mutation?.disconnect();
  }
}
