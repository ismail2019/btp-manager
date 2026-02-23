export interface Project {
  id: string;
  name: string;
  maitreOuvrage: string;
  maitreOeuvre: string;
  entreprise: string;
  location: string;
  region: string;
  startDate: string;
  endDate: string;
  montantInitialHT: number;
  tva: number;
  status: 'en_cours' | 'termine' | 'suspendu' | 'arrete' | 'receptionne' | 'en_arret';
  numeroMarche: string;
  ordreService: string;
  delaiMois: number;
}

export interface MarketSummary extends Project {
  imputationBudgetaire: string;
  exerciceBudgetaire: number;
  betSuivi: string;
  cautionDefinitive: number;
  dateCaution: string;
  typeMarche: 'Travaux' | 'Fournitures' | 'Services' | 'Études';
  progressionFinanciere: number; // %
  progressionPhysique: number; // %
  restantAPayer: number;
  alerte: 'Aucune' | 'Retard' | 'Budget' | 'Administratif';
}

export interface BPUItem {
  id: string;
  code: string;
  designation: string;
  unite: string;
  prixUnitaire: number;
  quantiteEstimative: number;
  montantEstimatif: number;
  categorie: string;
  sousCategorie?: string;
}

export interface MetreLine {
  id: string;
  articleBPU: string;
  designation: string;
  ouvrage: string;
  sousOuvrage: string;
  localisation: string;
  longueur: number;
  largeur: number;
  hauteur: number;
  nombre: number;
  coefficient: number;
  unite: string;
  quantite: number;
  isDeduction: boolean;
  commentaire?: string;
}

export interface MetrePage {
  id: string;
  numero: number;
  titre: string;
  ouvrage: string;
  lines: MetreLine[];
  dateCreation: string;
  dateMaj: string;
}

export interface DecompteItem {
  articleCode: string;
  designation: string;
  unite: string;
  prixUnitaire: number;
  qtePrecedente: number;
  qteMois: number;
  qteCumulee: number;
  montantHT: number;
}

export interface Decompte {
  id: string;
  numero: number;
  mois: string;
  type: 'provisoire' | 'definitif';
  dateCreation: string;
  montantHT: number;
  montantTTC: number;
  status: 'brouillon' | 'valide' | 'paye' | 'rejete';
  items: DecompteItem[];
  retenue: number;
  penalites: number;
  avance: number;
  revision?: number;
}

export interface Document {
  id: string;
  nom: string;
  type: 'plan' | 'pv' | 'rapport' | 'photo' | 'os' | 'avenant';
  dateUpload: string;
  taille: string;
  version: number;
  description?: string;
  auteur?: string;
}

export interface EtatLieu {
  batiment: string;
  niveau: string;
  zone: string;
  articles: {
    code: string;
    designation: string;
    unite: string;
    quantitePrevue: number;
    quantiteRealisee: number;
    pourcentage: number;
  }[];
}

export interface Attachement {
  id: string;
  numero: number;
  dateDebut: string;
  dateFin: string;
  items: {
    articleCode: string;
    designation: string;
    unite: string;
    quantite: number;
    observations: string;
  }[];
}

export interface MeasurementLine {
  id: string;
  sheetId: string;
  bpuItemId: string;
  description: string;
  longueur: number;
  largeur: number;
  hauteur: number;
  nombre: number;
  coefficient: number;
  unite: string;
  isDeduction: boolean;
  quantity: number;
}

export interface MeasurementSheet {
  id: string;
  projectId: string;
  attachmentId: string;
  title: string;
  location: string;
  createdAt: string;
}

export interface AttachmentSummary {
  id: string;
  projectId: string;
  month: string;
  status: 'draft' | 'validated' | 'invoiced';
  createdAt: string;
}

export interface OrdreService {
  id: string;
  numero: number;
  type: 'demarrage' | 'arret' | 'reprise' | 'modification';
  date: string;
  objet: string;
  delaiImpact: number;
}

export interface Avenant {
  id: string;
  numero: number;
  date: string;
  objet: string;
  montantHT: number;
  status: 'brouillon' | 'valide' | 'approuve';
  articles: {
    code: string;
    designation: string;
    unite: string;
    prixUnitaire: number;
    quantiteInitiale: number;
    quantiteNouvelle: number;
    ecart: number;
  }[];
}
