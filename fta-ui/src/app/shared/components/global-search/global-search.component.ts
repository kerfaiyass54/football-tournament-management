import { Component, HostListener } from "@angular/core";
import { KeyValuePipe } from "@angular/common";
import { RouterLink } from "@angular/router";
type SearchKind = "Player" | "Team" | "Manager" | "Tournament";
type SearchValue = string | number | boolean | readonly string[] | null;
interface SearchMetric {
  label: string;
  value: string;
  note: string;
}
interface SearchRecord {
  id: string;
  kind: SearchKind;
  name: string;
  subtitle: string;
  route: string;
  attributes: Record<string, SearchValue>;
  metrics: SearchMetric[];
}
@Component({
  selector: "app-global-search",
  standalone: true,
  imports: [RouterLink, KeyValuePipe],
  templateUrl: "./global-search.component.html",
  styleUrl: "./global-search.component.css",
})
export class GlobalSearchComponent {
  isOpen = false;
  query = "";
  activeKind: "All" | SearchKind = "All";
  selected: SearchRecord | null = null;
  readonly kinds: Array<"All" | SearchKind> = [
    "All",
    "Tournament",
    "Player",
    "Team",
    "Manager",
  ];
  readonly records: SearchRecord[] = [
    {
      id: "PLY-024",
      kind: "Player",
      name: "Alex Morgan",
      subtitle: "Forward · Stuttgart United",
      route: "/player/details",
      attributes: {
        id: "PLY-024",
        name: "Alex Morgan",
        nationality: "German",
        position: "Forward",
        ability: 86,
        yearOfBirth: 2002,
        age: 24,
        status: "AVAILABLE",
        marketValue: "€18,500,000",
        lineup: "STARTER",
        number: 9,
        teamId: "TEAM-001",
        transferIds: ["TR-101", "TR-084"],
        contractIds: ["CTR-024"],
        renewable: true,
        height: "184 cm",
        weight: "78 kg",
      },
      metrics: [
        {
          label: "Ability",
          value: "86 / 100",
          note: "Player ability attribute",
        },
        {
          label: "Market value",
          value: "€18.5M",
          note: "Current registered value",
        },
        { label: "Transfers", value: "2", note: "Linked transfer records" },
        { label: "Contracts", value: "1", note: "Linked contract records" },
      ],
    },
    {
      id: "TEAM-001",
      kind: "Team",
      name: "Stuttgart United",
      subtitle: "Stuttgart · Rank #3",
      route: "/team",
      attributes: {
        id: "TEAM-001",
        name: "Stuttgart United",
        city: "Stuttgart",
        ranking: 3,
        creationDate: "2012-06-18",
        color1: "#C8F169",
        color2: "#172522",
        status: "ACTIVE",
        establishYear: 2012,
        budget: "€24,500,000",
        stadiumId: "STD-001",
        playerIds: ["PLY-024", "PLY-011", "PLY-036"],
        contractIds: ["CTR-024", "CTR-011"],
        managerIds: ["MGR-001"],
        careerIds: ["CAR-001"],
        transferIds: ["TR-101", "TR-084"],
      },
      metrics: [
        { label: "Ranking", value: "#3", note: "Current league position" },
        {
          label: "Squad size",
          value: "3",
          note: "Sample linked player records",
        },
        { label: "Managers", value: "1", note: "Linked manager records" },
        { label: "Transfers", value: "2", note: "Linked transfer records" },
      ],
    },
    {
      id: "MGR-001",
      kind: "Manager",
      name: "Julian Meyer",
      subtitle: "German · Stuttgart United",
      route: "/manager/details",
      attributes: {
        id: "MGR-001",
        name: "Julian Meyer",
        yearOfBirth: 1982,
        nationality: "German",
        careerStatus: "ACTIVE",
        status: "ACTIVE",
        careerIds: ["CAR-001", "CAR-002"],
        teamIds: ["TEAM-001"],
      },
      metrics: [
        { label: "Teams", value: "1", note: "Linked team records" },
        {
          label: "Career records",
          value: "2",
          note: "Registered career history",
        },
        { label: "Age", value: "44", note: "Calculated from year of birth" },
        { label: "Status", value: "Active", note: "Current manager status" },
      ],
    },
    {
      id: "TRN-001",
      kind: "Tournament",
      name: "Continental Premier League",
      subtitle: "League · 2026 / 2027",
      route: "/organizer/tournaments",
      attributes: {
        id: "TRN-001",
        name: "Continental Premier League",
        type: "Senior professional",
        format: "LEAGUE",
        nbrTeams: 18,
        dateStart: "2026-08-15",
        dateEnd: "2027-05-22",
        regulations: "Double round-robin; three points for a win.",
        organizerId: 1001,
        teamIds: ["TEAM-001", "TEAM-002", "TEAM-003"],
        groupIds: [],
        status: "ONGOING",
      },
      metrics: [
        {
          label: "Registered teams",
          value: "18",
          note: "Configured tournament capacity",
        },
        {
          label: "Duration",
          value: "280 days",
          note: "Calculated from start and end dates",
        },
        { label: "Format", value: "League", note: "Tournament format" },
        { label: "Groups", value: "0", note: "Linked group records in sample" },
      ],
    },
  ];
  get results(): SearchRecord[] {
    const term = this.query.trim().toLowerCase();
    return this.records.filter(
      (r) =>
        (this.activeKind === "All" || r.kind === this.activeKind) &&
        (!term || JSON.stringify(r).toLowerCase().includes(term)),
    );
  }
  get displayAttributes(): Record<string, SearchValue> {
    if (!this.selected) return {};
    return Object.fromEntries(Object.entries(this.selected.attributes).filter(([key]) => !/(^id$|id$|ids$)/i.test(key)));
  }
  get selectedAttributeCount(): number { return Object.keys(this.displayAttributes).length; }
  open(): void {
    this.isOpen = true;
    this.selected = null;
  }
  close(): void {
    this.isOpen = false;
    this.selected = null;
    this.query = "";
    this.activeKind = "All";
  }
  select(record: SearchRecord): void {
    this.selected = record;
  }
  backToResults(): void {
    this.selected = null;
  }
  formatValue(value: SearchValue): string {
    if (value === null || value === undefined || value === "") return "—";
    if (Array.isArray(value)) return value.length ? value.join(", ") : "None";
    if (typeof value === "boolean") return value ? "Yes" : "No";
    return String(value);
  }
  @HostListener("document:keydown.escape") onEscape(): void {
    if (this.isOpen) this.close();
  }
  @HostListener("document:keydown.control.k", ["$event"]) onControlSearch(
    event: Event,
  ): void {
    event.preventDefault();
    this.open();
  }
  @HostListener("document:keydown.meta.k", ["$event"]) onMetaSearch(
    event: Event,
  ): void {
    event.preventDefault();
    this.open();
  }
}
