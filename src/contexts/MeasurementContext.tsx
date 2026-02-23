import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';
import type { AttachmentSummary, Decompte, DecompteItem, BPUItem, MeasurementSheet, MeasurementLine } from '../types';
import { defaultMeasurementLines, defaultAttachments, defaultAttachmentSheets } from '../data/measurementsData';
import { currentProject, bpuItems as defaultBpuItems } from '../data/mockData';

interface MeasurementContextValue {
  measurementLines: MeasurementLine[];
  attachments: AttachmentSummary[];
  sheets: MeasurementSheet[];
  invoices: Decompte[];
  createMeasurementLine: (line: Omit<MeasurementLine, 'id' | 'quantity'>) => void;
  updateMeasurementLine: (id: string, updates: Partial<MeasurementLine>) => void;
  deleteMeasurementLine: (id: string) => void;
  createAttachment: (reference: string, createdAt?: string) => string;
  updateAttachment: (id: string, updates: Partial<AttachmentSummary>) => void;
  deleteAttachment: (id: string) => void;
  validateAttachment: (id: string) => void;
  markAttachmentInvoiced: (id: string) => void;
  createSheet: (attachmentId: string, title: string, location: string) => void;
  deleteSheet: (sheetId: string) => void;
  getAttachmentLines: (attachmentId: string, bpuItems?: BPUItem[]) => DecompteItem[];
  createInvoiceFromAttachment: (attachmentId: string, delayDays?: number) => string | null;
  updateInvoiceStatus: (invoiceId: string, status: Decompte['status']) => void;
  deleteInvoice: (invoiceId: string) => void;
}

const MeasurementContext = createContext<MeasurementContextValue | undefined>(undefined);

export function useMeasurements() {
  const context = useContext(MeasurementContext);
  if (!context) {
    throw new Error('useMeasurements must be used within MeasurementProvider');
  }
  return context;
}

const calculateLineQuantity = (line: Omit<MeasurementLine, 'id' | 'quantity'> | MeasurementLine) => {
  const base = line.nombre * line.longueur * line.largeur * line.hauteur * line.coefficient;
  return line.isDeduction ? -Math.abs(base) : base;
};

