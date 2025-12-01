import { ContactProfile, ShareSettings } from '../types.ts';

// Helper to clean data
const safe = (str: string) => (str || '').trim();

const buildVCardString = (profile: ContactProfile, settings: ShareSettings, includeImage: boolean): string => {
  const parts = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${safe(profile.lastName)};${safe(profile.firstName)};;;`,
    `FN:${safe(profile.firstName)} ${safe(profile.lastName)}`,
  ];

  if (settings.sharePhone && profile.phone) {
    parts.push(`TEL;TYPE=CELL:${safe(profile.phone)}`);
  }

  if (settings.shareEmail && profile.email) {
    parts.push(`EMAIL;TYPE=WORK:${safe(profile.email)}`);
  }

  if (profile.company) {
    parts.push(`ORG:${safe(profile.company)}`);
  }

  if (profile.website) {
    parts.push(`URL:${safe(profile.website)}`);
  }

  // Socials are added as Notes for compatibility with native phone apps
  if (settings.shareSocials) {
    const socials = [];
    if (profile.instagram) socials.push(`Instagram: ${profile.instagram}`);
    if (profile.twitter) socials.push(`X/Twitter: ${profile.twitter}`);
    if (profile.linkedin) socials.push(`LinkedIn: ${profile.linkedin}`);
    if (profile.snapchat) socials.push(`Snapchat: ${profile.snapchat}`);
    if (profile.discord) socials.push(`Discord: ${profile.discord}`);
    if (profile.tiktok) socials.push(`TikTok: ${profile.tiktok}`);
    if (profile.youtube) socials.push(`YouTube: ${profile.youtube}`);
    
    const noteContent = [safe(profile.bio), ...socials].filter(Boolean).join('\\n');
    if (noteContent) {
      parts.push(`NOTE:${noteContent}`);
    }
  }

  // ONLY include the image if specifically requested (File download)
  // QR Codes and NFC tags usually cannot handle the size of a base64 image string.
  if (includeImage && profile.avatarUrl && profile.avatarUrl.startsWith('data:image')) {
    // Strip the header "data:image/jpeg;base64,"
    const base64Data = profile.avatarUrl.split(',')[1];
    if (base64Data) {
        parts.push(`PHOTO;ENCODING=b;TYPE=JPEG:${base64Data}`);
    }
  }

  parts.push('END:VCARD');
  return parts.join('\n');
};

// Generates a lightweight vCard for QR Codes and NFC (No Image) to ensure scanning success
export const generateLightVCard = (profile: ContactProfile, settings: ShareSettings): string => {
  return buildVCardString(profile, settings, false);
};

// Generates a full vCard with Image for file downloads
export const generateFullVCard = (profile: ContactProfile, settings: ShareSettings): string => {
  return buildVCardString(profile, settings, true);
};

export const downloadVCard = (vcardString: string, filename: string) => {
  const blob = new Blob([vcardString], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};