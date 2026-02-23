export type MarketStatus = 'EN_ETUDE' | 'EN_COURS' | 'EN_ARRET' | 'RECEPTION_PROVISOIRE' | 'CLOTURE';
export type TenderStatus = 'PREPARATION' | 'PUBLICATION' | 'OUVERTURE_PLIS' | 'EVALUATION' | 'ATTRIBUE' | 'INFRUCTUEUX';

export interface MarketSummary {
  id: string;
  numMarche: string;
  objet: string;
  attributaire: string;
  montantTTC: number;
  dateOrdreService: string;
  delaiMois: number;
  avancementPhysique: number;
  avancementFinancier: number;
  ville: string;
  status: MarketStatus;
  budgetLine: string; // Imputation budgétaire
}

export interface Tender {
  id: string;
  numAO: string;
  objet: string;
  estimation: number;
  dateOuverture: string;
  cautionProvisoire: number;
  status: TenderStatus;
  nbConcurrents?: number;
  attributaire?: string;
  montantOffre?: number;
  datePublication?: string;
}

export interface PortfolioStats {
  totalMarches: number;
  budgetGlobal: number;
  montantEngage: number;
  montantPaye: number;
  tauxConsommation: number;
  aoEnCours: number;
}