export function MeasurementProvider({ children }: { children: ReactNode }) {
  const [measurementLines, setMeasurementLines] = usePersistentState<MeasurementLine[]>('app_measurements', defaultMeasurementLines);
  const [attachments, setAttachments] = usePersistentState<AttachmentSummary[]>('app_attachments', defaultAttachments);
  const [sheets, setSheets] = usePersistentState<MeasurementSheet[]>('app_sheets', defaultAttachmentSheets);
  const [invoices, setInvoices] = usePersistentState<Decompte[]>('app_invoices', []);

  const createMeasurementLine = (line: Omit<MeasurementLine, 'id' | 'quantity'>) => {
    const quantity = calculateLineQuantity(line);
    setMeasurementLines((prev) => [
      ...prev,
      {
        ...line,
        id: `LINE-${Date.now()}`,
        quantity
      }
    ]);
  };

  const updateMeasurementLine = (id: string, updates: Partial<MeasurementLine>) => {
    setMeasurementLines((prev) =>
      prev.map((line) => {
        if (line.id !== id) return line;
        const next = { ...line, ...updates } as MeasurementLine;
        return { ...next, quantity: calculateLineQuantity(next) };
      })
    );
  };

  const deleteMeasurementLine = (id: string) => {
    setMeasurementLines((prev) => prev.filter((line) => line.id !== id));
  };

  const createAttachment = (reference: string, createdAt?: string) => {
    const attId = `ATT-${Date.now()}`;
    setAttachments((prev) => {
      if (prev.find((att) => att.month === reference)) return prev;
      return [
        ...prev,
        {
          id: attId,
          projectId: currentProject.id,
          month: reference,
          status: 'draft',
          createdAt: createdAt || new Date().toISOString().split('T')[0]
        }
      ];
    });
    return attId;
  };

  const createSheet = (attachmentId: string, title: string, location: string) => {
    setSheets((prev) => [
      ...prev,
      {
        id: `SHEET-${Date.now()}`,
        projectId: currentProject.id,
        attachmentId,
        title,
        location,
        createdAt: new Date().toISOString().split('T')[0]
      }
    ]);
  };

  const deleteSheet = (sheetId: string) => {
    setSheets((prev) => prev.filter((sheet) => sheet.id !== sheetId));
    setMeasurementLines((prev) => prev.filter((line) => line.sheetId !== sheetId));
  };

  const updateAttachment = (id: string, updates: Partial<AttachmentSummary>) => {
    setAttachments((prev) => prev.map((att) => (att.id === id ? { ...att, ...updates } : att)));
  };

  const deleteAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((att) => att.id !== id));
    const sheetIds = sheets.filter((sheet) => sheet.attachmentId === id).map((sheet) => sheet.id);
    setSheets((prev) => prev.filter((sheet) => sheet.attachmentId !== id));
    setMeasurementLines((prev) => prev.filter((line) => !sheetIds.includes(line.sheetId)));
  };

  const validateAttachment = (id: string) => {
    const target = attachments.find((att) => att.id === id);
    if (!target) return;

    const attachmentSheetIds = sheets.filter((sheet) => sheet.attachmentId === id).map((sheet) => sheet.id);
    const hasLines = measurementLines.some((line) => attachmentSheetIds.includes(line.sheetId));

    if (!hasLines) return;

    setAttachments((prev) =>
      prev.map((att) => (att.id === id ? { ...att, status: 'validated' } : att))
    );
  };

  const markAttachmentInvoiced = (id: string) => {
    setAttachments((prev) =>
      prev.map((att) => (att.id === id ? { ...att, status: 'invoiced' } : att))
    );
  };

  const getAttachmentLines = (attachmentId: string, bpuItems: BPUItem[] = defaultBpuItems): DecompteItem[] => {
    const attachment = attachments.find((att) => att.id === attachmentId);
    if (!attachment) return [];

    const attachmentSheets = sheets.filter((sheet) => sheet.attachmentId === attachmentId).map((sheet) => sheet.id);
    const currentLines = measurementLines.filter((line) => attachmentSheets.includes(line.sheetId));

    const grouped: Record<string, number> = {};
    currentLines.forEach((line) => {
      grouped[line.bpuItemId] = (grouped[line.bpuItemId] || 0) + line.quantity;
    });

    const previousAttachmentIds = attachments
      .filter((att) => att.projectId === attachment.projectId && att.createdAt < attachment.createdAt)
      .map((att) => att.id);

    const previousSheetIds = sheets
      .filter((sheet) => previousAttachmentIds.includes(sheet.attachmentId))
      .map((sheet) => sheet.id);

    const previousLines = measurementLines.filter((line) => previousSheetIds.includes(line.sheetId));

    const previousGrouped: Record<string, number> = {};
    previousLines.forEach((line) => {
      previousGrouped[line.bpuItemId] = (previousGrouped[line.bpuItemId] || 0) + line.quantity;
    });

    return Object.entries(grouped).map(([bpuItemId, qteMois]) => {
      const bpuItem = bpuItems.find((item) => item.code === bpuItemId);
      const qtePrecedente = previousGrouped[bpuItemId] || 0;
      const qteCumulee = qtePrecedente + qteMois;
      const prixUnitaire = bpuItem?.prixUnitaire || 0;

      return {
        articleCode: bpuItemId,
        designation: bpuItem?.designation || 'Article inconnu',
        unite: bpuItem?.unite || '-',
        prixUnitaire,
        qtePrecedente,
        qteMois,
        qteCumulee,
        montantHT: qteCumulee * prixUnitaire
      };
    });
  };

  const createInvoiceFromAttachment = (attachmentId: string, delayDays = 0) => {
    const attachment = attachments.find((att) => att.id === attachmentId);
    if (!attachment || attachment.status !== 'validated') return null;

    const items = getAttachmentLines(attachmentId, defaultBpuItems);
    if (items.length === 0) return null;

    const montantHT = items.reduce((sum, item) => sum + item.montantHT, 0);
    const montantTTC = montantHT * (1 + currentProject.tva / 100);
    const retenue = montantTTC * 0.1;
    const penalites = delayDays > 0 ? montantTTC * 0.001 * delayDays : 0;

    const newInvoice: Decompte = {
      id: `INV-${Date.now()}`,
      numero: invoices.length + 1,
      mois: attachment.month,
      type: 'provisoire',
      dateCreation: new Date().toISOString().split('T')[0],
      montantHT,
      montantTTC,
      status: 'brouillon',
      items,
      retenue,
      penalites,
      avance: 0
    };

    setInvoices((prev) => [...prev, newInvoice]);
    markAttachmentInvoiced(attachmentId);
    return newInvoice.id;
  };

  const updateInvoiceStatus = (invoiceId: string, status: Decompte['status']) => {
    setInvoices((prev) => prev.map((inv) => (inv.id === invoiceId ? { ...inv, status } : inv)));
  };

  const deleteInvoice = (invoiceId: string) => {
    setInvoices((prev) => prev.filter((inv) => inv.id !== invoiceId));
  };

  const value = useMemo(
    () => ({
      measurementLines,
      attachments,
      sheets,
      invoices,
      createMeasurementLine,
      updateMeasurementLine,
      deleteMeasurementLine,
      createAttachment,
      updateAttachment,
      deleteAttachment,
      validateAttachment,
      markAttachmentInvoiced,
      createSheet,
      deleteSheet,
      getAttachmentLines,
      createInvoiceFromAttachment,
      updateInvoiceStatus,
      deleteInvoice
    }),
    [measurementLines, attachments, sheets, invoices]
  );

  return (
    <MeasurementContext.Provider value={value}>
      {children}
    </MeasurementContext.Provider>
  );
}
