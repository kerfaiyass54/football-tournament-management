import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { OrganizerDialogComponent } from "../../shared/organizer-dialog.component";
import { OrganizerReferee } from "../../models/organizer.models";
@Component({
  selector: "app-organizer-referees",
  standalone: true,
  imports: [FormsModule, OrganizerDialogComponent],
  templateUrl: "./organizer-referees.component.html",
  styleUrl: "./organizer-referees.component.css",
})
export class OrganizerRefereesComponent {
  readonly Math = Math;
  items: OrganizerReferee[] = [
    {
      id: "REF-014",
      name: "Daniel Weber",
      email: "daniel.weber@officials.org",
      phone: "+49 171 440 1180",
      license: "DFB-INT-2048",
      level: "International",
      matches: 42,
      status: "Active",
    },
    {
      id: "REF-018",
      name: "Sofia Laurent",
      email: "s.laurent@officials.org",
      phone: "+49 172 550 2260",
      license: "DFB-NAT-1182",
      level: "National",
      matches: 31,
      status: "Active",
    },
    {
      id: "REF-021",
      name: "Marco Fischer",
      email: "m.fischer@officials.org",
      phone: "+49 173 660 3370",
      license: "DFB-REG-0874",
      level: "Regional",
      matches: 18,
      status: "Pending",
    },
    {
      id: "REF-026",
      name: "Elena Rossi",
      email: "e.rossi@officials.org",
      phone: "+49 174 770 4480",
      license: "DFB-NAT-1301",
      level: "National",
      matches: 27,
      status: "Active",
    },
    {
      id: "REF-031",
      name: "Noah Schmidt",
      email: "n.schmidt@officials.org",
      phone: "+49 175 880 5590",
      license: "DFB-REG-0921",
      level: "Regional",
      matches: 9,
      status: "Suspended",
    },
    {
      id: "REF-033",
      name: "Amira Haddad",
      email: "a.haddad@officials.org",
      phone: "+49 176 990 6610",
      license: "DFB-INT-2210",
      level: "International",
      matches: 36,
      status: "Active",
    },
  ];
  search = "";
  statusFilter = "All";
  levelFilter = "All levels";
  page = 1;
  pageSize = 5;
  dialogOpen = false;
  editing = false;
  draft = this.empty();
  get filtered() {
    return this.items.filter(
      (r) =>
        (r.name.toLowerCase().includes(this.search.toLowerCase()) ||
          r.license.toLowerCase().includes(this.search.toLowerCase())) &&
        (this.statusFilter === "All" || r.status === this.statusFilter) &&
        (this.levelFilter === "All levels" || r.level === this.levelFilter),
    );
  }
  get pageItems() {
    return this.filtered.slice(
      (this.page - 1) * this.pageSize,
      this.page * this.pageSize,
    );
  }
  get totalPages() {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }
  get totalMatches() {
    return this.items.reduce((n, r) => n + r.matches, 0);
  }
  count(status: string) {
    return this.items.filter((r) => r.status === status).length;
  }
  initials(n: string) {
    return n
      .split(" ")
      .map((x) => x[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }
  empty(): OrganizerReferee {
    return {
      id: "",
      name: "",
      email: "",
      phone: "",
      license: "",
      level: "Regional",
      matches: 0,
      status: "Active",
    };
  }
  create() {
    this.editing = false;
    this.draft = this.empty();
    this.dialogOpen = true;
  }
  edit(r: OrganizerReferee) {
    this.editing = true;
    this.draft = { ...r };
    this.dialogOpen = true;
  }
  save() {
    if (!this.draft.name.trim() || !this.draft.license.trim()) return;
    if (this.editing)
      this.items = this.items.map((r) =>
        r.id === this.draft.id ? { ...this.draft } : r,
      );
    else
      this.items = [
        { ...this.draft, id: "REF-" + String(Date.now()).slice(-4) },
        ...this.items,
      ];
    this.dialogOpen = false;
    this.page = 1;
  }
  remove(id: string) {
    this.items = this.items.filter((r) => r.id !== id);
    this.page = Math.min(this.page, this.totalPages);
  }
  reset() {
    this.search = "";
    this.statusFilter = "All";
    this.levelFilter = "All levels";
    this.page = 1;
  }
}
