import { HttpClient } from '@angular/common/http';
import { Component, inject, model, OnInit, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { FormsModule } from '@angular/forms';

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
  imports: [FormsModule],
  templateUrl: './organization.html',
  styleUrl: './organization.css',
})
export class Organization implements OnInit {
  private http = inject(HttpClient);
  private selectedUserFiles = new Map<string, File>();
  organizationData = signal<organizationContent | null>(null);
  organizationCopyData = model<organizationContent | null>(null);

  ngOnInit(): void {
    const baseUrl = 'https://tracers.runasp.net/';
    this.http.get<organizationContent>(`${environment.apiUrl}/Organization`).subscribe({
      next: (data) => {
        data.homeImage = baseUrl + data.homeImage;
        data.aboutUsImage = baseUrl + data.aboutUsImage;
        data.formulaStudentsImage = baseUrl + data.formulaStudentsImage;

        this.organizationData.set(data);
        this.organizationCopyData.set({ ...data });
        console.log(this.organizationCopyData());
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

  onCancelUpdates() {
    this.organizationCopyData.set({ ...this.organizationData()! });
  }
}
