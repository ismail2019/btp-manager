import React, { useMemo, useState } from 'react';
import { Plus, Search, X, FileSpreadsheet, Trash2 } from 'lucide-react';
import { bpuItems } from '../data/mockData';
import { formatNumber } from '../utils/format';
import { cn } from '../utils/cn';
import { useMeasurements } from '../contexts/MeasurementContext';
import type { MeasurementLine } from '../types';

export function MetreModule() {
  const { measurementLines, attachments, sheets, createMeasurementLine, updateMeasurementLine, deleteMeasurementLine, deleteSheet } = useMeasurements();
  const [showCreate, setShowCreate] = useState(false);
  const [filters, setFilters] = useState({ search: '' });
  const [selectedAttachment, setSelectedAttachment] = useState(attachments[0]?.id || '');
  const [selectedSheet, setSelectedSheet] = useState(sheets[0]?.id || '');
  const [newLine, setNewLine] = useState({
    bpuItemId: bpuItems[0]?.code || '',
    description: '',
    longueur: 0,
    largeur: 0,
    hauteur: 0,
    nombre: 1,
    coefficient: 1,
    unite: 'm³',
    isDeduction: false
  });

  const filteredSheets = sheets.filter((sheet) => sheet.attachmentId === selectedAttachment);

  const filteredLines = useMemo(() => {
    const query = filters.search.toLowerCase();
    return measurementLines.filter((line) => {
      if (selectedSheet && line.sheetId !== selectedSheet) return false;
      const bpu = bpuItems.find((i) => i.code === line.bpuItemId);
      const label = `${line.bpuItemId} ${bpu?.designation || ''} ${line.description}`.toLowerCase();
      return label.includes(query);
    });
  }, [measurementLines, filters.search, selectedSheet]);

  const groupedLines = useMemo(() => {
    return filteredLines.reduce<Record<string, MeasurementLine[]>>((acc, line) => {
      acc[line.bpuItemId] = acc[line.bpuItemId] || [];
      acc[line.bpuItemId].push(line);
      return acc;
    }, {});
  }, [filteredLines]);

  const totals = useMemo(() => {
    const totalQty = filteredLines.reduce((acc, line) => acc + line.quantity, 0);
    return { totalQty };
  }, [filteredLines]);

  const handleCreate = () => {
    if (!selectedSheet || !newLine.bpuItemId) return;
    createMeasurementLine({
      sheetId: selectedSheet,
      bpuItemId: newLine.bpuItemId,
      description: newLine.description,
      longueur: newLine.longueur,
      largeur: newLine.largeur,
      hauteur: newLine.hauteur,
      nombre: newLine.nombre,
      coefficient: newLine.coefficient,
      unite: newLine.unite,
      isDeduction: newLine.isDeduction
    });
    setShowCreate(false);
    setNewLine({
      bpuItemId: bpuItems[0]?.code || '',
      description: '',
      longueur: 0,
      largeur: 0,
      hauteur: 0,
      nombre: 1,
      coefficient: 1,
      unite: 'm³',
      isDeduction: false
    });
  };

  const updateLineField = (line: MeasurementLine, field: keyof MeasurementLine, value: number | boolean) => {
    updateMeasurementLine(line.id, { [field]: value } as Partial<MeasurementLine>);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Métré — Feuilles de mesures</h2>
          <p className="text-sm text-gray-500 mt-1">Saisie L × l × h par feuille, liée à un attachement</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white px-4 py-2.5 rounded-xl shadow-md shadow-violet-200 text-sm font-semibold"
        >
          <Plus size={16} />
          Nouvelle ligne
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold uppercase">Lignes</p>
          <p className="text-2xl font-black text-gray-900 mt-2">{measurementLines.length}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold uppercase">Quantité totale</p>
          <p className="text-2xl font-black text-blue-600 mt-2">{formatNumber(totals.totalQty)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold uppercase">Feuilles liées</p>
          <p className="text-2xl font-black text-gray-900 mt-2">{filteredSheets.length}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 font-semibold uppercase">Attachements</p>
          <p className="text-2xl font-black text-gray-900 mt-2">{attachments.length}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un article BPU..."
              value={filters.search}
              onChange={(e) => setFilters({ search: e.target.value })}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            />
          </div>
          <select
            value={selectedAttachment}
            onChange={(e) => {
              setSelectedAttachment(e.target.value);
              const firstSheet = sheets.find((sheet) => sheet.attachmentId === e.target.value)?.id || '';
              setSelectedSheet(firstSheet);
            }}
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20"
          >
            <option value="">Choisir un attachement</option>
            {attachments.map((att) => (
              <option key={att.id} value={att.id}>{att.month}</option>
            ))}
          </select>
          <select
            value={selectedSheet}
            onChange={(e) => setSelectedSheet(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20"
          >
            <option value="">Choisir une feuille</option>
            {filteredSheets.map((sheet) => (
              <option key={sheet.id} value={sheet.id}>{sheet.title}</option>
            ))}
          </select>
        </div>
        {selectedSheet && (
          <div className="flex flex-wrap gap-2 mt-3">
            <button
              onClick={() => {
                deleteSheet(selectedSheet);
                const remaining = sheets.filter((sheet) => sheet.id !== selectedSheet && sheet.attachmentId === selectedAttachment);
                setSelectedSheet(remaining[0]?.id || '');
              }}
              className="inline-flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold bg-white border border-red-200 text-red-600 hover:bg-red-50"
            >
              <Trash2 size={14} /> Supprimer feuille
            </button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100">
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Article</th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Désignation</th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Description</th>
              <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">N</th>
              <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">L</th>
              <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">l</th>
              <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">h</th>
              <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Coef</th>
              <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Qté</th>
              <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Déduction</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(groupedLines).map(([bpuId, lines]) => {
              const bpu = bpuItems.find((i) => i.code === bpuId);
              return (
                <React.Fragment key={bpuId}>
                  <tr className="bg-violet-50/60 border-b border-violet-100">
                    <td className="py-2 px-4" colSpan={10}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-violet-700 bg-white px-2 py-0.5 rounded">{bpuId}</span>
                          <span className="text-sm font-semibold text-gray-800">{bpu?.designation || 'Article'} </span>
                        </div>
                        <span className="text-xs text-gray-500">{lines.length} ligne(s)</span>
                      </div>
                    </td>
                  </tr>
                  {lines.map((line, lineIndex) => (
                    <tr key={line.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                      <td className="py-3 px-4">
                        <span className="font-mono text-xs font-semibold text-violet-600 bg-violet-50 px-2 py-0.5 rounded">{line.bpuItemId}</span>
                      </td>
                      <td className="py-3 px-4 text-gray-800 font-medium">
                        {lineIndex === 0 ? (bpu?.designation || '—') : ''}
                      </td>
                      <td className="py-3 px-4">
                        <input
                          value={line.description}
                          onChange={(e) => updateMeasurementLine(line.id, { description: e.target.value })}
                          placeholder={lineIndex === 0 ? 'Désignation ligne principale' : 'Ligne supplémentaire'}
                          className="w-full px-2 py-1 text-xs border border-gray-200 rounded-lg"
                        />
                        {lineIndex > 0 && (
                          <p className="text-[10px] text-gray-400 mt-1">Ligne supplémentaire</p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <input
                          type="number"
                          value={line.nombre}
                          onChange={(e) => updateLineField(line, 'nombre', Number(e.target.value))}
                          className="w-20 px-2 py-1 text-right text-xs border border-gray-200 rounded-lg"
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <input
                          type="number"
                          value={line.longueur}
                          onChange={(e) => updateLineField(line, 'longueur', Number(e.target.value))}
                          className="w-20 px-2 py-1 text-right text-xs border border-gray-200 rounded-lg"
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <input
                          type="number"
                          value={line.largeur}
                          onChange={(e) => updateLineField(line, 'largeur', Number(e.target.value))}
                          className="w-20 px-2 py-1 text-right text-xs border border-gray-200 rounded-lg"
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <input
                          type="number"
                          value={line.hauteur}
                          onChange={(e) => updateLineField(line, 'hauteur', Number(e.target.value))}
                          className="w-20 px-2 py-1 text-right text-xs border border-gray-200 rounded-lg"
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <input
                          type="number"
                          value={line.coefficient}
                          onChange={(e) => updateLineField(line, 'coefficient', Number(e.target.value))}
                          className="w-20 px-2 py-1 text-right text-xs border border-gray-200 rounded-lg"
                        />
                      </td>
                      <td className={cn("py-3 px-4 text-right font-bold", line.quantity < 0 ? 'text-red-500' : 'text-gray-900')}>
                        {formatNumber(line.quantity)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <input
                            type="checkbox"
                            checked={line.isDeduction}
                            onChange={(e) => updateLineField(line, 'isDeduction', e.target.checked)}
                            className="h-4 w-4 text-red-600"
                          />
                          <button
                            onClick={() => deleteMeasurementLine(line.id)}
                            className="p-1 rounded-md text-red-500 hover:bg-red-50"
                            title="Supprimer la ligne"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <FileSpreadsheet size={18} className="text-violet-500" /> Nouvelle ligne de métré
              </h3>
              <button onClick={() => setShowCreate(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Article BPU</label>
                <select
                  value={newLine.bpuItemId}
                  onChange={(e) => setNewLine({ ...newLine, bpuItemId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                >
                  {bpuItems.map((item) => (
                    <option key={item.id} value={item.code}>{item.code} — {item.designation}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Description</label>
                <input
                  type="text"
                  value={newLine.description}
                  onChange={(e) => setNewLine({ ...newLine, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Nombre (N)</label>
                  <input
                    type="number"
                    value={newLine.nombre}
                    onChange={(e) => setNewLine({ ...newLine, nombre: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Longueur (L)</label>
                  <input
                    type="number"
                    value={newLine.longueur}
                    onChange={(e) => setNewLine({ ...newLine, longueur: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Largeur (l)</label>
                  <input
                    type="number"
                    value={newLine.largeur}
                    onChange={(e) => setNewLine({ ...newLine, largeur: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Hauteur (h)</label>
                  <input
                    type="number"
                    value={newLine.hauteur}
                    onChange={(e) => setNewLine({ ...newLine, hauteur: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Coef</label>
                  <input
                    type="number"
                    value={newLine.coefficient}
                    onChange={(e) => setNewLine({ ...newLine, coefficient: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div className="flex items-end gap-2">
                  <input
                    type="checkbox"
                    checked={newLine.isDeduction}
                    onChange={(e) => setNewLine({ ...newLine, isDeduction: e.target.checked })}
                  />
                  <span className="text-xs text-gray-500">Déduction</span>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Unité</label>
                  <input
                    type="text"
                    value={newLine.unite}
                    onChange={(e) => setNewLine({ ...newLine, unite: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                  <p className="text-[10px] text-gray-500 uppercase font-semibold">Quantité</p>
                  <p className="text-sm font-bold text-violet-700">
                    {formatNumber(newLine.nombre * newLine.longueur * newLine.largeur * newLine.hauteur * newLine.coefficient * (newLine.isDeduction ? -1 : 1))}
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setShowCreate(false)} className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium">
                  Annuler
                </button>
                <button onClick={handleCreate} className="px-4 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-semibold">
                  Enregistrer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
