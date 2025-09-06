import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Position, CreatePositionDto, UpdatePositionDto } from '../models/team-dashboard.models';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PositionService {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  createPosition(position: CreatePositionDto): Observable<Position> {
    return this.http.post<Position>(`${this.apiUrl}/Position`, position);
  }

  getAllPositions(): Observable<Position[]> {
    return this.http.get<Position[]>(`${this.apiUrl}/Position`);
  }

  getPositionById(id: number): Observable<Position> {
    return this.http.get<Position>(`${this.apiUrl}/Position/${id}`);
  }

  updatePosition(id: number, position: UpdatePositionDto): Observable<Position> {
    return this.http.put<Position>(`${this.apiUrl}/Position/${id}`, position);
  }

  deletePosition(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/Position/${id}`);
  }

  getPositionDetails(id: number): Observable<Position> {
    return this.http.get<Position>(`${this.apiUrl}/Position/Details/${id}`);
  }

  getAllPositionDetails(): Observable<Position[]> {
    return this.http.get<Position[]>(`${this.apiUrl}/Position/Details`);
  }
}
