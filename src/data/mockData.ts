import type { Project, BPUItem, MetrePage, Decompte, Document as DocType, EtatLieu, OrdreService, Avenant } from '../types';

export const currentProject: Project = {
  id: 'P001',
  name: 'Construction Résidence Al Andalous',
  maitreOuvrage: 'Al Omrane Casablanca',
  maitreOeuvre: 'Bureau d\'Études Atlas Ingénierie',
  entreprise: 'SOGEA Maroc SARL',
  location: 'Casablanca, Hay Hassani',
  region: 'Casablanca-Settat',
  startDate: '2024-01-15',
  endDate: '2025-12-31',
  montantInitialHT: 45000000,
  tva: 20,
  status: 'en_cours',
  numeroMarche: 'MC/2024/AO-012/GC',
  ordreService: 'OS/2024/001',
  delaiMois: 24,
};

export const bpuItems: BPUItem[] = [
  { id: 'B001', code: '01.01', designation: 'Terrassement en pleine masse y compris chargement et évacuation', unite: 'm³', prixUnitaire: 85, quantiteEstimative: 12500, montantEstimatif: 1062500, categorie: 'Terrassement', sousCategorie: 'Déblais' },
  { id: 'B002', code: '01.02', designation: 'Remblai compacté par couches de 20cm', unite: 'm³', prixUnitaire: 65, quantiteEstimative: 8000, montantEstimatif: 520000, categorie: 'Terrassement', sousCategorie: 'Remblais' },
  { id: 'B003', code: '01.03', designation: 'Fouilles en rigole pour fondations', unite: 'm³', prixUnitaire: 120, quantiteEstimative: 3500, montantEstimatif: 420000, categorie: 'Terrassement', sousCategorie: 'Fouilles' },
  { id: 'B004', code: '02.01', designation: 'Béton de propreté dosé à 150 kg/m³', unite: 'm³', prixUnitaire: 850, quantiteEstimative: 450, montantEstimatif: 382500, categorie: 'Fondations', sousCategorie: 'Béton propreté' },
  { id: 'B005', code: '02.02', designation: 'Béton armé pour semelles filantes B25', unite: 'm³', prixUnitaire: 1500, quantiteEstimative: 680, montantEstimatif: 1020000, categorie: 'Fondations', sousCategorie: 'Semelles' },
  { id: 'B006', code: '02.03', designation: 'Béton armé pour semelles isolées B25', unite: 'm³', prixUnitaire: 1600, quantiteEstimative: 320, montantEstimatif: 512000, categorie: 'Fondations', sousCategorie: 'Semelles' },
  { id: 'B007', code: '02.04', designation: 'Béton armé pour longrines B25', unite: 'm³', prixUnitaire: 1800, quantiteEstimative: 250, montantEstimatif: 450000, categorie: 'Fondations', sousCategorie: 'Longrines' },
  { id: 'B008', code: '03.01', designation: 'Béton armé pour poteaux B25/B30', unite: 'm³', prixUnitaire: 2200, quantiteEstimative: 850, montantEstimatif: 1870000, categorie: 'Structure', sousCategorie: 'Poteaux' },
  { id: 'B009', code: '03.02', designation: 'Béton armé pour poutres B25', unite: 'm³', prixUnitaire: 2000, quantiteEstimative: 1200, montantEstimatif: 2400000, categorie: 'Structure', sousCategorie: 'Poutres' },
  { id: 'B010', code: '03.03', designation: 'Béton armé pour dalles pleines B25', unite: 'm³', prixUnitaire: 1850, quantiteEstimative: 2800, montantEstimatif: 5180000, categorie: 'Structure', sousCategorie: 'Dalles' },
  { id: 'B011', code: '03.04', designation: 'Béton armé pour voiles BA B25', unite: 'm³', prixUnitaire: 1900, quantiteEstimative: 1500, montantEstimatif: 2850000, categorie: 'Structure', sousCategorie: 'Voiles' },
  { id: 'B012', code: '03.05', designation: 'Escaliers en béton armé coulé sur place', unite: 'm³', prixUnitaire: 2500, quantiteEstimative: 180, montantEstimatif: 450000, categorie: 'Structure', sousCategorie: 'Escaliers' },
  { id: 'B013', code: '04.01', designation: 'Maçonnerie en briques creuses 15cm', unite: 'm²', prixUnitaire: 280, quantiteEstimative: 8500, montantEstimatif: 2380000, categorie: 'Maçonnerie', sousCategorie: 'Murs porteurs' },
  { id: 'B014', code: '04.02', designation: 'Maçonnerie en briques creuses 10cm', unite: 'm²', prixUnitaire: 220, quantiteEstimative: 6200, montantEstimatif: 1364000, categorie: 'Maçonnerie', sousCategorie: 'Cloisons' },
  { id: 'B015', code: '04.03', designation: 'Cloisons en placoplatre BA13 sur ossature', unite: 'm²', prixUnitaire: 350, quantiteEstimative: 4800, montantEstimatif: 1680000, categorie: 'Maçonnerie', sousCategorie: 'Cloisons' },
  { id: 'B016', code: '05.01', designation: 'Enduit intérieur au mortier de ciment taloché', unite: 'm²', prixUnitaire: 120, quantiteEstimative: 15000, montantEstimatif: 1800000, categorie: 'Enduits & Revêtements', sousCategorie: 'Enduits' },
  { id: 'B017', code: '05.02', designation: 'Enduit extérieur au mortier bâtard gratté', unite: 'm²', prixUnitaire: 180, quantiteEstimative: 5500, montantEstimatif: 990000, categorie: 'Enduits & Revêtements', sousCategorie: 'Enduits' },
  { id: 'B018', code: '06.01', designation: 'Étanchéité multicouche terrasse avec protection', unite: 'm²', prixUnitaire: 450, quantiteEstimative: 3200, montantEstimatif: 1440000, categorie: 'Étanchéité', sousCategorie: 'Terrasse' },
  { id: 'B019', code: '06.02', designation: 'Étanchéité murs enterrés au Sika', unite: 'm²', prixUnitaire: 380, quantiteEstimative: 2400, montantEstimatif: 912000, categorie: 'Étanchéité', sousCategorie: 'Sous-sol' },
  { id: 'B020', code: '07.01', designation: 'Carrelage sol grès cérame 60×60 1er choix', unite: 'm²', prixUnitaire: 320, quantiteEstimative: 9800, montantEstimatif: 3136000, categorie: 'Revêtements sols', sousCategorie: 'Carrelage' },
  { id: 'B021', code: '07.02', designation: 'Faïence murale cuisine et SDB 25×40', unite: 'm²', prixUnitaire: 280, quantiteEstimative: 4200, montantEstimatif: 1176000, categorie: 'Revêtements sols', sousCategorie: 'Faïence' },
  { id: 'B022', code: '08.01', designation: 'Menuiserie aluminium fenêtres série Technal', unite: 'U', prixUnitaire: 3500, quantiteEstimative: 280, montantEstimatif: 980000, categorie: 'Menuiserie', sousCategorie: 'Aluminium' },
  { id: 'B023', code: '08.02', designation: 'Portes intérieures bois isoplane pré-peintes', unite: 'U', prixUnitaire: 1800, quantiteEstimative: 350, montantEstimatif: 630000, categorie: 'Menuiserie', sousCategorie: 'Bois' },
  { id: 'B024', code: '08.03', designation: 'Porte d\'entrée blindée avec serrure 3 points', unite: 'U', prixUnitaire: 6500, quantiteEstimative: 120, montantEstimatif: 780000, categorie: 'Menuiserie', sousCategorie: 'Blindée' },
  { id: 'B025', code: '09.01', designation: 'Peinture vinylique intérieure 3 couches', unite: 'm²', prixUnitaire: 80, quantiteEstimative: 22000, montantEstimatif: 1760000, categorie: 'Peinture', sousCategorie: 'Intérieure' },
  { id: 'B026', code: '09.02', designation: 'Peinture façade extérieure acrylique', unite: 'm²', prixUnitaire: 120, quantiteEstimative: 5500, montantEstimatif: 660000, categorie: 'Peinture', sousCategorie: 'Extérieure' },
  { id: 'B027', code: '10.01', designation: 'Plomberie sanitaire complète par logement', unite: 'Fft', prixUnitaire: 28000, quantiteEstimative: 120, montantEstimatif: 3360000, categorie: 'Plomberie', sousCategorie: 'Sanitaire' },
  { id: 'B028', code: '11.01', designation: 'Installation électrique complète par logement', unite: 'Fft', prixUnitaire: 32000, quantiteEstimative: 120, montantEstimatif: 3840000, categorie: 'Électricité', sousCategorie: 'CFO/CFA' },
  { id: 'B029', code: '12.01', designation: 'VRD - Voirie et réseaux divers', unite: 'Fft', prixUnitaire: 1500000, quantiteEstimative: 1, montantEstimatif: 1500000, categorie: 'VRD', sousCategorie: 'Voirie' },
  { id: 'B030', code: '12.02', designation: 'Assainissement et réseau EU/EP', unite: 'ml', prixUnitaire: 850, quantiteEstimative: 2000, montantEstimatif: 1700000, categorie: 'VRD', sousCategorie: 'Assainissement' },
];

