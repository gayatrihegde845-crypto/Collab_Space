export enum Role {
  ADMIN = "ADMIN",
  USER = "USER",
}

export interface User {
  id?: number;
  name: string;
  email: string;
  authId?: string;
  role: Role;
}
