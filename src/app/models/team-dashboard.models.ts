export interface Position {
  id: number;
  name: string;
  members: [];
}

export interface Member {
  id: number;
  name: string;
  email: string;
  image: string;
  linkedInURL: string;
  position: Position | null;
  teamId: number | null;
  leaderId: number | null;
}

export interface Team {
  id: number;
  name: string;
  description: string;
  members: Member[];
  leader: Member | null;
  head: Member | null;
  priority: number;
}

export interface CreatePositionDto {
  name: string;
}

export interface CreateMemberDto {
  name: string;
  email: string;
  image: File | null;
  linkedInURL: string;
  positionId?: number | null;
  teamId?: number | null;
  leaderId?: number | null;
}

export interface CreateTeamDto {
  name: string;
  description: string;
  headId: number | null;
  priority: number;
}

export interface UpdatePositionDto {
  name: string;
}

export interface UpdateMemberDto {
  name: string;
  email: string;
  image: File | string; // Can be File for new upload or string for existing image
  linkedInURL: string;
  teamId?: number | null;
  leaderId?: number | null;
}

export interface UpdateTeamDto {
  name: string;
  description: string;
  headId: number | null;
  priority: number;
}