export const metrePages: MetrePage[] = [
  {
    id: 'M001', numero: 1, titre: 'Terrassement Bâtiment A', ouvrage: 'Bâtiment A',
    dateCreation: '2024-02-01', dateMaj: '2024-03-15',
    lines: [
      { id: 'ML001', articleBPU: '01.01', designation: 'Terrassement zone A1', ouvrage: 'Bâtiment A', sousOuvrage: 'Fondations', localisation: 'RDC', longueur: 45, largeur: 30, hauteur: 3, nombre: 1, coefficient: 1.1, unite: 'm³', quantite: 4455, isDeduction: false },
      { id: 'ML002', articleBPU: '01.01', designation: 'Terrassement zone A2', ouvrage: 'Bâtiment A', sousOuvrage: 'Fondations', localisation: 'RDC', longueur: 38, largeur: 25, hauteur: 3, nombre: 1, coefficient: 1.1, unite: 'm³', quantite: 3135, isDeduction: false },
      { id: 'ML003', articleBPU: '01.01', designation: 'Déduction massif existant', ouvrage: 'Bâtiment A', sousOuvrage: 'Fondations', localisation: 'RDC', longueur: 10, largeur: 8, hauteur: 3, nombre: 1, coefficient: 1, unite: 'm³', quantite: -240, isDeduction: true },
      { id: 'ML004', articleBPU: '01.03', designation: 'Fouilles semelles filantes axe A-F', ouvrage: 'Bâtiment A', sousOuvrage: 'Fondations', localisation: 'RDC', longueur: 180, largeur: 0.8, hauteur: 1.2, nombre: 1, coefficient: 1, unite: 'm³', quantite: 172.8, isDeduction: false },
    ]
  },
  {
    id: 'M002', numero: 2, titre: 'Fondations Bâtiment A', ouvrage: 'Bâtiment A',
    dateCreation: '2024-02-15', dateMaj: '2024-03-20',
    lines: [
      { id: 'ML005', articleBPU: '02.01', designation: 'Béton propreté sous semelles filantes', ouvrage: 'Bâtiment A', sousOuvrage: 'Fondations', localisation: 'Infra', longueur: 180, largeur: 0.9, hauteur: 0.1, nombre: 1, coefficient: 1, unite: 'm³', quantite: 16.2, isDeduction: false },
      { id: 'ML006', articleBPU: '02.02', designation: 'Semelles filantes axe A-F', ouvrage: 'Bâtiment A', sousOuvrage: 'Fondations', localisation: 'Infra', longueur: 180, largeur: 0.6, hauteur: 0.4, nombre: 1, coefficient: 1, unite: 'm³', quantite: 43.2, isDeduction: false },
      { id: 'ML007', articleBPU: '02.03', designation: 'Semelles isolées S1 (1.5×1.5×0.5)', ouvrage: 'Bâtiment A', sousOuvrage: 'Fondations', localisation: 'Infra', longueur: 1.5, largeur: 1.5, hauteur: 0.5, nombre: 24, coefficient: 1, unite: 'm³', quantite: 27, isDeduction: false },
      { id: 'ML008', articleBPU: '02.04', designation: 'Longrines 30×40', ouvrage: 'Bâtiment A', sousOuvrage: 'Fondations', localisation: 'Infra', longueur: 120, largeur: 0.3, hauteur: 0.4, nombre: 1, coefficient: 1, unite: 'm³', quantite: 14.4, isDeduction: false },
    ]
  },
  {
    id: 'M003', numero: 3, titre: 'Structure Bâtiment A — RDC', ouvrage: 'Bâtiment A',
    dateCreation: '2024-03-01', dateMaj: '2024-04-10',
    lines: [
      { id: 'ML009', articleBPU: '03.01', designation: 'Poteaux RDC 30×30 h=3.20m', ouvrage: 'Bâtiment A', sousOuvrage: 'RDC', localisation: 'RDC', longueur: 0.3, largeur: 0.3, hauteur: 3.2, nombre: 32, coefficient: 1, unite: 'm³', quantite: 9.22, isDeduction: false },
      { id: 'ML010', articleBPU: '03.02', designation: 'Poutres principales RDC 30×50', ouvrage: 'Bâtiment A', sousOuvrage: 'RDC', localisation: 'RDC', longueur: 6, largeur: 0.3, hauteur: 0.5, nombre: 18, coefficient: 1, unite: 'm³', quantite: 16.2, isDeduction: false },
      { id: 'ML011', articleBPU: '03.03', designation: 'Dalle pleine plancher haut RDC ép=20cm', ouvrage: 'Bâtiment A', sousOuvrage: 'RDC', localisation: 'RDC', longueur: 45, largeur: 30, hauteur: 0.2, nombre: 1, coefficient: 1, unite: 'm³', quantite: 270, isDeduction: false },
    ]
  },
  {
    id: 'M004', numero: 4, titre: 'Maçonnerie Bâtiment A — RDC', ouvrage: 'Bâtiment A',
    dateCreation: '2024-04-15', dateMaj: '2024-05-20',
    lines: [
      { id: 'ML012', articleBPU: '04.01', designation: 'Murs extérieurs briques 15cm RDC', ouvrage: 'Bâtiment A', sousOuvrage: 'RDC', localisation: 'RDC', longueur: 150, largeur: 0, hauteur: 3, nombre: 1, coefficient: 1, unite: 'm²', quantite: 450, isDeduction: false },
      { id: 'ML013', articleBPU: '04.01', designation: 'Déduction baies fenêtres RDC', ouvrage: 'Bâtiment A', sousOuvrage: 'RDC', localisation: 'RDC', longueur: 1.4, largeur: 0, hauteur: 1.2, nombre: 24, coefficient: 1, unite: 'm²', quantite: -40.32, isDeduction: true },
      { id: 'ML014', articleBPU: '04.02', designation: 'Cloisons intérieures briques 10cm RDC', ouvrage: 'Bâtiment A', sousOuvrage: 'RDC', localisation: 'RDC', longueur: 200, largeur: 0, hauteur: 2.8, nombre: 1, coefficient: 1, unite: 'm²', quantite: 560, isDeduction: false },
      { id: 'ML015', articleBPU: '04.02', designation: 'Déduction portes intérieures RDC', ouvrage: 'Bâtiment A', sousOuvrage: 'RDC', localisation: 'RDC', longueur: 0.9, largeur: 0, hauteur: 2.1, nombre: 30, coefficient: 1, unite: 'm²', quantite: -56.7, isDeduction: true },
    ]
  },
];

