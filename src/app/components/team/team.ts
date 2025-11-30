import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';

import { PositionService } from '../../services/position.service';
import { MemberService } from '../../services/member.service';
import { TeamService } from '../../services/team.service';
import { NotificationComponent } from '../shared/notification';
import { ConfirmationDialogComponent } from '../shared/confirmation-dialog';
import {
  Position,
  Member,
  Team as TeamModel,
  CreatePositionDto,
  CreateMemberDto,
  CreateTeamDto,
} from '../../models/team-dashboard.models';

@Component({
  selector: 'app-team',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NotificationComponent,
    ConfirmationDialogComponent,
  ],
  templateUrl: './team.html',
  styleUrl: './team.css',
})
export class Team implements OnInit {
  @ViewChild(NotificationComponent) notification!: NotificationComponent;

  // Confirmation dialog properties
  showConfirmDialog = false;
  confirmDialogTitle = '';
  confirmDialogMessage = '';
  confirmDialogItemName = '';
  pendingDeleteAction: (() => void) | null = null;

  // Data properties
  positions: Position[] = [];
  teams: TeamModel[] = [];
  members: Member[] = [];
  unassignedMembers: Member[] = [];

  // Loading states
  positionsLoading = true;
  teamsLoading = true;
  membersLoading = true;

  // Saving states (for create/update operations)
  positionSaving = false;
  teamSaving = false;
  memberSaving = false;

  // Form properties
  newPosition: CreatePositionDto = { name: '' };
  newTeam: CreateTeamDto = { name: '', description: '', headId: null, priority: 0 };
  newMember: CreateMemberDto = {
    name: '',
    email: '',
    image: null,
    linkedInURL: '',
    teamId: null,
    leaderId: null,
    positionId: null,
  };

  // Team Form
  teamForm: FormGroup;

  // Member Form for validation
  memberForm: FormGroup;

  // UI state
  showPositionForm = false;
  showTeamForm = false;
  showMemberForm = false;
  editingPosition: Position | null = null;
  editingTeam: TeamModel | null = null;
  editingMember: Member | null = null;

  // File upload for members
  selectedMemberFile: File | null = null;
  memberImagePreview: string | null = null;

