import { HttpClient } from '@angular/common/http';
import { Component, inject, signal, ViewChild, viewChild } from '@angular/core';
import { environment } from '../../../environments/environment';
import { NotificationComponent } from '../shared/notification';
import { ConfirmationDialogComponent } from '../shared/confirmation-dialog';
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
  imports: [NotificationComponent, NewSponsorComponent, ConfirmationDialogComponent],
  templateUrl: './sponsor.html',
  styleUrl: './sponsor.css',
})
export class Sponsor {
  showModal = signal(false);
  isLoading = signal(false);
  modalMode = signal<'add' | 'edit'>('add');
  selectedSponsor = signal<sponsor_interface | null>(null);

  // Confirmation dialog properties
  showConfirmDialog = signal(false);
  confirmDialogTitle = signal('');
  confirmDialogMessage = signal('');
  confirmDialogItemName = signal('');
  pendingDeleteAction: (() => void) | null = null;

  sponsorsData = signal<sponsorPackage[] | null>(null);
  http = inject(HttpClient);
  @ViewChild(NotificationComponent) notifications!: NotificationComponent;

  ngOnInit(): void {
    this.isLoading.set(true); // Start with loading state
    this.getSponsors();
  }

  // Confirmation dialog helper methods
  showDeleteConfirmation(
    title: string,
    message: string,
    itemName: string,
    deleteAction: () => void
  ): void {
    this.confirmDialogTitle.set(title);
    this.confirmDialogMessage.set(message);
    this.confirmDialogItemName.set(itemName);
    this.pendingDeleteAction = deleteAction;
    this.showConfirmDialog.set(true);
  }

  onConfirmDelete(): void {
    if (this.pendingDeleteAction) {
      this.pendingDeleteAction();
      this.pendingDeleteAction = null;
    }
    this.showConfirmDialog.set(false);
  }

  onCancelDelete(): void {
    this.pendingDeleteAction = null;
    this.showConfirmDialog.set(false);
  }

  DeleteSponsor(id: number, sponsorUrl?: string) {
    const sponsorName = sponsorUrl || 'this sponsor';

    this.showDeleteConfirmation(
      'Delete Sponsor',
      'Are you sure you want to delete',
      sponsorName,
      () => this.performDeleteSponsor(id)
    );
  }

  private performDeleteSponsor(id: number): void {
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
