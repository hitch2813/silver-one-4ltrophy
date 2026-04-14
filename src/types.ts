export interface Stage {
  id: string;
  title: string;
  date: string;
  description: string;
  imageUrl?: string;
  gallery?: string[];
  location: string;
  timestamp: number;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface Sponsor {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl?: string;
  pack?: string;
}

export interface TeamMember {
  name: string;
  role: string;
  bio: string;
  imageUrl: string;
}

export interface TrackingPoint {
  id: string;
  lat: number;
  lng: number;
  timestamp: number;
  userId: string;
  label?: string;
}
