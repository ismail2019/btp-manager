export interface ContactEntry {
  id: string;
  name: string;
  role: string;
  company: string;
  phone: string;
  email: string;
  city: string;
  tags: string[];
}

export interface NoteEntry {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string;
  relatedTo?: string;
  priority: 'low' | 'medium' | 'high';
}

export interface AppointmentEntry {
  id: string;
  title: string;
  contact: string;
  date: string;
  time: string;
  location: string;
  type: 'reunion' | 'visite' | 'appel' | 'negociation';
  status: 'a_venir' | 'termine' | 'annule';
  assignedTo?: string;
}

export const contacts: ContactEntry[] = [
  {
    id: 'C-001',
    name: 'Ahmed El Fassi',
    role: 'Chef de Projet',
    company: 'Al Omrane Casablanca',
    phone: '+212 6 12 34 56 78',
    email: 'a.elfassi@alomrane.ma',
    city: 'Casablanca',
    tags: ['MOA', 'Client']
  },
  {
    id: 'C-002',
    name: 'Sara Berrada',
    role: 'Ingénieure BET',
    company: 'Atlas Ingénierie',
    phone: '+212 6 98 76 54 32',
    email: 's.berrada@atlas-ing.ma',
    city: 'Rabat',
    tags: ['BET', 'Structure']
  },
  {
    id: 'C-003',
    name: 'Youssef Tazi',
    role: 'Conducteur de Travaux',
    company: 'SOGEA Maroc',
    phone: '+212 6 55 77 88 90',
    email: 'y.tazi@sogea.ma',
    city: 'Casablanca',
    tags: ['Interne', 'Chantier']
  },
  {
    id: 'C-004',
    name: 'Kenza El Arbi',
    role: 'Responsable Achats',
    company: 'Bati Maroc',
    phone: '+212 6 44 22 11 00',
    email: 'kenza@batimaroc.ma',
    city: 'Tanger',
    tags: ['Fournisseur']
  }
];

export const notes: NoteEntry[] = [
  {
    id: 'N-001',
    title: 'Réunion MOA - validation décompte',
    content: 'Le MOA demande une correction de l’article 03.02 avant validation finale.',
    author: 'Ing. Youssef',
    date: '2024-03-15',
    relatedTo: 'Attachement 02/2024',
    priority: 'high'
  },
  {
    id: 'N-002',
    title: 'Observation BET sur plan BA',
    content: 'Ajouter renforts sur poteaux RDC axe B-C.',
    author: 'Chef chantier',
    date: '2024-03-18',
    relatedTo: 'Plan BA RDC',
    priority: 'medium'
  },
  {
    id: 'N-003',
    title: 'Appel fournisseur ciment',
    content: 'Livraison confirmée pour lundi 25/03. Préparer zone de stockage.',
    author: 'Magasinier',
    date: '2024-03-20',
    relatedTo: 'Ciment CPJ 45',
    priority: 'low'
  }
];

export const appointments: AppointmentEntry[] = [
  {
    id: 'A-001',
    title: 'Réunion hebdomadaire MOA',
    contact: 'Ahmed El Fassi',
    date: '2024-03-26',
    time: '10:00',
    location: 'Siège MOA - Casablanca',
    type: 'reunion',
    status: 'a_venir',
    assignedTo: 'Secrétaire'
  },
  {
    id: 'A-002',
    title: 'Visite chantier - BET Structure',
    contact: 'Sara Berrada',
    date: '2024-03-27',
    time: '14:30',
    location: 'Chantier Résidence Al Andalous',
    type: 'visite',
    status: 'a_venir',
    assignedTo: 'Admin'
  },
  {
    id: 'A-003',
    title: 'Appel fournisseur béton',
    contact: 'Kenza El Arbi',
    date: '2024-03-22',
    time: '09:30',
    location: 'Téléphonique',
    type: 'appel',
    status: 'termine',
    assignedTo: 'Ingénieur'
  }
];
