export type UserRole = "VOLUNTEER" | "REQUESTER" | "ADMIN";
export interface User { id?: string; _id?: string; fullName: string; email: string; role: UserRole; city?: string; phone?: string; skills?: string[]; isActive: boolean; }
export interface Mission { _id: string; title: string; description: string; category: string; city: string; address?: string; date: string; durationHours: number; status: string; requester?: User; selectedVolunteer?: User; isModerated: boolean; }
export interface Application { _id: string; mission: Mission; volunteer: User; message: string; status: "PENDING" | "ACCEPTED" | "REJECTED"; createdAt: string; }
export interface Conversation { _id: string; mission: Mission; participants: User[]; }
export interface Message { _id: string; sender: User; content: string; isRead: boolean; createdAt: string; }