export const decomptes: Decompte[] = [
  {
    id: 'D001', numero: 1, mois: 'Mars 2024', type: 'provisoire', dateCreation: '2024-03-31',
    montantHT: 4250000, montantTTC: 5100000, status: 'paye', retenue: 425000, penalites: 0, avance: 4500000,
    items: [
      { articleCode: '01.01', designation: 'Terrassement en pleine masse', unite: 'm³', prixUnitaire: 85, qtePrecedente: 0, qteMois: 7350, qteCumulee: 7350, montantHT: 624750 },
      { articleCode: '01.02', designation: 'Remblai compacté par couches', unite: 'm³', prixUnitaire: 65, qtePrecedente: 0, qteMois: 3200, qteCumulee: 3200, montantHT: 208000 },
      { articleCode: '01.03', designation: 'Fouilles en rigole', unite: 'm³', prixUnitaire: 120, qtePrecedente: 0, qteMois: 1800, qteCumulee: 1800, montantHT: 216000 },
      { articleCode: '02.01', designation: 'Béton de propreté dosé à 150 kg/m³', unite: 'm³', prixUnitaire: 850, qtePrecedente: 0, qteMois: 280, qteCumulee: 280, montantHT: 238000 },
      { articleCode: '02.02', designation: 'Béton armé pour semelles filantes', unite: 'm³', prixUnitaire: 1500, qtePrecedente: 0, qteMois: 420, qteCumulee: 420, montantHT: 630000 },
    ]
  },
  {
    id: 'D002', numero: 2, mois: 'Juin 2024', type: 'provisoire', dateCreation: '2024-06-30',
    montantHT: 8520000, montantTTC: 10224000, status: 'paye', retenue: 852000, penalites: 0, avance: 2250000,
    items: [
      { articleCode: '02.03', designation: 'Béton armé pour semelles isolées', unite: 'm³', prixUnitaire: 1600, qtePrecedente: 0, qteMois: 240, qteCumulee: 240, montantHT: 384000 },
      { articleCode: '02.04', designation: 'Béton armé pour longrines', unite: 'm³', prixUnitaire: 1800, qtePrecedente: 0, qteMois: 180, qteCumulee: 180, montantHT: 324000 },
      { articleCode: '03.01', designation: 'Béton armé pour poteaux', unite: 'm³', prixUnitaire: 2200, qtePrecedente: 0, qteMois: 350, qteCumulee: 350, montantHT: 770000 },
      { articleCode: '03.02', designation: 'Béton armé pour poutres', unite: 'm³', prixUnitaire: 2000, qtePrecedente: 0, qteMois: 480, qteCumulee: 480, montantHT: 960000 },
      { articleCode: '03.03', designation: 'Béton armé pour dalles pleines', unite: 'm³', prixUnitaire: 1850, qtePrecedente: 0, qteMois: 1100, qteCumulee: 1100, montantHT: 2035000 },
    ]
  },
  {
    id: 'D003', numero: 3, mois: 'Septembre 2024', type: 'provisoire', dateCreation: '2024-09-30',
    montantHT: 12875000, montantTTC: 15450000, status: 'valide', retenue: 1287500, penalites: 0, avance: 1125000,
    items: [
      { articleCode: '03.04', designation: 'Béton armé pour voiles', unite: 'm³', prixUnitaire: 1900, qtePrecedente: 0, qteMois: 850, qteCumulee: 850, montantHT: 1615000 },
      { articleCode: '04.01', designation: 'Maçonnerie en briques creuses 15cm', unite: 'm²', prixUnitaire: 280, qtePrecedente: 0, qteMois: 4200, qteCumulee: 4200, montantHT: 1176000 },
      { articleCode: '04.02', designation: 'Maçonnerie en briques creuses 10cm', unite: 'm²', prixUnitaire: 220, qtePrecedente: 0, qteMois: 2800, qteCumulee: 2800, montantHT: 616000 },
      { articleCode: '05.01', designation: 'Enduit intérieur au mortier', unite: 'm²', prixUnitaire: 120, qtePrecedente: 0, qteMois: 5500, qteCumulee: 5500, montantHT: 660000 },
    ]
  },
  {
    id: 'D004', numero: 4, mois: 'Décembre 2024', type: 'provisoire', dateCreation: '2024-12-31',
    montantHT: 17580000, montantTTC: 21096000, status: 'brouillon', retenue: 1758000, penalites: 85000, avance: 562500,
    items: [
      { articleCode: '06.01', designation: 'Étanchéité multicouche terrasse', unite: 'm²', prixUnitaire: 450, qtePrecedente: 0, qteMois: 1600, qteCumulee: 1600, montantHT: 720000 },
      { articleCode: '07.01', designation: 'Carrelage sol grès cérame 60×60', unite: 'm²', prixUnitaire: 320, qtePrecedente: 0, qteMois: 3800, qteCumulee: 3800, montantHT: 1216000 },
      { articleCode: '08.01', designation: 'Menuiserie aluminium fenêtres', unite: 'U', prixUnitaire: 3500, qtePrecedente: 0, qteMois: 140, qteCumulee: 140, montantHT: 490000 },
      { articleCode: '09.01', designation: 'Peinture vinylique intérieure', unite: 'm²', prixUnitaire: 80, qtePrecedente: 0, qteMois: 8000, qteCumulee: 8000, montantHT: 640000 },
    ]
  },
];

