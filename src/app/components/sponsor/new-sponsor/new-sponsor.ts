import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, input, OnInit, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';
import { sponsor_interface } from '../sponsor';

export interface SponsorshipCategory {
  id: number;
  name: string;
  sponsors: [];
}

@Component({
  selector: 'app-new-sponsor',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './new-sponsor.html',
  styleUrl: './new-sponsor.css',
})
export class NewSponsorComponent implements OnInit {
  private http = inject(HttpClient);
  SponsorshipCategories = signal<SponsorshipCategory[] | null>(null);

  mode = input.required<'add' | 'edit'>();
  sponsorData = input<sponsor_interface | null>(null);
  fileUploaded: File | null = null;

  save = output<void>();
  cancel = output<void>();
  done = output<void>();
  error = output<string>();

  isLoading = signal(false);
  currentLogo = signal<string | null>(null);
  formData = signal({
    pageURL: '',
    sponsorshipCategoryId: 0,
  });

  ngOnInit(): void {
    this.http.get<SponsorshipCategory[]>(`${environment.apiUrl}/SponsorshipCategory`).subscribe({
      next: (data) => {
        this.SponsorshipCategories.set(data);
      },
    });

    if (this.mode() == 'edit' && this.sponsorData()) {
      this.formData().pageURL = this.sponsorData()!.pageURL;
      this.formData().sponsorshipCategoryId = this.sponsorData()!.sponsorshipCategoryId;
      this.currentLogo.set('https://tracers.runasp.net/' + this.sponsorData()!.logoImage);
    }
  }

  onCancel() {
    this.cancel.emit();
  }

  onSave() {
    this.isLoading.set(true);

    const updatedFormData = new FormData();
    updatedFormData.append('pageURL', this.formData().pageURL);
    updatedFormData.append(
      'sponsorshipCategoryId',
      this.formData().sponsorshipCategoryId.toString()
    );

    if (this.fileUploaded) {
      updatedFormData.append('logoImage', this.fileUploaded);
    } else if (this.sponsorData()) {
      updatedFormData.append('logoImage', this.sponsorData()!.logoImage);
    } else {
      this.error.emit('The Image is required');
      this.isLoading.set(false);
      return;
    }

    if (this.mode() == 'add') {
      this.http.post(`${environment.apiUrl}/Sponsor`, updatedFormData).subscribe({
        next: () => {
          this.isLoading.set(false);
          this.done.emit();
        },
        error: (error) => {
          this.isLoading.set(false);
          console.error('Error adding sponsor:', error);
          this.error.emit('Failed to add sponsor. Please try again.');
        },
      });
    } else {
      // For edit mode, we need to include the sponsor ID
      updatedFormData.append('id', this.sponsorData()!.id.toString());

      this.http
        .put(`${environment.apiUrl}/Sponsor/${this.sponsorData()!.id}`, updatedFormData)
        .subscribe({
          next: () => {
            this.isLoading.set(false);
            this.done.emit();
          },
          error: (error) => {
            this.isLoading.set(false);
            console.error('Error updating sponsor:', error);
            this.error.emit('Failed to update sponsor. Please try again.');
          },
        });
    }
  }

  onImageInput(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    const file = inputElement.files?.[0];

    if (file) {
      const previewUrl = URL.createObjectURL(file);
      this.fileUploaded = file;
      this.currentLogo.set(previewUrl);
    }
  }

  // Helper method to check if the form has changed
  hasChanges(): boolean {
    const original = this.sponsorData();
    const current = this.formData();

    if (!original || !current) return false;

    let fieldsChanged: boolean = false,
      filesUploaded: boolean = false;
    if (
      this.sponsorData()?.pageURL != this.formData().pageURL ||
      this.sponsorData()?.sponsorshipCategoryId != this.formData().sponsorshipCategoryId
    ) {
      return true;
    }

    if (this.fileUploaded) return true;

    return false;
  }
}
