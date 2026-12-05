import { Component, Input } from '@angular/core';

export interface NotificationItem { id: string; title: string; message: string; createdAt?: string; read?: boolean; }

@Component({
  selector: 'app-notifications',
  standalone: true,
  template: `
    <section class="notifications" aria-label="Notifications">
      <h2>Notifications <span>{{ unreadCount }}</span></h2>
      @for (item of items; track item.id) {
        <article [class.unread]="!item.read">
          <strong>{{ item.title }}</strong><p>{{ item.message }}</p>
          @if (item.createdAt) { <time>{{ item.createdAt }}</time> }
        </article>
      } @empty { <p class="empty">You're all caught up.</p> }
    </section>
  `,
  styles: [`
    .notifications { display: grid; gap: .75rem; } h2 { display: flex; gap: .6rem; align-items: center; margin: 0; font-size: 1rem; }
    h2 span { padding: .15rem .45rem; border-radius: 999px; background: #f3f4f6; color: #374151; font-size: .75rem; }
    article { padding: .85rem; border: 1px solid #e5e7eb; border-radius: .7rem; } article.unread { border-left: 3px solid #16a34a; }
    p { margin: .3rem 0; color: #4b5563; font-size: .875rem; } time,.empty { color: #9ca3af; font-size: .75rem; }
  `]
})
export class NotificationsComponent {
  @Input() items: NotificationItem[] = [];
  get unreadCount(): number { return this.items.filter(item => !item.read).length; }
}
