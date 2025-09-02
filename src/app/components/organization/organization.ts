import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { environment } from '../../../environments/environment';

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
  imports: [],
  templateUrl: './organization.html',
  styleUrl: './organization.css',
})
export class Organization implements OnInit {
  private http = inject(HttpClient);
  organizationData = signal<organizationContent | null>(null);

  ngOnInit(): void {
    this.http.get<organizationContent>(`${environment.apiUrl}/Organization`).subscribe({
      next: (data) => {
        this.organizationData.set(data);
        console.log(data);
      },
    });
  }
}
