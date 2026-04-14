import { Stage, Sponsor, TeamMember } from './types';

export const MOCK_STAGES: Stage[] = [
  {
    id: '1',
    title: 'Départ Biarritz',
    date: 'Février 2027',
    location: 'Biarritz, France',
    description: 'Le début de l\'expédition. Rassemblement de tous les équipages pour le grand départ vers le Maroc.',
    imageUrl: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=800',
    timestamp: Date.now(),
    coordinates: { lat: 43.4832, lng: -1.5586 }
  },
  {
    id: '2',
    title: 'Traversée de l\'Espagne',
    date: 'Février 2027',
    location: 'Espagne',
    description: 'Passage des Pyrénées et traversée de la péninsule ibérique avant de rejoindre le détroit de Gibraltar.',
    imageUrl: 'https://images.unsplash.com/photo-1509840841025-9088ba78a826?auto=format&fit=crop&q=80&w=800',
    timestamp: Date.now() + 86400000,
    coordinates: { lat: 40.4168, lng: -3.7038 }
  },
  {
    id: '3',
    title: 'Arrivée Marrakech',
    date: 'Mars 2027',
    location: 'Marrakech, Maroc',
    description: 'La ligne d\'arrivée dans le désert. L\'aboutissement de 6000 km d\'efforts et de solidarité.',
    imageUrl: 'https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&q=80&w=800',
    timestamp: Date.now() + 86400000 * 2,
    coordinates: { lat: 31.6295, lng: -7.9811 }
  }
];

export const MOCK_SPONSORS: Sponsor[] = [
  { id: 's1', name: 'Pack Starter', logoUrl: 'https://picsum.photos/seed/starter/200/100' },
  { id: 's2', name: 'Pack Expédition', logoUrl: 'https://picsum.photos/seed/aventure/200/100' },
  { id: 's3', name: 'Pack Silver One', logoUrl: 'https://picsum.photos/seed/silver/200/100' },
];

export const TEAM: TeamMember[] = [
  {
    name: 'Cédric (Akito)',
    role: 'Pilote Mécanicien',
    bio: '22 ans, mécanicien automobile professionnel basé en Bretagne. L\'expertise technique garantissant la fiabilité de l\'expédition.',
    imageUrl: 'https://picsum.photos/seed/cedric/400/400'
  },
  {
    name: 'Stéphane (Hitch)',
    role: 'Copilote Communicant',
    bio: 'Étudiant ISTEF, Ambassadeur Google. Stratège digital et architecte des partenariats.',
    imageUrl: 'https://picsum.photos/seed/stephane/400/400'
  }
];
