import type { AttachmentSummary, MeasurementSheet, MeasurementLine } from '../types';

export const defaultAttachmentSheets: MeasurementSheet[] = [
  {
    id: 'SHEET-001',
    projectId: 'P001',
    attachmentId: 'ATT-2024-03',
    title: 'Terrassement Bloc A — Zone Ouest',
    location: 'Bloc A / RDC',
    createdAt: '2024-03-10'
  },
  {
    id: 'SHEET-002',
    projectId: 'P001',
    attachmentId: 'ATT-2024-03',
    title: 'Fondations Bloc A — Semelles',
    location: 'Bloc A / Infra',
    createdAt: '2024-03-20'
  },
  {
    id: 'SHEET-003',
    projectId: 'P001',
    attachmentId: 'ATT-2024-06',
    title: 'Structure RDC — Poteaux & Poutres',
    location: 'Bloc A / RDC',
    createdAt: '2024-06-12'
  }
];

export const defaultMeasurementLines: MeasurementLine[] = [
  {
    id: 'LINE-001',
    sheetId: 'SHEET-001',
    bpuItemId: '01.01',
    description: 'Terrassement zone A1',
    longueur: 45,
    largeur: 30,
    hauteur: 3,
    nombre: 1,
    coefficient: 1.1,
    unite: 'm³',
    isDeduction: false,
    quantity: 4455
  },
  {
    id: 'LINE-002',
    sheetId: 'SHEET-001',
    bpuItemId: '01.01',
    description: 'Terrassement zone A2',
    longueur: 38,
    largeur: 25,
    hauteur: 3,
    nombre: 1,
    coefficient: 1.1,
    unite: 'm³',
    isDeduction: false,
    quantity: 3135
  },
  {
    id: 'LINE-003',
    sheetId: 'SHEET-001',
    bpuItemId: '01.01',
    description: 'Déduction massif existant',
    longueur: 10,
    largeur: 8,
    hauteur: 3,
    nombre: 1,
    coefficient: 1,
    unite: 'm³',
    isDeduction: true,
    quantity: -240
  },
  {
    id: 'LINE-004',
    sheetId: 'SHEET-002',
    bpuItemId: '02.02',
    description: 'Semelles filantes axe A-F',
    longueur: 180,
    largeur: 0.6,
    hauteur: 0.4,
    nombre: 1,
    coefficient: 1,
    unite: 'm³',
    isDeduction: false,
    quantity: 43.2
  },
  {
    id: 'LINE-005',
    sheetId: 'SHEET-002',
    bpuItemId: '02.03',
    description: 'Semelles isolées S1 (1.5×1.5×0.5)',
    longueur: 1.5,
    largeur: 1.5,
    hauteur: 0.5,
    nombre: 24,
    coefficient: 1,
    unite: 'm³',
    isDeduction: false,
    quantity: 27
  },
  {
    id: 'LINE-006',
    sheetId: 'SHEET-003',
    bpuItemId: '03.01',
    description: 'Poteaux RDC 30×30 h=3.20m',
    longueur: 0.3,
    largeur: 0.3,
    hauteur: 3.2,
    nombre: 32,
    coefficient: 1,
    unite: 'm³',
    isDeduction: false,
    quantity: 9.22
  }
];

export const defaultAttachments: AttachmentSummary[] = [
  {
    id: 'ATT-2024-03',
    projectId: 'P001',
    month: 'ATT-01/2024',
    status: 'validated',
    createdAt: '2024-03-31'
  },
  {
    id: 'ATT-2024-06',
    projectId: 'P001',
    month: 'ATT-02/2024',
    status: 'draft',
    createdAt: '2024-06-30'
  }
];
