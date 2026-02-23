import { useMemo } from 'react';
import { TrendingUp, DollarSign, ShieldAlert, Wallet, AlertTriangle } from 'lucide-react';
import { marketsList } from '../../data/marketsData';
import { formatCurrency, formatNumber } from '../../utils/format';

export default function GlobalSuiviFinancierModule() {
  const stats = useMemo(() => {
    const totalBudgetHT = marketsList.reduce((sum, m) => sum + m.montantInitialHT, 0);
    const totalBudgetTTC = totalBudgetHT * 1.2;
    const totalFactureTTC = marketsList.reduce((sum, m) => sum + (m.montantInitialHT * 1.2) * (m.progressionFinanciere / 100), 0);
    const totalPaye = totalFactureTTC * 0.8;
    const totalRetenue = totalFactureTTC * 0.1;
    const resteAFacturer = totalBudgetTTC - totalFactureTTC;
    return { totalBudgetHT, totalBudgetTTC, totalFactureTTC, totalPaye, totalRetenue, resteAFacturer };
  }, []);

  const rows = useMemo(() => {
    return marketsList.map((m) => {
      const montantTTC = m.montantInitialHT * 1.2;
      const facture = montantTTC * (m.progressionFinanciere / 100);
      const paye = facture * 0.8;
      const retenue = facture * 0.1;
      const reste = montantTTC - facture;
      return {
        id: m.id,
        name: m.name,
        numero: m.numeroMarche,
        entreprise: m.entreprise,
        montantTTC,
        facture,
        paye,
        retenue,
        reste,
        avancement: m.progressionFinanciere
      };
    });
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Suivi Financier Global</h2>
        <p className="text-sm text-gray-500 mt-1">Vue consolidée multi-marchés (entreprise)</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign size={16} className="text-violet-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Budget Global TTC</p>
          </div>
          <p className="text-2xl font-black text-gray-900">{formatCurrency(stats.totalBudgetTTC)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={16} className="text-blue-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Total Facturé TTC</p>
          </div>
          <p className="text-2xl font-black text-blue-600">{formatCurrency(stats.totalFactureTTC)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Wallet size={16} className="text-green-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Total Payé</p>
          </div>
          <p className="text-2xl font-black text-green-600">{formatCurrency(stats.totalPaye)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert size={16} className="text-amber-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Retenues</p>
          </div>
          <p className="text-2xl font-black text-amber-600">{formatCurrency(stats.totalRetenue)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} className="text-red-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Reste à facturer</p>
          </div>
          <p className="text-2xl font-black text-red-600">{formatCurrency(stats.resteAFacturer)}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
          <h3 className="text-sm font-semibold text-gray-700">Synthèse par marché</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Marché</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Entreprise</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Budget TTC</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Facturé</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Payé</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Retenue</th>
                <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Reste</th>
                <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Avancement</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-semibold text-gray-900">{row.name}</p>
                      <p className="text-[10px] text-gray-400 font-mono">{row.numero}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{row.entreprise}</td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900">{formatNumber(row.montantTTC)} DH</td>
                  <td className="py-3 px-4 text-right font-semibold text-blue-600">{formatNumber(row.facture)} DH</td>
                  <td className="py-3 px-4 text-right font-semibold text-green-600">{formatNumber(row.paye)} DH</td>
                  <td className="py-3 px-4 text-right text-amber-600">{formatNumber(row.retenue)} DH</td>
                  <td className="py-3 px-4 text-right text-red-600">{formatNumber(row.reste)} DH</td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-600">{row.avancement}%</span>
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