export const ordresService: OrdreService[] = [
  { id: 'OS001', numero: 1, type: 'demarrage', date: '2024-01-15', objet: 'Ordre de service de démarrage des travaux', delaiImpact: 0 },
  { id: 'OS002', numero: 2, type: 'arret', date: '2024-04-10', objet: 'Arrêt temporaire pour fouilles archéologiques', delaiImpact: 15 },
  { id: 'OS003', numero: 3, type: 'reprise', date: '2024-04-25', objet: 'Reprise des travaux après accord des autorités', delaiImpact: 0 },
  { id: 'OS004', numero: 4, type: 'modification', date: '2024-07-01', objet: 'Modification des plans de fondation du bloc B', delaiImpact: 10 },
];

export const avenants: Avenant[] = [
  {
    id: 'AV001', numero: 1, date: '2024-06-15', objet: 'Travaux supplémentaires fondations spéciales', montantHT: 2800000, status: 'approuve',
    articles: [
      { code: '02.05', designation: 'Pieux forés Ø60', unite: 'ml', prixUnitaire: 2500, quantiteInitiale: 0, quantiteNouvelle: 450, ecart: 450 },
      { code: '02.06', designation: 'Massifs de liaison sur pieux', unite: 'm³', prixUnitaire: 2200, quantiteInitiale: 0, quantiteNouvelle: 280, ecart: 280 },
    ]
  },
  {
    id: 'AV002', numero: 2, date: '2024-09-20', objet: 'Augmentation quantités maçonnerie suite modification architecturale', montantHT: 1200000, status: 'valide',
    articles: [
      { code: '04.01', designation: 'Maçonnerie en briques creuses 15cm', unite: 'm²', prixUnitaire: 280, quantiteInitiale: 8500, quantiteNouvelle: 10200, ecart: 1700 },
      { code: '04.02', designation: 'Maçonnerie en briques creuses 10cm', unite: 'm²', prixUnitaire: 220, quantiteInitiale: 6200, quantiteNouvelle: 7800, ecart: 1600 },
    ]
  },
];

