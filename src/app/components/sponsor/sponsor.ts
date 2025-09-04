import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { environment } from '../../../environments/environment';

interface sponsor {
  id: number;
  logoImage: string;
  pageURL: string;
}
interface sponsorPackage {
  id: number;
  name: string;
  sponsors: sponsor[];
}

@Component({
  selector: 'app-sponsor',
  imports: [],
  templateUrl: './sponsor.html',
  styleUrl: './sponsor.css',
})
export class Sponsor {
  sponsorsData = signal<sponsorPackage[] | null>(null);
  http = inject(HttpClient);

  ngOnInit(): void {
    this.http.get<sponsorPackage[]>(`${environment.apiUrl}/SponsorshipCategory/Details`).subscribe({
      next: (data) => {
        this.sponsorsData.set(data);
        console.log(data);
      },
    });
  }
}
