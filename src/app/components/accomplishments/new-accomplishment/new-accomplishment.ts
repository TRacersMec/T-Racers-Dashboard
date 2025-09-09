import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, input, OnInit, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';
import { Accomplishment } from '../accomplishments';

@Component({
  selector: 'app-new-accomplishment',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './new-accomplishment.html',
  styleUrl: './new-accomplishment.css',
})
export class NewAccomplishmentComponent implements OnInit {
  private http = inject(HttpClient);

  mode = input.required<'add' | 'edit'>();
  accomplishmentData = input<Accomplishment | null>(null);
  fileUploaded: File | null = null;

  save = output<void>();
  cancel = output<void>();
  done = output<void>();
  error = output<string>();

  isLoading = signal(false);
  currentImage = signal<string | null>(null);
  formData = signal({
    name: '',
    description: '',
    location: '',
    date: '',
    rank: 1,
    bestRankCategory: '',
  });

  ngOnInit(): void {
    if (this.mode() == 'edit' && this.accomplishmentData()) {
      const data = this.accomplishmentData()!;

      this.formData.set({
        name: data.name,
        description: data.description,
        location: data.location,
        date: data.date,
        rank: this.extractRankNumber(data.rank),
        bestRankCategory: data.bestRankCategory,
      });
      this.currentImage.set('https://tracers.runasp.net/' + data.image);
    }
  }

  // Helper function to extract number from rank string (e.g., "1st" -> 1, "22nd" -> 22)
  private extractRankNumber(rank: any): number {
    if (typeof rank === 'number') {
      return rank;
    }
    if (typeof rank === 'string') {
      const number = parseInt(rank.replace(/[^\d]/g, ''), 10);
      return isNaN(number) ? 0 : number;
    }
    return 0;
  }

  onCancel() {
    this.cancel.emit();
  }

  onSave() {
    this.isLoading.set(true);

    const updatedFormData = new FormData();
    updatedFormData.append('name', this.formData().name);
    updatedFormData.append('description', this.formData().description);
    updatedFormData.append('location', this.formData().location);
    updatedFormData.append('date', this.formData().date);
    updatedFormData.append('rank', this.formData().rank.toString());
    updatedFormData.append('bestRankCategory', this.formData().bestRankCategory);

    if (this.fileUploaded) {
      updatedFormData.append('image', this.fileUploaded);
    } else {
      updatedFormData.append('image', this.accomplishmentData()?.image!);
    }

    if (this.mode() == 'add') {
      this.http.post(`${environment.apiUrl}/Accomplishment`, updatedFormData).subscribe({
        next: () => {
          this.isLoading.set(false);
          this.done.emit();
        },
        error: (error) => {
          this.isLoading.set(false);
          console.error('Error adding accomplishment:', error);
          this.error.emit('Failed to add accomplishment. Please try again.');
        },
      });
    } else {
      // For edit mode, include the accomplishment ID
      updatedFormData.append('id', this.accomplishmentData()!.id.toString());

      this.http
        .put(
          `${environment.apiUrl}/Accomplishment/${this.accomplishmentData()!.id}`,
          updatedFormData
        )
        .subscribe({
          next: () => {
            this.isLoading.set(false);
            this.done.emit();
          },
          error: (error) => {
            this.isLoading.set(false);
            console.error('Error updating accomplishment:', error);
            this.error.emit('Failed to update accomplishment. Please try again.');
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
      this.currentImage.set(previewUrl);
    }
  }

  // Helper method to check if the form has changed
  hasChanges(): boolean {
    const original = this.accomplishmentData();
    const current = this.formData();

    if (!original || !current) return false;

    if (
      original.name !== current.name ||
      original.description !== current.description ||
      original.location !== current.location ||
      original.date !== current.date ||
      this.extractRankNumber(original.rank) !== current.rank ||
      original.bestRankCategory !== current.bestRankCategory
    ) {
      return true;
    }

    if (this.fileUploaded) return true;

    return false;
  }
}