export const documents: DocType[] = [
  { id: 'DOC001', nom: 'Plan de masse — Lot A et B', type: 'plan', dateUpload: '2024-01-20', taille: '4.2 MB', version: 3, auteur: 'Atlas Ingénierie', description: 'Plan de masse complet avec implantation' },
  { id: 'DOC002', nom: 'PV de réunion de chantier N°12', type: 'pv', dateUpload: '2024-03-15', taille: '1.1 MB', version: 1, auteur: 'BET Coordination' },
  { id: 'DOC003', nom: 'PV de réunion de chantier N°13', type: 'pv', dateUpload: '2024-03-29', taille: '0.9 MB', version: 1, auteur: 'BET Coordination' },
  { id: 'DOC004', nom: 'Rapport géotechnique — LPEE Casablanca', type: 'rapport', dateUpload: '2024-01-10', taille: '8.5 MB', version: 2, auteur: 'LPEE' },
  { id: 'DOC005', nom: 'Plan béton armé RDC — BA.01', type: 'plan', dateUpload: '2024-02-05', taille: '6.3 MB', version: 4, auteur: 'Atlas Ingénierie' },
  { id: 'DOC006', nom: 'Photos avancement Mars 2024', type: 'photo', dateUpload: '2024-03-31', taille: '25.4 MB', version: 1, auteur: 'Chef de chantier' },
  { id: 'DOC007', nom: 'Plan architecture Étage type', type: 'plan', dateUpload: '2024-02-10', taille: '5.1 MB', version: 2, auteur: 'Architecte' },
  { id: 'DOC008', nom: 'Rapport mensuel Février 2024', type: 'rapport', dateUpload: '2024-02-28', taille: '3.2 MB', version: 1, auteur: 'Direction de projet' },
  { id: 'DOC009', nom: 'Photos fondations bloc A', type: 'photo', dateUpload: '2024-02-15', taille: '18.7 MB', version: 1, auteur: 'Chef de chantier' },
  { id: 'DOC010', nom: 'PV réception terrassement', type: 'pv', dateUpload: '2024-02-20', taille: '0.8 MB', version: 1, auteur: 'Maître d\'ouvrage' },
  { id: 'DOC011', nom: 'OS N°1 — Démarrage des travaux', type: 'os', dateUpload: '2024-01-15', taille: '0.5 MB', version: 1, auteur: 'Al Omrane' },
  { id: 'DOC012', nom: 'Avenant N°1 — Fondations spéciales', type: 'avenant', dateUpload: '2024-06-15', taille: '1.8 MB', version: 2, auteur: 'Al Omrane' },
];

