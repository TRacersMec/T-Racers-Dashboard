import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Team, CreateTeamDto } from '../models/team-dashboard.models';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TeamService {
  private apiUrl = `${environment.apiUrl}/Teams`;

  constructor(private http: HttpClient) {}

  createTeam(team: CreateTeamDto): Observable<Team> {
    return this.http.post<Team>(`${this.apiUrl}`, team);
  }

  getAllTeams(): Observable<Team[]> {
    return this.http.get<Team[]>(`${this.apiUrl}`);
  }

  getTeamById(id: number): Observable<Team> {
    return this.http.get<Team>(`${this.apiUrl}/${id}`);
  }

  updateTeam(id: number, team: CreateTeamDto): Observable<Team> {
    return this.http.put<Team>(`${this.apiUrl}/${id}`, team);
  }

  deleteTeam(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Team Details Operations (with member lists)

  getTeamDetails(id: number): Observable<Team> {
    return this.http.get<Team>(`${this.apiUrl}/Details/${id}`);
  }

  getAllTeamDetails(): Observable<Team[]> {
    return this.http.get<Team[]>(`${this.apiUrl}/Details`);
  }
}
