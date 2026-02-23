import { useMemo, useState } from 'react';
import { Plus, Receipt, AlertTriangle, Lock, Trash2, CheckCircle2, CircleDot } from 'lucide-react';
import { useMeasurements } from '../contexts/MeasurementContext';
import { formatCurrency, formatNumber, formatDate, numberToWordsFr } from '../utils/format';
import { cn } from '../utils/cn';

export function DecomptesModule() {
  const { attachments, invoices, createInvoiceFromAttachment, updateInvoiceStatus, deleteInvoice } = useMeasurements();
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(invoices[0]?.id || null);
  const [selectedAttachmentId, setSelectedAttachmentId] = useState<string>(attachments.find(a => a.status === 'validated')?.id || '');
  const [delayDays, setDelayDays] = useState(0);

  const currentInvoice = invoices.find((inv) => inv.id === selectedInvoiceId) || null;

  const totals = useMemo(() => {
    const totalFacture = invoices.reduce((sum, inv) => sum + inv.montantTTC, 0);
    const totalRetenue = invoices.reduce((sum, inv) => sum + inv.retenue, 0);
    const totalPenalites = invoices.reduce((sum, inv) => sum + inv.penalites, 0);
    return { totalFacture, totalRetenue, totalPenalites };
  }, [invoices]);

  const netAPayer = currentInvoice
    ? currentInvoice.montantTTC - currentInvoice.retenue - currentInvoice.penalites - currentInvoice.avance
    : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Décomptes (Facturation)</h2>
          <p className="text-sm text-gray-500 mt-1">Génération à partir d'attachements validés</p>
        </div>
        <div className="flex gap-2">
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
          <select
            value={selectedAttachmentId}
            onChange={(e) => setSelectedAttachmentId(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
          >
            <option value="">Sélectionner un attachement validé</option>
            {attachments.filter(a => a.status === 'validated').map(att => (
              <option key={att.id} value={att.id}>{att.month}</option>
            ))}
          </select>
          <button
            onClick={() => {
              if (!selectedAttachmentId) return;
              createInvoiceFromAttachment(selectedAttachmentId, delayDays);
              const newest = invoices[invoices.length - 1];
              if (newest) setSelectedInvoiceId(newest.id);
            }}
            disabled={!selectedAttachmentId}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold',
              selectedAttachmentId ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-200' : 'bg-gray-100 text-gray-400'
            )}
          >
            <Plus size={16} />
            Générer Décompte
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold uppercase">Total facturé TTC</p>
          <p className="text-2xl font-black text-gray-900 mt-2">{formatCurrency(totals.totalFacture)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold uppercase">Retenue garantie</p>
          <p className="text-2xl font-black text-amber-600 mt-2">{formatCurrency(totals.totalRetenue)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold uppercase">Pénalités</p>
          <p className="text-2xl font-black text-red-600 mt-2">{formatCurrency(totals.totalPenalites)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Receipt size={16} className="text-violet-500" /> Décomptes
              </h3>
            </div>
            <div className="divide-y divide-gray-50">
              {invoices.map((inv) => (
                <div
                  key={inv.id}
                  className={cn(
                    'p-4 border-b border-gray-50 last:border-0',
                    selectedInvoiceId === inv.id && 'bg-violet-50 border-l-4 border-violet-500'
                  )}
                >
                  <button
                    onClick={() => setSelectedInvoiceId(inv.id)}
                    className="w-full text-left"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-gray-900">DC-{String(inv.numero).padStart(2, '0')}</span>
                      <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full',
                        inv.status === 'paye' ? 'bg-green-50 text-green-600' :
                        inv.status === 'valide' ? 'bg-blue-50 text-blue-600' :
                        'bg-amber-50 text-amber-600'
                      )}>
                        {inv.status === 'paye' ? 'Payé' : inv.status === 'valide' ? 'Validé' : 'Brouillon'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{inv.mois}</p>
                    <p className="text-xs text-violet-600 font-semibold mt-1">{formatNumber(inv.montantTTC)} DH</p>
                  </button>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <button
                      onClick={() => updateInvoiceStatus(inv.id, 'valide')}
                      className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full bg-blue-50 text-blue-600"
                    >
                      <CheckCircle2 size={12} /> Valider
                    </button>
                    <button
                      onClick={() => updateInvoiceStatus(inv.id, 'paye')}
                      className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full bg-green-50 text-green-600"
                    >
                      <CircleDot size={12} /> Marquer payé
                    </button>
                    <button
                      onClick={() => deleteInvoice(inv.id)}
                      className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full bg-red-50 text-red-600"
                    >
                      <Trash2 size={12} /> Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="xl:col-span-3">
          {currentInvoice ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Décompte N° {currentInvoice.numero}</h3>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <span className="text-xs text-gray-500">Créé le {formatDate(currentInvoice.dateCreation)}</span>
                      <span className="text-xs text-gray-500">Période: {currentInvoice.mois}</span>
                    </div>
                  </div>
                  <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full',
                    currentInvoice.status === 'paye' ? 'bg-green-50 text-green-600' :
                    currentInvoice.status === 'valide' ? 'bg-blue-50 text-blue-600' :
                    'bg-amber-50 text-amber-600'
                  )}>
                    {currentInvoice.status === 'paye' ? 'Payé' : currentInvoice.status === 'valide' ? 'Validé' : 'Brouillon'}
                  </span>
                </div>
                <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                  <Lock size={12} /> Décompte snapshot — TVA 20%, Retenue 10%, Pénalité 1/1000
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
                      <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Qté Mois</th>
                      <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Qté Cum.</th>
                      <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Montant HT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentInvoice.items.map((item, idx) => (
                      <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50/50">
                        <td className="py-3 px-4">
                          <span className="font-mono text-xs font-semibold text-violet-600 bg-violet-50 px-2 py-0.5 rounded">{item.articleCode}</span>
                        </td>
                        <td className="py-3 px-4 text-gray-800 font-medium">{item.designation}</td>
                        <td className="py-3 px-4 text-center">
                          <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{item.unite}</span>
                        </td>
                        <td className="py-3 px-4 text-right text-gray-500">{formatNumber(item.qtePrecedente)}</td>
                        <td className="py-3 px-4 text-right font-semibold text-green-600">{formatNumber(item.qteMois)}</td>
                        <td className="py-3 px-4 text-right font-bold text-gray-900">{formatNumber(item.qteCumulee)}</td>
                        <td className="py-3 px-4 text-right font-bold text-gray-900">{formatNumber(item.montantHT)} DH</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-gray-200 bg-gradient-to-b from-gray-50 to-white">
                <div className="max-w-lg ml-auto p-6 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Montant des travaux HT</span>
                    <span className="font-semibold text-gray-900">{formatNumber(currentInvoice.montantHT)} DH</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">TVA (20%)</span>
                    <span className="font-medium text-gray-700">{formatNumber(currentInvoice.montantTTC - currentInvoice.montantHT)} DH</span>
                  </div>
                  <div className="flex justify-between text-sm border-t border-gray-200 pt-2">
                    <span className="font-semibold text-gray-700">Montant TTC</span>
                    <span className="font-bold text-gray-900">{formatNumber(currentInvoice.montantTTC)} DH</span>
                  </div>
                  <div className="flex justify-between text-sm text-amber-600">
                    <span>Retenue de garantie (10%)</span>
                    <span className="font-medium">- {formatNumber(currentInvoice.retenue)} DH</span>
                  </div>
                  {currentInvoice.penalites > 0 && (
                    <div className="flex justify-between text-sm text-red-600">
                      <span>Pénalités de retard</span>
                      <span className="font-medium">- {formatNumber(currentInvoice.penalites)} DH</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base border-t-2 border-violet-200 pt-3 mt-2">
                    <span className="font-bold text-violet-700 uppercase text-sm tracking-wider">Net à payer</span>
                    <span className="font-black text-xl text-violet-700">{formatNumber(netAPayer)} DH</span>
                  </div>
                  <p className="text-[10px] text-gray-400 italic text-right mt-1">
                    Arrêté le présent décompte à la somme de : {numberToWordsFr(Math.round(netAPayer))}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center h-80">
              <p className="text-gray-500">Aucun décompte généré</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
