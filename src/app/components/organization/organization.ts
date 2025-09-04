import { HttpClient } from '@angular/common/http';
import { Component, inject, model, OnInit, signal, ViewChild } from '@angular/core';
import { environment } from '../../../environments/environment';
import { FormsModule } from '@angular/forms';
import { NotificationComponent } from '../shared/notification';

export interface organizationContent {
  id: number;
  aboutUs: string;
  aboutUsImage: string;
  vision: string;
  mission: string;
  targetCompetition: string;
  backedBy: string;
  foundedAt: string;
  homeImage: string;
  numberOfTeamsWorldWide: number;
  formulaStudentsLocation: string;
  formulaStudentsImage: string;
  membersCount: number;
}

@Component({
  selector: 'app-organization',
  imports: [FormsModule, NotificationComponent],
  templateUrl: './organization.html',
  styleUrl: './organization.css',
})
export class Organization implements OnInit {
  private http = inject(HttpClient);
  private selectedUserFiles = new Map<string, File>();
  organizationData = signal<organizationContent | null>(null);
  organizationCopyData = model<organizationContent | null>(null);

  // Loading state signals
  isInitialLoading = signal<boolean>(true);
  isSaving = signal<boolean>(false);

  // Success message state
  @ViewChild(NotificationComponent) notification!: NotificationComponent;

  ngOnInit(): void {
    this.isInitialLoading.set(true);
    const baseUrl = 'https://tracers.runasp.net/';

    this.http.get<organizationContent>(`${environment.apiUrl}/Organization`).subscribe({
      next: (data) => {
        data.homeImage = baseUrl + data.homeImage;
        data.aboutUsImage = baseUrl + data.aboutUsImage;
        data.formulaStudentsImage = baseUrl + data.formulaStudentsImage;

        this.organizationData.set(data);
        this.organizationCopyData.set({ ...data });
        this.isInitialLoading.set(false);
      },
      error: (error) => {
        console.error('Failed to load organization data:', error);
        this.isInitialLoading.set(false);

        // Show error message for loading failure
        setTimeout(() => {
          this.notification.trigger(
            'Failed to load organization data. Please refresh the page.',
            'error'
          );
        }, 100);
      },
    });
  }

  onImageInput(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    const file = inputElement.files?.[0];

    if (file) {
      const imageField = inputElement.id as keyof Pick<
        organizationContent,
        'homeImage' | 'aboutUsImage' | 'formulaStudentsImage'
      >;
      const previewUrl = URL.createObjectURL(file);

      this.selectedUserFiles.set(imageField, file);
      const copyData = this.organizationCopyData()!;
      copyData[imageField] = previewUrl;
    }
  }

  onDataSubmission() {
    this.isSaving.set(true);
    const formData = new FormData();
    const originalData = this.organizationData()!;
    const updatedData = this.organizationCopyData()!;

    // Only send changed fields (excluding images)
    (Object.keys(updatedData) as (keyof organizationContent)[]).forEach((key) => {
      if (!key.includes('Image')) {
        formData.append(key, updatedData[key] as any);
      }
    });

    // Always append uploaded files
    if (this.selectedUserFiles.size > 0) {
      for (const [key, file] of this.selectedUserFiles.entries()) {
        formData.append(key, file);
      }
    }

    this.http.put(`${environment.apiUrl}/Organization`, formData).subscribe({
      next: (response) => {
        console.log('Save successful:', response);
        // Update original data to reflect saved changes
        this.organizationData.set({ ...updatedData });
        this.selectedUserFiles.clear();
        this.isSaving.set(false);

        // Show success message
        this.notification.trigger('Organization data saved successfully!', 'success');
      },
      error: (error) => {
        console.error('Save failed:', error);
        this.isSaving.set(false);

        // Show error message
        this.notification.trigger('Failed to save organization data. Please try again.', 'error');
      },
    });
  }

  onCancelUpdates() {
    if (this.isSaving()) {
      window.location.reload();
    } else {
      this.cleanupBlobUrls();
      this.organizationCopyData.set({ ...this.organizationData()! });
      this.selectedUserFiles.clear();
    }
  }

  private cleanupBlobUrls() {
    // Revoke any blob URLs we created for image previews
    const copyData = this.organizationCopyData();
    if (copyData) {
      ['homeImage', 'aboutUsImage', 'formulaStudentsImage'].forEach((field) => {
        const url = copyData[field as keyof organizationContent] as string;
        if (url && url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    }
  }

  // Helper method to check if the form has changed
  hasChanges(): boolean {
    const original = this.organizationData();
    const current = this.organizationCopyData();

    if (!original || !current) return false;

    const textFieldsChanged = (Object.keys(current) as (keyof organizationContent)[])
      .filter((key) => !key.includes('Image'))
      .some((key) => original[key] !== current[key]);

    const filesUploaded = this.selectedUserFiles.size > 0;
    return textFieldsChanged || filesUploaded;
  }
}