export const etatsLieux: EtatLieu[] = [
  {
    batiment: 'Bâtiment A', niveau: 'RDC', zone: 'Zone 1',
    articles: [
      { code: '03.01', designation: 'Poteaux', unite: 'm³', quantitePrevue: 9.22, quantiteRealisee: 9.22, pourcentage: 100 },
      { code: '03.02', designation: 'Poutres', unite: 'm³', quantitePrevue: 16.2, quantiteRealisee: 16.2, pourcentage: 100 },
      { code: '03.03', designation: 'Dalle pleine', unite: 'm³', quantitePrevue: 270, quantiteRealisee: 270, pourcentage: 100 },
      { code: '04.01', designation: 'Maçonnerie 15cm', unite: 'm²', quantitePrevue: 1200, quantiteRealisee: 960, pourcentage: 80 },
      { code: '05.01', designation: 'Enduit intérieur', unite: 'm²', quantitePrevue: 2400, quantiteRealisee: 1440, pourcentage: 60 },
    ]
  },
  {
    batiment: 'Bâtiment A', niveau: '1er Étage', zone: 'Zone 1',
    articles: [
      { code: '03.01', designation: 'Poteaux', unite: 'm³', quantitePrevue: 9.22, quantiteRealisee: 9.22, pourcentage: 100 },
      { code: '03.02', designation: 'Poutres', unite: 'm³', quantitePrevue: 16.2, quantiteRealisee: 12.5, pourcentage: 77 },
      { code: '03.03', designation: 'Dalle pleine', unite: 'm³', quantitePrevue: 270, quantiteRealisee: 180, pourcentage: 67 },
      { code: '04.01', designation: 'Maçonnerie 15cm', unite: 'm²', quantitePrevue: 1200, quantiteRealisee: 480, pourcentage: 40 },
      { code: '05.01', designation: 'Enduit intérieur', unite: 'm²', quantitePrevue: 2400, quantiteRealisee: 0, pourcentage: 0 },
    ]
  },
  {
    batiment: 'Bâtiment A', niveau: '2ème Étage', zone: 'Zone 1',
    articles: [
      { code: '03.01', designation: 'Poteaux', unite: 'm³', quantitePrevue: 9.22, quantiteRealisee: 5.5, pourcentage: 60 },
      { code: '03.02', designation: 'Poutres', unite: 'm³', quantitePrevue: 16.2, quantiteRealisee: 0, pourcentage: 0 },
      { code: '03.03', designation: 'Dalle pleine', unite: 'm³', quantitePrevue: 270, quantiteRealisee: 0, pourcentage: 0 },
      { code: '04.01', designation: 'Maçonnerie 15cm', unite: 'm²', quantitePrevue: 1200, quantiteRealisee: 0, pourcentage: 0 },
      { code: '05.01', designation: 'Enduit intérieur', unite: 'm²', quantitePrevue: 2400, quantiteRealisee: 0, pourcentage: 0 },
    ]
  },
  {
    batiment: 'Bâtiment B', niveau: 'RDC', zone: 'Zone 2',
    articles: [
      { code: '03.01', designation: 'Poteaux', unite: 'm³', quantitePrevue: 8.64, quantiteRealisee: 8.64, pourcentage: 100 },
      { code: '03.02', designation: 'Poutres', unite: 'm³', quantitePrevue: 14.4, quantiteRealisee: 10.2, pourcentage: 71 },
      { code: '03.03', designation: 'Dalle pleine', unite: 'm³', quantitePrevue: 240, quantiteRealisee: 120, pourcentage: 50 },
      { code: '04.01', designation: 'Maçonnerie 15cm', unite: 'm²', quantitePrevue: 1100, quantiteRealisee: 220, pourcentage: 20 },
      { code: '05.01', designation: 'Enduit intérieur', unite: 'm²', quantitePrevue: 2200, quantiteRealisee: 0, pourcentage: 0 },
    ]
  },
  {
    batiment: 'Bâtiment B', niveau: '1er Étage', zone: 'Zone 2',
    articles: [
      { code: '03.01', designation: 'Poteaux', unite: 'm³', quantitePrevue: 8.64, quantiteRealisee: 4.32, pourcentage: 50 },
      { code: '03.02', designation: 'Poutres', unite: 'm³', quantitePrevue: 14.4, quantiteRealisee: 0, pourcentage: 0 },
      { code: '03.03', designation: 'Dalle pleine', unite: 'm³', quantitePrevue: 240, quantiteRealisee: 0, pourcentage: 0 },
      { code: '04.01', designation: 'Maçonnerie 15cm', unite: 'm²', quantitePrevue: 1100, quantiteRealisee: 0, pourcentage: 0 },
      { code: '05.01', designation: 'Enduit intérieur', unite: 'm²', quantitePrevue: 2200, quantiteRealisee: 0, pourcentage: 0 },
    ]
  },
];