  constructor(
    private fb: FormBuilder,
    private positionService: PositionService,
    private memberService: MemberService,
    private teamService: TeamService
  ) {
    // Initialize team form with validation
    this.teamForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
      headId: [null],
      priority: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    });

    // Initialize member form with validation
    this.memberForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      linkedInURL: ['', [Validators.required, this.linkedInUrlValidator]],
      image: [null, [Validators.required]],
      teamId: [null],
      leaderId: [null],
    });
  }

  // Custom validator for LinkedIn URL
  linkedInUrlValidator(control: any): { [key: string]: any } | null {
    if (!control.value) return null;
    const linkedInPattern = /^https:\/\/(www\.)?linkedin\.com\/(in|pub)\/[a-zA-Z0-9-]+\/?$/;
    return linkedInPattern.test(control.value) ? null : { invalidLinkedInUrl: true };
  }

  ngOnInit(): void {
    this.loadAllData();
  }

  // Confirmation dialog helper methods
  showDeleteConfirmation(
    title: string,
    message: string,
    itemName: string,
    deleteAction: () => void
  ): void {
    this.confirmDialogTitle = title;
    this.confirmDialogMessage = message;
    this.confirmDialogItemName = itemName;
    this.pendingDeleteAction = deleteAction;
    this.showConfirmDialog = true;
  }

  onConfirmDelete(): void {
    if (this.pendingDeleteAction) {
      this.pendingDeleteAction();
      this.pendingDeleteAction = null;
    }
    this.showConfirmDialog = false;
  }

  onCancelDelete(): void {
    this.pendingDeleteAction = null;
    this.showConfirmDialog = false;
  }

  loadAllData(): void {
    this.loadAllPositions();
    this.loadAllMembers();
    this.loadAllTeams();
  }

  // Position Methods
  loadAllPositions(): void {
    this.positionsLoading = true;
    this.positionService.getAllPositions().subscribe({
      next: (positions) => {
        this.positions = positions;
        this.positionsLoading = false;
      },
      error: (error) => {
        console.error('Error loading positions:', error);
        this.positionsLoading = false;
      },
    });
  }

  createPosition(): void {
    if (!this.newPosition.name.trim()) {
      this.notification.trigger('Position name is required', 'error');
      return;
    }

    this.positionSaving = true;

    if (this.editingPosition) {
      this.positionService
        .updatePosition(this.editingPosition.id, { name: this.newPosition.name })
        .subscribe({
          next: (res) => {
            this.positionSaving = false;
            this.notification.trigger('Position Updated Successfully!', 'success');
            this.resetPositionForm();
            this.showPositionForm = false;
            this.editingPosition = null;
            this.loadAllPositions();
            this.loadAllMembers();
          },
          error: (error) => {
            this.positionSaving = false;
            this.notification.trigger('Failed to Update Position', 'error');
          },
        });
    } else {
      this.positionService.createPosition(this.newPosition).subscribe({
        next: (res) => {
          this.positionSaving = false;
          this.notification.trigger('Position created successfully!', 'success');
          this.resetPositionForm();
          this.showPositionForm = false;
          this.loadAllPositions();
        },
        error: (error) => {
          this.positionSaving = false;
          this.notification.trigger('Failed to create position', 'error');
        },
      });
    }
  }

  editPosition(position: Position): void {
    this.showPositionForm = true;
    this.newPosition.name = position.name;
    this.editingPosition = position;
  }

  deletePosition(id: number): void {
    const position = this.positions.find((p) => p.id === id);
    const positionName = position ? position.name : 'this position';

    this.showDeleteConfirmation(
      'Delete Position',
      'Are you sure you want to delete',
      positionName,
      () => this.performDeletePosition(id)
    );
  }

  private performDeletePosition(id: number): void {
    this.positionService.deletePosition(id).subscribe({
      next: () => {
        this.loadAllPositions();
        this.notification.trigger('Position Deleted Successfully', 'success');
        this.loadAllMembers();
      },

      error: () => {
        this.notification.trigger('Failed to delete Position', 'error');
      },
    });
  }

  // Team methods
  loadAllTeams(): void {
    this.teamsLoading = true;
    this.teamService.getAllTeamDetails().subscribe({
      next: (teams) => {
        this.teams = teams;
        this.teamsLoading = false;
      },
      error: (error) => {
        console.error('Error loading teams:', error);
        this.positionsLoading = false;
      },
    });
  }

  createTeam(): void {
    if (this.teamForm.valid) {
      const formValue = this.teamForm.value;
      const teamData: CreateTeamDto = {
        name: formValue.name,
        description: formValue.description,
        headId: formValue.headId,
        priority: formValue.priority,
      };

      this.teamSaving = true;

      if (this.editingTeam) {
        this.teamService.updateTeam(this.editingTeam.id, teamData).subscribe({
          next: (res) => {
            this.teamSaving = false;
            this.notification.trigger('Team Updated Successfully!', 'success');
            this.resetTeamForm();
            this.showTeamForm = false;
            this.editingTeam = null;
            this.loadAllTeams();
            this.loadAllMembers();
          },
          error: (error) => {
            this.teamSaving = false;
            this.notification.trigger('Failed to Update Team', 'error');
          },
        });
      } else {
        this.teamService.createTeam(teamData).subscribe({
          next: (res) => {
            this.teamSaving = false;
            this.notification.trigger('Team created successfully!', 'success');
            this.resetTeamForm();
            this.showTeamForm = false;
            this.loadAllTeams();
            this.loadAllMembers();
          },
          error: (error) => {
            this.teamSaving = false;
            this.notification.trigger('Failed to create Team', 'error');
          },
        });
      }
    } else {
      this.markFormGroupTouched(this.teamForm);
      this.notification.trigger('Please fix the form errors', 'error');
    }
  }

  editTeam(team: TeamModel): void {
    this.editingTeam = team;
    this.showTeamForm = true;
    this.teamForm.patchValue({
      name: team.name,
      description: team.description,
      priority: team.priority,
    });

    if (team.head) {
      this.teamForm.patchValue({
        headId: team.head.id,
      });
    }
  }

  deleteTeam(id: number): void {
    const team = this.teams.find((t) => t.id === id);
    const teamName = team ? team.name : 'this team';

    this.showDeleteConfirmation('Delete Team', 'Are you sure you want to delete', teamName, () =>
      this.performDeleteTeam(id)
    );
  }

  private performDeleteTeam(id: number): void {
    this.teamService.deleteTeam(id).subscribe({
      next: () => {
        this.loadAllTeams();
        this.notification.trigger('Team Deleted Successfully', 'success');
        this.loadAllMembers();
      },

      error: () => {
        this.notification.trigger('Failed to delete Team', 'error');
      },
    });
  }

  // Member methods
  loadAllMembers(): void {
    this.membersLoading = true;
    this.memberService.getAllMembersWithDetails().subscribe({
      next: (members) => {
        this.separateMembers(members);
        this.membersLoading = false;
      },
      error: (error) => {
        console.error('Error loading members:', error);
        this.membersLoading = false;
      },
    });
  }

  private separateMembers(allMembers: Member[]): void {
    this.members = allMembers.filter((member) => member.teamId !== null);
    this.unassignedMembers = allMembers.filter((member) => member.teamId === null);
  }

  // Helper method to group assigned members by teams
  getGroupedMembersByTeam(): { team: TeamModel; members: Member[] }[] {
    const grouped: { team: TeamModel; members: Member[] }[] = [];

    for (const team of this.teams) {
      const teamMembers = this.members.filter((member) => member.teamId === team.id);
      if (teamMembers.length > 0) {
        grouped.push({ team, members: teamMembers });
      }
    }

    return grouped;
  }

  createMember(): void {
    if (!this.selectedMemberFile && !this.editingMember) {
      this.notification.trigger('Please select an image file', 'error');
      return;
    }

    if (!this.newMember.name || !this.newMember.email || !this.newMember.linkedInURL) {
      this.notification.trigger('Please fill in all required fields', 'error');
      return;
    }

    // Create FormData to handle file upload
    const formData = new FormData();
    formData.append('name', this.newMember.name);
    formData.append('email', this.newMember.email);
    formData.append('linkedInURL', this.newMember.linkedInURL);
    if (this.selectedMemberFile) {
      formData.append('image', this.selectedMemberFile);
    } else if (this.editingMember) {
      formData.append('image', this.editingMember.image);
    }

    // Convert string values from select elements to numbers and handle null values
    const teamId =
      (this.newMember.teamId as any) === null ||
      (this.newMember.teamId as any) === 'null' ||
      (this.newMember.teamId as any) === ''
        ? null
        : Number(this.newMember.teamId);
    const leaderId =
      (this.newMember.leaderId as any) === null ||
      (this.newMember.leaderId as any) === 'null' ||
      (this.newMember.leaderId as any) === ''
        ? null
        : Number(this.newMember.leaderId);
    const positionId =
      (this.newMember.positionId as any) === null ||
      (this.newMember.positionId as any) === 'null' ||
      (this.newMember.positionId as any) === ''
        ? null
        : Number(this.newMember.positionId);

    if (teamId) {
      formData.append('teamId', teamId.toString());
    }
    if (leaderId) {
      formData.append('leaderId', leaderId.toString());
    }
    if (positionId) {
      formData.append('positionId', positionId.toString());
    }

    this.memberSaving = true;

    if (this.editingMember) {
      // Call the service to update member
      this.memberService.updateMember(this.editingMember.id, formData as any).subscribe({
        next: (member) => {
          this.memberSaving = false;
          this.notification.trigger('Member Updated successfully!', 'success');
          this.editingMember = null;
          this.loadAllMembers();
          this.loadAllTeams();
          this.resetMemberForm();
          this.showMemberForm = false;
        },
        error: (error) => {
          this.memberSaving = false;
          console.error('Error creating member:', error);
          this.notification.trigger('Failed to update member. Please try again.', 'error');
        },
      });
    } else {
      // Call the service to create member
      this.memberService.createMember(formData as any).subscribe({
        next: (member) => {
          this.memberSaving = false;
          this.notification.trigger('Member created successfully!', 'success');
          this.loadAllMembers();
          this.loadAllTeams();
          this.resetMemberForm();
          this.showMemberForm = false;
        },
        error: (error) => {
          this.memberSaving = false;
          console.error('Error creating member:', error);
          this.notification.trigger('Failed to create member. Please try again.', 'error');
        },
      });
    }
  }

  onMemberImageInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const file = inputElement.files?.[0];

    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.notification.trigger('Please select a valid image file', 'error');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.notification.trigger('Image file must be less than 5MB', 'error');
        return;
      }

      this.selectedMemberFile = file;
      const previewUrl = URL.createObjectURL(file);
      this.memberImagePreview = previewUrl;

      // Update the form data
      this.newMember.image = file;
    }
  }

  editMember(member: Member): void {
    this.editingMember = member;
    this.showMemberForm = true;

    // Populate the form with existing member data
    this.memberForm.patchValue({
      name: member.name,
      email: member.email,
      linkedInURL: member.linkedInURL || '',
      teamId: member.teamId ? member.teamId : null,
      leaderId: member.leaderId ? member.leaderId : null,
    });

    // Also update the newMember object used for binding
    this.newMember = {
      name: member.name,
      email: member.email,
      linkedInURL: member.linkedInURL || '',
      image: null,
      teamId: member.teamId ? member.teamId : null,
      leaderId: member.leaderId ? member.leaderId : null,
      positionId: member.position ? member.position.id : null,
    };

    // Set the image preview if available
    if (member.image) {
      this.memberImagePreview = 'https://tracers.runasp.net/' + member.image;
    }
  }

  deleteMember(id: number): void {
    const member = this.members.find((m) => m.id === id);
    const memberName = member ? member.name : 'this member';

    this.showDeleteConfirmation(
      'Delete Member',
      'Are you sure you want to delete',
      memberName,
      () => this.performDeleteMember(id)
    );
  }

  private performDeleteMember(id: number): void {
    this.memberService.deleteMember(id).subscribe({
      next: () => {
        this.notification.trigger('Member Deleted Successfully', 'success');
        this.loadAllMembers();
        this.loadAllTeams();
      },

      error: () => {
        this.notification.trigger('Failed to delete Member', 'error');
      },
    });
  }

  // UI helper methods
  togglePositionForm(): void {
    this.showPositionForm = !this.showPositionForm;
    this.resetPositionForm();
  }

  toggleTeamForm(): void {
    this.showTeamForm = !this.showTeamForm;
    this.resetTeamForm();
  }

  toggleMemberForm(): void {
    this.showMemberForm = !this.showMemberForm;
    this.resetMemberForm();
  }

  resetPositionForm(): void {
    this.newPosition = { name: '' };
    this.editingPosition = null;
  }

  resetTeamForm(): void {
    this.teamForm.reset({
      name: '',
      description: '',
      headId: null,
      priority: 0,
    });
    this.editingTeam = null;
  }

  resetMemberForm(): void {
    this.newMember = {
      name: '',
      email: '',
      image: null,
      linkedInURL: '',
      teamId: null,
      leaderId: null,
    };
    this.editingMember = null;
    this.selectedMemberFile = null;
    this.memberImagePreview = null;
  }

  // Helper method to mark all form fields as touched for validation display
  markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  // Helper method to get validation error messages
  getFieldError(fieldName: string): string {
    const field = this.teamForm.get(fieldName);
    if (field?.touched && field?.errors) {
      if (field.errors['required']) {
        return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
      }
      if (field.errors['minlength']) {
        return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} must be at least ${
          field.errors['minlength'].requiredLength
        } characters`;
      }
      if (field.errors['maxlength']) {
        return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} cannot exceed ${
          field.errors['maxlength'].requiredLength
        } characters`;
      }
      if (field.errors['min']) {
        return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} must be at least ${
          field.errors['min'].min
        }`;
      }
      if (field.errors['max']) {
        return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} cannot exceed ${
          field.errors['max'].max
        }`;
      }
    }
    return '';
  }

  // Helper method to get team name by ID
  getTeamName(teamId: number | null): string {
    if (!teamId) return '';
    const team = this.teams.find((t) => t.id === teamId);
    return team ? team.name : 'Unknown Team';
  }

  // Helper method to get position name by ID
  getPositionName(positionId: number | null): string {
    if (!positionId) return '';
    const position = this.positions.find((p) => p.id === positionId);
    return position ? position.name : 'Unknown Position';
  }
}
