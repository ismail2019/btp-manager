import { MarketSummary, Tender, PortfolioStats } from '../types/administration';

export const mockMarkets: MarketSummary[] = [
  {
    id: 'M001',
    numMarche: '45/2023/BG',
    objet: 'Construction du siège de la Délégation Régionale',
    attributaire: 'BATIMENT SUD SARL',
    montantTTC: 12500000,
    dateOrdreService: '2023-09-15',
    delaiMois: 18,
    avancementPhysique: 45,
    avancementFinancier: 38,
    ville: 'Casablanca',
    status: 'EN_COURS',
    budgetLine: '2023-BG-INV-001'
  },
  {
    id: 'M002',
    numMarche: '12/2024/VRD',
    objet: 'Aménagement de la voirie Zone Industrielle Sud',
    attributaire: 'GRANDS TRAVAUX NORD',
    montantTTC: 8400000,
    dateOrdreService: '2024-01-10',
    delaiMois: 8,
    avancementPhysique: 15,
    avancementFinancier: 20, // Avec avance
    ville: 'Tanger',
    status: 'EN_COURS',
    budgetLine: '2024-VRD-INV-045'
  },
  {
    id: 'M003',
    numMarche: '03/2023/REHAB',
    objet: 'Réhabilitation du Centre Culturel Anfa',
    attributaire: 'RENOV EXPERT',
    montantTTC: 3200000,
    dateOrdreService: '2023-03-01',
    delaiMois: 12,
    avancementPhysique: 100,
    avancementFinancier: 90,
    ville: 'Casablanca',
    status: 'RECEPTION_PROVISOIRE',
    budgetLine: '2023-CUL-INV-012'
  },
  {
    id: 'M004',
    numMarche: '56/2023/EP',
    objet: 'Extension réseau Éclairage Public Quartier Hassani',
    attributaire: 'ELEC POWER',
    montantTTC: 1800000,
    dateOrdreService: '2023-11-01',
    delaiMois: 6,
    avancementPhysique: 5,
    avancementFinancier: 0,
    ville: 'Casablanca',
    status: 'EN_ARRET',
    budgetLine: '2023-EP-INV-088'
  }
];

export const mockTenders: Tender[] = [
  {
    id: 'AO001',
    numAO: '15/2024/DR',
    objet: 'Construction d\'une école primaire 12 salles',
    estimation: 6500000,
    dateOuverture: '2024-06-15T10:00:00',
    cautionProvisoire: 100000,
    status: 'PUBLICATION',
    datePublication: '2024-05-15'
  },
  {
    id: 'AO002',
    numAO: '16/2024/ETUDE',
    objet: 'Étude technique voirie et assainissement Lotissement Errachidia',
    estimation: 450000,
    dateOuverture: '2024-05-20T10:00:00',
    cautionProvisoire: 8000,
    status: 'EVALUATION',
    nbConcurrents: 5,
    datePublication: '2024-04-20'
  },
  {
    id: 'AO003',
    numAO: '10/2024/MAINT',
    objet: 'Maintenance des espaces verts Secteur 1',
    estimation: 1200000,
    dateOuverture: '2024-04-10T11:00:00',
    cautionProvisoire: 20000,
    status: 'ATTRIBUE',
    attributaire: 'GREEN GARDEN',
    montantOffre: 1150000,
    datePublication: '2024-03-10'
  },
  {
    id: 'AO004',
    numAO: '18/2024/INFO',
    objet: 'Acquisition de matériel informatique pour le siège',
    estimation: 800000,
    dateOuverture: '2024-07-01T10:00:00',
    cautionProvisoire: 12000,
    status: 'PREPARATION',
    datePublication: ''
  }
];

export const portfolioStats: PortfolioStats = {
  totalMarches: 15,
  budgetGlobal: 145000000,
  montantEngage: 85000000,
  montantPaye: 42000000,
  tauxConsommation: 49.4,
  aoEnCours: 4
};
