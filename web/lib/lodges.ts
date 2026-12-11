export type Lodge = { id: string; name: string; createdAt: string };
export type LodgeSlice = { items: Lodge[]; nextCursor: string | null };
