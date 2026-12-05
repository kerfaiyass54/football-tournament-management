import { Component, Input } from "@angular/core";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt?: string;
  read?: boolean;
}

@Component({
  selector: "app-notifications",
  standalone: true,
  template: `
    <section class="notifications" aria-label="Notifications">
      <h2>
        Notifications <span>{{ unreadCount }}</span>
      </h2>
      @for (item of items; track item.id) {
        <article [class.unread]="!item.read">
          <strong>{{ item.title }}</strong>
          <p>{{ item.message }}</p>
          @if (item.createdAt) {
            <time>{{ item.createdAt }}</time>
          }
        </article>
      } @empty {
        <p class="empty">You're all caught up.</p>
      }
    </section>
  `,
  styleUrl: "./notifications.component.css",
})
export class NotificationsComponent {
  @Input() items: NotificationItem[] = [];
  get unreadCount(): number {
    return this.items.filter((item) => !item.read).length;
  }
}
