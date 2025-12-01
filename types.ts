export interface ContactProfile {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  company: string;
  bio: string;
  website: string;
  instagram: string;
  twitter: string;
  linkedin: string;
  snapchat: string;
  discord: string;
  tiktok: string;
  youtube: string;
  avatarUrl: string;
}

export type ShareMode = 'everything' | 'contact' | 'socials' | 'custom';

export interface ShareSettings {
  shareMode: ShareMode;
  sharePhone: boolean;
  shareEmail: boolean;
  shareSocials: boolean;
}

export const initialProfile: ContactProfile = {
  firstName: "Alex",
  lastName: "Rivera",
  phone: "+1 (555) 123-4567",
  email: "alex.rivera@example.com",
  company: "Creative Studio",
  bio: "Digital Artist & Developer",
  website: "www.alexrivera.design",
  instagram: "@alex.r",
  twitter: "@arivera_dev",
  linkedin: "alex-rivera-dev",
  snapchat: "",
  discord: "",
  tiktok: "",
  youtube: "",
  avatarUrl: "https://picsum.photos/200/200"
};

export const initialSettings: ShareSettings = {
  shareMode: 'everything',
  sharePhone: true,
  shareEmail: true,
  shareSocials: true,
};