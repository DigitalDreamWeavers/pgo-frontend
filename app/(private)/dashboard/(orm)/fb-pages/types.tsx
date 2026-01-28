export interface FBAccount {
  id: string;
  name: string;
  username: string;
  profilePic: string;
  followers: number;
  description: string;
  isActive: boolean;
  tokenIndex?: number;
}