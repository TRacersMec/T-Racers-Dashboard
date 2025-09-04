import { Component, Input, OnInit, OnChanges, signal } from '@angular/core';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

@Component({
  selector: 'app-notification',
  template: `
    @if (isVisible()) {
    <div
      [class]="getNotificationClasses()"
      class="fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg flex items-center space-x-2 animate-slide-in"
    >
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        @switch (type) { @case ('success') {
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M5 13l4 4L19 7"
        ></path>
        } @case ('error') {
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M6 18L18 6M6 6l12 12"
        ></path>
        } @case ('warning') {
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"
        ></path>
        } @case ('info') {
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        ></path>
        } }
      </svg>
      <span class="font-medium">{{ message }}</span>
      @if (dismissible) {
      <button (click)="dismiss()" class="ml-2 text-white hover:text-gray-200">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M6 18L18 6M6 6l12 12"
          ></path>
        </svg>
      </button>
      }
    </div>
    }
  `,
  styles: [
    `
      @keyframes slide-in {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }

      .animate-slide-in {
        animation: slide-in 0.3s ease-out;
      }
    `,
  ],
  standalone: true,
})
export class NotificationComponent implements OnInit, OnChanges {
  @Input() message: string = '';
  @Input() type: NotificationType = 'success';
  @Input() duration: number = 3000; // Duration in milliseconds
  @Input() show: boolean = false;
  @Input() dismissible: boolean = false;

  isVisible = signal<boolean>(false);
  private timeoutId?: number;

  ngOnInit() {
    if (this.show) {
      this.showNotification();
    }
  }

  ngOnChanges() {
    if (this.show && !this.isVisible()) {
      this.showNotification();
    }
  }

  private showNotification() {
    this.isVisible.set(true);

    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }

    if (this.duration > 0) {
      this.timeoutId = window.setTimeout(() => {
        this.isVisible.set(false);
      }, this.duration);
    }
  }

  dismiss() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
    this.isVisible.set(false);
  }

  // Method to manually trigger the notification
  trigger(customMessage?: string, customType?: NotificationType) {
    if (customMessage) {
      this.message = customMessage;
    }
    if (customType) {
      this.type = customType;
    }
    this.showNotification();
  }

  getNotificationClasses(): string {
    const baseClasses = 'text-white';

    switch (this.type) {
      case 'success':
        return `${baseClasses} bg-green-500`;
      case 'error':
        return `${baseClasses} bg-red-500`;
      case 'warning':
        return `${baseClasses} bg-yellow-500`;
      case 'info':
        return `${baseClasses} bg-blue-500`;
      default:
        return `${baseClasses} bg-green-500`;
    }
  }
}
