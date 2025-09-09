import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  login(credentials: { email: string; password: string }) {
    return this.http.post<any>(`${environment.apiUrl}/Auth`, credentials);
  }

  private hasToken(): boolean {
    return !!localStorage.getItem('token');
  }

  isAuth(): boolean {
    return this.hasToken();
  }
}
