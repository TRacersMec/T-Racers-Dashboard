import { Component, inject, signal, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule, DatePipe } from '@angular/common';
import { environment } from '../../../environments/environment';
import { NotificationComponent } from '../shared/notification';
import { NewAccomplishmentComponent } from './new-accomplishment/new-accomplishment';

export interface Accomplishment {
  id: number;
  name: string;
  description: string;
  location: string;
  image: string;
  date: string;
  rank: number | string;
  bestRankCategory: string;
}

@Component({
  selector: 'app-accomplishments',
  imports: [CommonModule, DatePipe, NotificationComponent, NewAccomplishmentComponent],
  templateUrl: './accomplishments.html',
  styleUrl: './accomplishments.css',
})
export class Accomplishments {
  showModal = signal(false);
  isLoading = signal(false);
  modalMode = signal<'add' | 'edit'>('add');
  selectedAccomplishment = signal<Accomplishment | null>(null);

  accomplishmentsData = signal<Accomplishment[]>([]);
  http = inject(HttpClient);
  @ViewChild(NotificationComponent) notifications!: NotificationComponent;

  ngOnInit(): void {
    this.isLoading.set(true);
    this.getAccomplishments();
  }

  getAccomplishments() {
    this.http.get<Accomplishment[]>(`${environment.apiUrl}/Accomplishment`).subscribe({
      next: (data) => {
        this.accomplishmentsData.set(data);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading accomplishments:', error);
        this.isLoading.set(false);
        this.notifications.trigger('Failed to load accomplishments', 'error');
      },
    });
  }

  deleteAccomplishment(id: number) {
    this.http.delete(`${environment.apiUrl}/Accomplishment/${id}`).subscribe({
      next: () => {
        this.isLoading.set(true);
        this.notifications.trigger('Accomplishment deleted successfully!', 'success');
        this.getAccomplishments(); // Refresh data
      },
      error: (error) => {
        console.error('Error deleting accomplishment:', error);
        this.notifications.trigger('Failed to delete accomplishment', 'error');
      },
    });
  }

  openAddModal() {
    this.modalMode.set('add');
    this.selectedAccomplishment.set(null);
    this.showModal.set(true);
  }

  openEditModal(accomplishment: Accomplishment) {
    this.modalMode.set('edit');
    this.selectedAccomplishment.set(accomplishment);
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
  }

  onOperationDone() {
    this.closeModal();
    this.notifications.trigger('Operation completed successfully!', 'success');
    this.isLoading.set(true);
    this.getAccomplishments();
  }

  onOperationError(errorMessage: string) {
    this.notifications.trigger(errorMessage, 'error');
  }
}