export const avancementMensuel = [
  { mois: 'Jan', prevu: 5, reel: 3 },
  { mois: 'Fév', prevu: 10, reel: 8 },
  { mois: 'Mar', prevu: 16, reel: 14 },
  { mois: 'Avr', prevu: 22, reel: 19 },
  { mois: 'Mai', prevu: 28, reel: 25 },
  { mois: 'Jun', prevu: 35, reel: 32 },
  { mois: 'Jul', prevu: 40, reel: 36 },
  { mois: 'Aoû', prevu: 45, reel: 38 },
  { mois: 'Sep', prevu: 52, reel: 45 },
  { mois: 'Oct', prevu: 58, reel: 50 },
  { mois: 'Nov', prevu: 63, reel: 55 },
  { mois: 'Déc', prevu: 68, reel: 59 },
];

export const repartitionParLot = [
  { name: 'Terrassement', value: 2002500, color: '#8b5cf6' },
  { name: 'Fondations', value: 2364500, color: '#6d28d9' },
  { name: 'Structure', value: 12750000, color: '#3b82f6' },
  { name: 'Maçonnerie', value: 5424000, color: '#60a5fa' },
  { name: 'Enduits', value: 2790000, color: '#22c55e' },
  { name: 'Étanchéité', value: 2352000, color: '#f59e0b' },
  { name: 'Revêtements', value: 4312000, color: '#ef4444' },
  { name: 'Menuiserie', value: 2390000, color: '#ec4899' },
  { name: 'Peinture', value: 2420000, color: '#14b8a6' },
  { name: 'Plomberie', value: 3360000, color: '#f97316' },
  { name: 'Électricité', value: 3840000, color: '#a855f7' },
  { name: 'VRD', value: 3200000, color: '#06b6d4' },
];

export const depensesMensuelles = [
  { mois: 'Jan', montant: 0 },
  { mois: 'Fév', montant: 850000 },
  { mois: 'Mar', montant: 1920000 },
  { mois: 'Avr', montant: 2400000 },
  { mois: 'Mai', montant: 3100000 },
  { mois: 'Jun', montant: 4270000 },
  { mois: 'Jul', montant: 3800000 },
  { mois: 'Aoû', montant: 2100000 },
  { mois: 'Sep', montant: 4355000 },
  { mois: 'Oct', montant: 3900000 },
  { mois: 'Nov', montant: 4200000 },
  { mois: 'Déc', montant: 4705000 },
];
