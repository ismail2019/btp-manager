import { useMemo } from 'react';
import { BarChart3, TrendingUp, AlertTriangle, Percent, CheckCircle2 } from 'lucide-react';
import { bpuItems } from '../data/mockData';
import { useMeasurements } from '../contexts/MeasurementContext';
import { formatNumber } from '../utils/format';
import { cn } from '../utils/cn';

export function EtatQuantitesModule() {
  const { measurementLines, sheets } = useMeasurements();

  const consumptionRows = useMemo(() => {
    const grouped: Record<string, number> = {};
    measurementLines.forEach((line) => {
      grouped[line.bpuItemId] = (grouped[line.bpuItemId] || 0) + line.quantity;
    });

    return bpuItems.map((item) => {
      const realise = grouped[item.code] || 0;
      const prevu = item.quantiteEstimative || 0;
      const taux = prevu > 0 ? (realise / prevu) * 100 : 0;
      return {
        code: item.code,
        designation: item.designation,
        unite: item.unite,
        prevu,
        realise,
        taux
      };
    });
  }, [measurementLines]);

  const stats = useMemo(() => {
    const totalPrevu = consumptionRows.reduce((s, r) => s + r.prevu, 0);
    const totalRealise = consumptionRows.reduce((s, r) => s + r.realise, 0);
    const tauxGlobal = totalPrevu > 0 ? Math.round((totalRealise / totalPrevu) * 100) : 0;
    return { totalPrevu, totalRealise, tauxGlobal };
  }, [consumptionRows]);

  const sortedRows = [...consumptionRows].sort((a, b) => b.taux - a.taux);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">État des Quantités du Marché</h2>
          <p className="text-sm text-gray-500 mt-1">Consommation vs quantités initiales (BPU)</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500 bg-white border border-gray-200 px-3 py-2 rounded-xl">
          <BarChart3 size={16} className="text-violet-500" />
          {sheets.length} feuilles de métré
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={16} className="text-blue-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Quantité réalisée</p>
          </div>
          <p className="text-2xl font-black text-blue-600">{formatNumber(stats.totalRealise)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 size={16} className="text-gray-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Quantité prévue</p>
          </div>
          <p className="text-2xl font-black text-gray-900">{formatNumber(stats.totalPrevu)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Percent size={16} className="text-emerald-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Taux consommation</p>
          </div>
          <p className="text-2xl font-black text-emerald-600">{stats.tauxGlobal}%</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Code</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Désignation</th>
                <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Unité</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Qté initiale</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Qté réalisée</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Taux</th>
                <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Statut</th>
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row) => (
                <tr key={row.code} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="py-3 px-4">
                    <span className="font-mono text-xs font-semibold text-violet-600 bg-violet-50 px-2 py-0.5 rounded">
                      {row.code}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-800 font-medium">{row.designation}</td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{row.unite}</span>
                  </td>
                  <td className="py-3 px-4 text-right text-gray-600">{formatNumber(row.prevu)}</td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900">{formatNumber(row.realise)}</td>
                  <td className="py-3 px-4 text-right font-bold text-gray-900">{row.taux.toFixed(1)}%</td>
                  <td className="py-3 px-4 text-center">
                    <span className={cn(
                      'text-xs font-semibold px-2.5 py-1 rounded-full inline-flex items-center gap-1',
                      row.taux >= 100 ? 'bg-green-50 text-green-600' :
                      row.taux >= 75 ? 'bg-blue-50 text-blue-600' :
                      row.taux >= 50 ? 'bg-amber-50 text-amber-600' :
                      'bg-red-50 text-red-600'
                    )}>
                      {row.taux >= 100 ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
                      {row.taux >= 100 ? 'Terminé' : 'En cours'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
