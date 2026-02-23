import { useMemo, useState } from 'react';
import {
  Plus,
  CheckCircle2,
  Calendar,
  FileCheck,
  Lock,
  Receipt,
  AlertTriangle
} from 'lucide-react';
import { useMeasurements } from '../../contexts/MeasurementContext';
import { bpuItems, currentProject } from '../../data/mockData';
import { formatCurrency, formatNumber, formatDate } from '../../utils/format';
import { cn } from '../../utils/cn';

export const AttachementModule = () => {
  const {
    attachments,
    measurementLines,
    sheets,
    createAttachment,
    updateAttachment,
    deleteAttachment,
    validateAttachment,
    createSheet,
    getAttachmentLines,
    createInvoiceFromAttachment
  } = useMeasurements();

  const [selectedAttachmentId, setSelectedAttachmentId] = useState<string | null>(attachments[0]?.id || null);
  const [newMonth, setNewMonth] = useState('ATT-03/2024');
  const [delayDays, setDelayDays] = useState(0);
  const [showSheetModal, setShowSheetModal] = useState(false);
  const [newSheet, setNewSheet] = useState({ title: '', location: '' });
  const [editMonth, setEditMonth] = useState('');
  const [editingMonth, setEditingMonth] = useState(false);

  const selectedAttachment = attachments.find((att) => att.id === selectedAttachmentId) || null;
  const attachmentLines = selectedAttachment ? getAttachmentLines(selectedAttachment.id, bpuItems) : [];

  const canValidate = selectedAttachment && selectedAttachment.status === 'draft';
  const hasMeasurements = useMemo(() => {
    if (!selectedAttachment) return false;
    const sheetIds = sheets.filter((sheet) => sheet.attachmentId === selectedAttachment.id).map((sheet) => sheet.id);
    return measurementLines.some((line) => sheetIds.includes(line.sheetId));
  }, [measurementLines, selectedAttachment, sheets]);

  const totals = useMemo(() => {
    const totalMonth = attachmentLines.reduce((sum, line) => sum + line.qteMois, 0);
    const totalCumule = attachmentLines.reduce((sum, line) => sum + line.qteCumulee, 0);
    const totalMontant = attachmentLines.reduce((sum, line) => sum + line.montantHT, 0);
    return { totalMonth, totalCumule, totalMontant };
  }, [attachmentLines]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Attachements (Agrégation)</h2>
          <p className="text-sm text-gray-500 mt-1">Agrégation automatique des mesures validées par mois</p>
        </div>
        <div className="flex gap-2">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2">
            <Calendar size={16} className="text-gray-400" />
            <input
              type="month"
              value={newMonth}
              onChange={(e) => setNewMonth(e.target.value)}
              className="text-sm bg-transparent outline-none"
            />
          </div>
          <button
            onClick={() => {
              const newId = createAttachment(newMonth);
              setSelectedAttachmentId(newId);
            }}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white px-4 py-2.5 rounded-xl shadow-md shadow-violet-200 text-sm font-semibold"
          >
            <Plus size={16} />
            Nouveau Attachement
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold uppercase">Attachements</p>
          <p className="text-2xl font-black text-gray-900 mt-2">{attachments.length}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold uppercase">Quantité du mois</p>
          <p className="text-2xl font-black text-blue-600 mt-2">{formatNumber(totals.totalMonth)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold uppercase">Quantité cumulée</p>
          <p className="text-2xl font-black text-gray-900 mt-2">{formatNumber(totals.totalCumule)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold uppercase">Montant HT</p>
          <p className="text-2xl font-black text-violet-700 mt-2">{formatCurrency(totals.totalMontant)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <FileCheck size={16} className="text-violet-500" />
                Liste des Attachements
              </h3>
            </div>
            <div className="divide-y divide-gray-50">
              {attachments.map((att) => (
                <button
                  key={att.id}
                  onClick={() => setSelectedAttachmentId(att.id)}
                  className={cn(
                    'w-full text-left p-4 hover:bg-gray-50 transition-colors',
                    selectedAttachmentId === att.id && 'bg-violet-50 border-l-4 border-violet-500'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-gray-900">{att.month}</span>
                    <span className={cn(
                      'text-[10px] font-semibold px-2 py-0.5 rounded-full',
                      att.status === 'validated' ? 'bg-green-50 text-green-600' :
                      att.status === 'invoiced' ? 'bg-blue-50 text-blue-600' :
                      'bg-amber-50 text-amber-600'
                    )}>
                      {att.status === 'validated' ? 'Validé' : att.status === 'invoiced' ? 'Facturé' : 'Brouillon'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Créé le {formatDate(att.createdAt)}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditMonth(att.month);
                        setSelectedAttachmentId(att.id);
                        setEditingMonth(true);
                      }}
                      className="text-[10px] font-semibold px-2 py-1 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
                    >
                      Modifier
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (att.status !== 'draft') return;
                        deleteAttachment(att.id);
                        if (selectedAttachmentId === att.id) {
                          setSelectedAttachmentId(attachments[0]?.id || null);
                        }
                      }}
                      className={cn(
                        'text-[10px] font-semibold px-2 py-1 rounded-full',
                        att.status === 'draft' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      )}
                    >
                      Supprimer
                    </button>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="xl:col-span-3">
          {selectedAttachment ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Attachement {selectedAttachment.month}</h3>
                    <p className="text-xs text-gray-500 mt-1">Marché: {currentProject.name}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setEditMonth(selectedAttachment.month);
                        setEditingMonth(true);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                    >
                      <Calendar size={16} />
                      Modifier période
                    </button>
                    <button
                      onClick={() => {
                        if (selectedAttachment.status !== 'draft') return;
                        deleteAttachment(selectedAttachment.id);
                        setSelectedAttachmentId(attachments[0]?.id || null);
                      }}
                      disabled={selectedAttachment.status !== 'draft'}
                      className={cn(
                        'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold',
                        selectedAttachment.status === 'draft'
                          ? 'bg-white border border-red-200 text-red-600 hover:bg-red-50'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      )}
                    >
                      <AlertTriangle size={16} />
                      Supprimer
                    </button>
                    <button
                      onClick={() => setShowSheetModal(true)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-violet-200 text-violet-600 hover:bg-violet-50"
                    >
                      <Plus size={16} />
                      Nouvelle Feuille
                    </button>
                    <button
                      disabled={!canValidate || !hasMeasurements}
                      onClick={() => validateAttachment(selectedAttachment.id)}
                      className={cn(
                        'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold',
                        canValidate && hasMeasurements
                          ? 'bg-green-600 text-white hover:bg-green-700'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      )}
                    >
                      <CheckCircle2 size={16} />
                      Valider
                    </button>
                    <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2">
                      <AlertTriangle size={14} className="text-amber-500" />
                      <input
                        type="number"
                        min={0}
                        value={delayDays}
                        onChange={(e) => setDelayDays(Number(e.target.value))}
                        className="w-16 text-sm bg-transparent outline-none"
                      />
                      <span className="text-xs text-gray-500">j retard</span>
                    </div>
                    <button
                      disabled={selectedAttachment.status !== 'validated'}
                      onClick={() => createInvoiceFromAttachment(selectedAttachment.id, delayDays)}
                      className={cn(
                        'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold',
                        selectedAttachment.status === 'validated'
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      )}
                    >
                      <Receipt size={16} />
                      Générer Décompte
                    </button>
                  </div>
                </div>
                {!hasMeasurements && (
                  <p className="text-xs text-amber-600 mt-3">
                    Aucune feuille de métré contenant des lignes pour cet attachement.
                  </p>
                )}
                {selectedAttachment.status !== 'draft' && (
                  <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                    <Lock size={12} /> Cet attachement est verrouillé ({selectedAttachment.status}).
                  </div>
                )}
              </div>

              <div className="border-t border-gray-100">
                <div className="px-6 py-4 bg-gray-50/60 border-b border-gray-100">
                  <h4 className="text-sm font-semibold text-gray-700">Feuilles de métré associées</h4>
                  <p className="text-xs text-gray-400 mt-1">Ces feuilles appartiennent à l'attachement et servent au calcul.</p>
                </div>
                <div className="divide-y divide-gray-50">
                  {sheets.filter((sheet) => sheet.attachmentId === selectedAttachment.id).map((sheet) => (
                    <div key={sheet.id} className="px-6 py-3 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{sheet.title}</p>
                        <p className="text-xs text-gray-500">{sheet.location} • Créée le {formatDate(sheet.createdAt)}</p>
                      </div>
                      <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-blue-50 text-blue-600">{sheet.id}</span>
                    </div>
                  ))}
                  {sheets.filter((sheet) => sheet.attachmentId === selectedAttachment.id).length === 0 && (
                    <div className="px-6 py-4 text-sm text-gray-500">Aucune feuille liée à cet attachement.</div>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50/50 border-b border-gray-100">
                      <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Code</th>
                      <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Désignation</th>
                      <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Unité</th>
                      <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Qté Préc.</th>
                      <th className="py-3 px-4 text-right text-xs font-semibold text-blue-600 uppercase">Qté Mois</th>
                      <th className="py-3 px-4 text-right text-xs font-semibold text-gray-700 uppercase">Qté Cum.</th>
                      <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Montant HT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attachmentLines.map((line) => (
                      <tr key={line.articleCode} className="border-b border-gray-50">
                        <td className="py-3 px-4">
                          <span className="font-mono text-xs font-semibold text-violet-600 bg-violet-50 px-2 py-0.5 rounded">
                            {line.articleCode}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-gray-800 font-medium">{line.designation}</td>
                        <td className="py-3 px-4 text-center">
                          <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{line.unite}</span>
                        </td>
                        <td className="py-3 px-4 text-right text-gray-500">{formatNumber(line.qtePrecedente)}</td>
                        <td className="py-3 px-4 text-right font-bold text-blue-600">{formatNumber(line.qteMois)}</td>
                        <td className="py-3 px-4 text-right font-bold text-gray-900">{formatNumber(line.qteCumulee)}</td>
                        <td className="py-3 px-4 text-right font-bold text-violet-700">{formatNumber(line.montantHT)} DH</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center h-80">
              <p className="text-gray-500">Sélectionnez un attachement</p>
            </div>
          )}
        </div>
      </div>

      {editingMonth && selectedAttachment && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">Modifier la période</h3>
              <button onClick={() => setEditingMonth(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <Lock size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Période de l'attachement</label>
                <input
                  type="text"
                  value={editMonth}
                  onChange={(e) => setEditMonth(e.target.value)}
                  placeholder="ATT-03/2024"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
                <p className="text-[10px] text-gray-400 mt-1">Ex: ATT-03/2024</p>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setEditingMonth(false)}
                  className="px-4 py-2.5 rounded-xl text-sm bg-gray-100 text-gray-600"
                >
                  Annuler
                </button>
                <button
                  onClick={() => {
                    if (!editMonth.trim()) return;
                    updateAttachment(selectedAttachment.id, { month: editMonth.trim() });
                    setEditingMonth(false);
                  }}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-blue-600 text-white"
                >
                  Enregistrer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showSheetModal && selectedAttachment && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">Nouvelle feuille de métré</h3>
              <button onClick={() => setShowSheetModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <Lock size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Titre de la feuille</label>
                <input
                  type="text"
                  value={newSheet.title}
                  onChange={(e) => setNewSheet({ ...newSheet, title: e.target.value })}
                  placeholder="Ex: Voiles RDC — Bloc A"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Localisation</label>
                <input
                  type="text"
                  value={newSheet.location}
                  onChange={(e) => setNewSheet({ ...newSheet, location: e.target.value })}
                  placeholder="Ex: Bloc A / RDC"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowSheetModal(false)}
                  className="px-4 py-2.5 rounded-xl text-sm bg-gray-100 text-gray-600"
                >
                  Annuler
                </button>
                <button
                  onClick={() => {
                    if (!newSheet.title || !newSheet.location) return;
                    createSheet(selectedAttachment.id, newSheet.title, newSheet.location);
                    setNewSheet({ title: '', location: '' });
                    setShowSheetModal(false);
                  }}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-blue-600 text-white"
                >
                  Créer la feuille
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
