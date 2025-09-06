import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Member, CreateMemberDto, UpdateMemberDto } from '../models/team-dashboard.models';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class MemberService {
  private apiUrl = `${environment.apiUrl}/Member`;

  constructor(private http: HttpClient) {}

  getAllMembers(): Observable<Member[]> {
    return this.http.get<Member[]>(`${this.apiUrl}/Details`);
  }

  createMember(member: CreateMemberDto | FormData): Observable<Member> {
    return this.http.post<Member>(`${this.apiUrl}`, member);
  }

  // TODO: Implement - Get member by ID (basic info only, no position)
  getMemberById(id: number): Observable<Member> {
    // return this.http.get<MemberBasic>(`${this.apiUrl}/${id}`);
    throw new Error('Not implemented yet');
  }

  updateMember(id: number, member: UpdateMemberDto): Observable<Member> {
    return this.http.put<Member>(`${this.apiUrl}/${id}`, member);
  }

  deleteMember(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Member Details Operations (with position details)

  getAllMembersWithDetails(): Observable<Member[]> {
    return this.http.get<Member[]>(`${this.apiUrl}/Details`);
  }

  // TODO: Implement - Get member by ID with details (includes position object)
  getMemberDetailsById(id: number): Observable<Member> {
    // return this.http.get<Member>(`${this.apiUrl}/Details/${id}`);
    throw new Error('Not implemented yet');
  }

  // Helper methods for UI logic

  getUnassignedMembers() {
    return this.getAllMembersWithDetails().subscribe({
      next: (data) => {
        data.filter((member) => member.teamId === null);
      },
    });
  }

  // TODO: Implement - Get members by team ID
  getMembersByTeamId(teamId: number): Observable<Member[]> {
    // Filter members by teamId
    // You can implement this by filtering getAllMembersWithDetails()
    throw new Error('Not implemented yet');
  }
}
