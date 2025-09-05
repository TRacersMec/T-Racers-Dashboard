import { HttpClient } from '@angular/common/http';
import { Component, inject, signal, ViewChild, viewChild } from '@angular/core';
import { environment } from '../../../environments/environment';
import { NotificationComponent } from '../shared/notification';
import { NewSponsorComponent } from './new-sponsor/new-sponsor';

export interface sponsor_interface {
  id: number;
  logoImage: string;
  pageURL: string;
  sponsorshipCategoryId: number;
}
interface sponsorPackage {
  id: number;
  name: string;
  sponsors: sponsor_interface[];
}
@Component({
  selector: 'app-sponsor',
  imports: [NotificationComponent, NewSponsorComponent],
  templateUrl: './sponsor.html',
  styleUrl: './sponsor.css',
})
export class Sponsor {
  showModal = signal(false);
  isLoading = signal(false);
  modalMode = signal<'add' | 'edit'>('add');
  selectedSponsor = signal<sponsor_interface | null>(null);

  sponsorsData = signal<sponsorPackage[] | null>(null);
  http = inject(HttpClient);
  @ViewChild(NotificationComponent) notifications!: NotificationComponent;

  ngOnInit(): void {
    this.isLoading.set(true); // Start with loading state
    this.getSponsors();
  }

  DeleteSponsor(id: number) {
    this.http.delete(`${environment.apiUrl}/Sponsor/${id}`).subscribe({
      next: () => {
        this.isLoading.set(true);
        this.notifications.trigger('Sponsor Deleted Successfully!', 'success');
        this.getSponsors();
      },

      error: (err) => {
        this.notifications.trigger('Failed to delete the sponsor, please try again later', 'error');
      },
    });
  }

  openAddModal() {
    this.modalMode.set('add');
    this.selectedSponsor.set(null);
    this.showModal.set(true);
  }

  openEditModal(sponsor: sponsor_interface) {
    this.showModal.set(true);
    this.selectedSponsor.set(sponsor);
    this.modalMode.set('edit');
  }

  closeModal() {
    this.showModal.set(false);
  }

  onOperationDone() {
    this.closeModal();
    this.notifications.trigger('The operation has been completed successfully!', 'success');
    this.isLoading.set(true);
    this.getSponsors();
  }

  onOperationError(errorMessage: string) {
    this.notifications.trigger(errorMessage, 'error');
  }

  getSponsors() {
    this.http.get<sponsorPackage[]>(`${environment.apiUrl}/SponsorshipCategory/Details`).subscribe({
      next: (data) => {
        this.sponsorsData.set(data);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading sponsors:', error);
        this.isLoading.set(false);
        this.notifications.trigger('Failed to load sponsors', 'error');
      },
    });
  }
}
