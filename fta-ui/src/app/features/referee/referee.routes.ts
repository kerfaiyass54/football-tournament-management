import { Routes } from '@angular/router';
import { RefereeShellComponent } from './layout/referee-shell.component';
import { RefereeWorkspacePageComponent } from './shared/referee-workspace-page.component';

export const REFEREE_ROUTES: Routes = [{
  path: '',
  component: RefereeShellComponent,
  children: [
    { path: '', pathMatch: 'full', redirectTo: 'details' },
    {
      path: 'details',
      component: RefereeWorkspacePageComponent,
      data: {
        eyebrow: 'OFFICIAL PROFILE',
        title: 'Referee details',
        description: 'Your credentials, officiating profile and professional information in one place.',
        metrics: [
          { label: 'Matches officiated', value: '148', note: 'Career total', icon: 'bi-flag' },
          { label: 'Average rating', value: '4.9', note: 'Supervisor feedback', icon: 'bi-star' },
          { label: 'Years active', value: '8', note: 'Since 2018', icon: 'bi-calendar2-check' },
          { label: 'Upcoming duties', value: '03', note: 'Next 14 days', icon: 'bi-calendar-event' }
        ],
        profile: {
          name: 'Daniel Weber',
          grade: 'Senior match official',
          summary: 'Licensed referee focused on consistent decisions, match integrity and clear communication.',
          location: 'Stuttgart, Germany',
          experience: '8 seasons of experience',
          status: 'License active',
          fields: [
            { label: 'Official ID', value: 'REF-0248' },
            { label: 'Email', value: 'daniel.weber@officials.example' },
            { label: 'Phone', value: '+49 711 555 0248' },
            { label: 'License level', value: 'National · Level 1' },
            { label: 'Preferred language', value: 'German / English' },
            { label: 'Availability', value: 'Weekends · Evenings' }
          ]
        }
      }
    },
    {
      path: 'upcoming-matches',
      component: RefereeWorkspacePageComponent,
      data: {
        eyebrow: 'ASSIGNMENT CENTRE',
        title: 'Upcoming matches',
        description: 'Review your confirmed fixtures, venues, kick-off times and matchday responsibilities.',
        tableEyebrow: 'YOUR FIXTURES',
        tableTitle: 'Confirmed assignments',
        metrics: [
          { label: 'Next 7 days', value: '02', note: 'Confirmed fixtures', icon: 'bi-calendar-week' },
          { label: 'Next 30 days', value: '06', note: 'Scheduled assignments', icon: 'bi-calendar3' },
          { label: 'Venues', value: '04', note: 'Across the region', icon: 'bi-geo-alt' },
          { label: 'Pending reports', value: '01', note: 'Requires submission', icon: 'bi-file-earmark-text' }
        ],
        columns: ['Match', 'Competition', 'Date & time', 'Venue', 'Status'],
        rows: [
          { cells: ['Stuttgart United vs Riverside FC', 'Continental Premier League', '12 Dec · 18:30', 'Central Arena', 'Confirmed'], status: 'Confirmed', detail: 'Fourth official briefing at 17:45' },
          { cells: ['Northside Athletic vs Old Town FC', 'Continental Premier League', '13 Dec · 15:00', 'North Park', 'Confirmed'], status: 'Confirmed', detail: 'Pre-match inspection at 14:15' },
          { cells: ['Westfield vs East Borough', 'North District Cup', '19 Dec · 19:00', 'Westfield Park', 'Awaiting confirmation'], status: 'Awaiting confirmation', detail: 'Assignment pending organizer approval' }
        ]
      }
    },
    {
      path: 'tournaments',
      component: RefereeWorkspacePageComponent,
      data: {
        eyebrow: 'COMPETITION DIRECTORY',
        title: 'Tournaments',
        description: 'Explore competitions, officiating requirements and your participation across the season.',
        tableEyebrow: 'COMPETITION OVERVIEW',
        tableTitle: 'My tournaments',
        metrics: [
          { label: 'Participating', value: '04', note: 'Current season', icon: 'bi-trophy' },
          { label: 'Matches assigned', value: '32', note: 'Across competitions', icon: 'bi-clipboard-check' },
          { label: 'Competition formats', value: '03', note: 'League and cup', icon: 'bi-diagram-3' },
          { label: 'Active status', value: '100%', note: 'All credentials valid', icon: 'bi-shield-check' }
        ],
        columns: ['Tournament', 'Format', 'Season', 'Assigned matches', 'Status'],
        rows: [
          { cells: ['Continental Premier League', 'League', '2026 / 2027', '18', 'Active'], status: 'Active', detail: 'Primary competition assignment' },
          { cells: ['North District Cup', 'Knockout cup', '2026 / 2027', '08', 'Active'], status: 'Active', detail: 'Cup fixtures and knockout rounds' },
          { cells: ['Regional Youth Championship', 'Youth league', '2026 / 2027', '06', 'Registration open'], status: 'Registration open', detail: 'Youth competition officials pool' }
        ]
      }
    },
    {
      path: 'matches',
      component: RefereeWorkspacePageComponent,
      data: {
        eyebrow: 'MATCH RECORDS',
        title: 'Match history',
        description: 'Review completed fixtures, recorded outcomes and submitted officiating reports.',
        tableEyebrow: 'OFFICIATING LOG',
        tableTitle: 'Recent matches',
        metrics: [
          { label: 'Completed', value: '148', note: 'Career matches', icon: 'bi-check2-circle' },
          { label: 'Reports filed', value: '146', note: '98.6% completion', icon: 'bi-file-earmark-check' },
          { label: 'Cards recorded', value: '214', note: 'Yellow and red', icon: 'bi-card-list' },
          { label: 'Average rating', value: '4.9', note: 'Supervisor score', icon: 'bi-star' }
        ],
        columns: ['Match', 'Competition', 'Date', 'Result', 'Report status'],
        rows: [
          { cells: ['Stuttgart United vs Riverside FC', 'Continental Premier League', '06 Dec 2026', '2 – 1', 'Submitted'], status: 'Submitted', detail: 'Match report submitted and reviewed' },
          { cells: ['East Borough vs Northside Athletic', 'Continental Premier League', '29 Nov 2026', '0 – 0', 'Submitted'], status: 'Submitted', detail: 'No incidents requiring follow-up' },
          { cells: ['Old Town FC vs Westfield', 'North District Cup', '22 Nov 2026', '1 – 3', 'Draft'], status: 'Draft', detail: 'Report saved as draft' }
        ]
      }
    },
    { path: '**', redirectTo: 'details' }
  ]
}];
