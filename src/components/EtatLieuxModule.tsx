import { useState } from 'react';
import { MapPin, Building, Layers, ChevronDown, ChevronRight, CheckCircle2, AlertTriangle, XCircle, Download, Edit3, Save, X } from 'lucide-react';
import { etatsLieux as initialEtatsLieux } from '../data/mockData';
import { formatNumber } from '../utils/format';
import { cn } from '../utils/cn';

export function EtatLieuxModule() {
  const [etatsLieux, setEtatsLieux] = useState(initialEtatsLieux);
  const [selectedBatiment, setSelectedBatiment] = useState<string>('all');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set(['Bâtiment A-RDC']));
  const [editingArticle, setEditingArticle] = useState<{ zoneKey: string, articleIndex: number, val: number } | null>(null);

  const batiments = [...new Set(etatsLieux.map(e => e.batiment))];

  const filtered = selectedBatiment === 'all'
    ? etatsLieux
    : etatsLieux.filter(e => e.batiment === selectedBatiment);

  const updateArticle = (etatIndex: number, articleIndex: number, newVal: number) => {
    const newEtats = [...etatsLieux];
    const item = newEtats[etatIndex];
    const article = item.articles[articleIndex];
    
    article.quantiteRealisee = Math.min(newVal, article.quantitePrevue); // Cap at max
    article.pourcentage = Math.round((article.quantiteRealisee / article.quantitePrevue) * 100);
    
    setEtatsLieux(newEtats);
    setEditingArticle(null);
  };

  const toggleItem = (key: string) => {
    const next = new Set(expandedItems);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setExpandedItems(next);
  };

  const getProgressColor = (pct: number) => {
    if (pct >= 80) return 'from-green-400 to-emerald-500';
    if (pct >= 50) return 'from-blue-400 to-cyan-500';
    if (pct >= 20) return 'from-amber-400 to-orange-500';
    return 'from-red-400 to-rose-500';
  };

  const getProgressIcon = (pct: number) => {
    if (pct >= 80) return <CheckCircle2 size={14} className="text-green-500" />;
    if (pct >= 40) return <AlertTriangle size={14} className="text-amber-500" />;
    return <XCircle size={14} className="text-red-400" />;
  };

  const allArticles = etatsLieux.flatMap(e => e.articles);
  const globalPrevue = allArticles.reduce((s, a) => s + a.quantitePrevue, 0);
  const globalRealisee = allArticles.reduce((s, a) => s + a.quantiteRealisee, 0);
  const globalPct = globalPrevue > 0 ? Math.round((globalRealisee / globalPrevue) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">État des Lieux</h2>
          <p className="text-sm text-gray-500 mt-1">Suivi d'avancement par bâtiment, niveau et zone — Chef de chantier</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-50 text-sm font-medium">
            <Download size={16} />
            Export
          </button>
          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-violet-500" />
            <select
              value={selectedBatiment}
              onChange={(e) => setSelectedBatiment(e.target.value)}
              className="px-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 bg-white"
            >
              <option value="all">Tous les bâtiments</option>
              {batiments.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Global Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Building size={18} className="text-violet-500" />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Bâtiments</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{batiments.length}</p>
          <p className="text-xs text-gray-400 mt-1">{etatsLieux.length} zones suivies</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Layers size={18} className="text-blue-500" />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Avancement Global</span>
          </div>
          <p className="text-3xl font-bold text-gray-900">{globalPct}%</p>
          <div className="mt-2 w-full bg-gray-100 rounded-full h-2.5">
            <div className={`bg-gradient-to-r ${getProgressColor(globalPct)} h-2.5 rounded-full transition-all duration-500`} style={{ width: `${globalPct}%` }} />
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 size={18} className="text-green-500" />
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Quantités</span>
          </div>
          <p className="text-lg font-bold text-gray-900">{formatNumber(globalRealisee)}</p>
          <p className="text-xs text-gray-400 mt-1">sur {formatNumber(globalPrevue)} prévues</p>
        </div>
      </div>

      {/* Location Cards */}
      <div className="space-y-4">
        {filtered.map((etat) => {
          const key = `${etat.batiment}-${etat.niveau}`;
          const isExpanded = expandedItems.has(key);
          const avgPct = etat.articles.length > 0
            ? Math.round(etat.articles.reduce((s, a) => s + a.pourcentage, 0) / etat.articles.length)
            : 0;

          return (
            <div key={key} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <button
                onClick={() => toggleItem(key)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  {isExpanded ? <ChevronDown size={18} className="text-violet-500" /> : <ChevronRight size={18} className="text-gray-400" />}
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getProgressColor(avgPct)} flex items-center justify-center shadow-sm`}>
                      <Building size={18} className="text-white" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-semibold text-gray-900">{etat.batiment}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-500">{etat.niveau}</span>
                        <span className="text-xs text-gray-300">•</span>
                        <span className="text-xs text-gray-500">{etat.zone}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-bold text-gray-900">{avgPct}%</p>
                    <p className="text-[10px] text-gray-400">avancement</p>
                  </div>
                  <div className="w-24 bg-gray-100 rounded-full h-2 hidden sm:block">
                    <div className={`bg-gradient-to-r ${getProgressColor(avgPct)} h-2 rounded-full transition-all duration-500`} style={{ width: `${avgPct}%` }} />
                  </div>
                </div>
              </button>

              {isExpanded && (
                <div className="border-t border-gray-100 animate-fade-in">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50/50">
                        <th className="py-3 px-6 text-left text-xs font-semibold text-gray-500 uppercase">Code</th>
                        <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Désignation</th>
                        <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Unité</th>
                        <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Prévu</th>
                        <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase">Réalisé</th>
                        <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Avancement</th>
                        <th className="py-3 px-6 text-right text-xs font-semibold text-gray-500 uppercase">Barre</th>
                        <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {etat.articles.map((art, idx) => {
                        const isEditing = editingArticle?.zoneKey === key && editingArticle?.articleIndex === idx;
                        
                        return (
                          <tr key={idx} className={cn("border-t border-gray-50 transition-colors", isEditing ? "bg-violet-50" : "hover:bg-gray-50/30")}>
                            <td className="py-3 px-6">
                              <span className="font-mono text-xs font-semibold text-violet-600 bg-violet-50 px-2 py-0.5 rounded">{art.code}</span>
                            </td>
                            <td className="py-3 px-4 font-medium text-gray-800">{art.designation}</td>
                            <td className="py-3 px-4 text-center">
                              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{art.unite}</span>
                            </td>
                            <td className="py-3 px-4 text-right text-gray-600">{formatNumber(art.quantitePrevue)}</td>
                            <td className="py-3 px-4 text-right font-semibold text-gray-900">
                              {isEditing ? (
                                <input
                                  type="number"
                                  className="w-20 px-2 py-1 text-right text-sm border border-violet-300 rounded focus:ring-2 focus:ring-violet-500 outline-none"
                                  value={editingArticle.val}
                                  onChange={(e) => setEditingArticle({ ...editingArticle, val: parseFloat(e.target.value) || 0 })}
                                  autoFocus
                                />
                              ) : (
                                formatNumber(art.quantiteRealisee)
                              )}
                            </td>
                            <td className="py-3 px-4 text-center">
                              <span className="inline-flex items-center gap-1">
                                {getProgressIcon(art.pourcentage)}
                                <span className={cn('text-xs font-bold',
                                  art.pourcentage >= 80 ? 'text-green-600' :
                                  art.pourcentage >= 40 ? 'text-amber-600' : 'text-red-500'
                                )}>
                                  {art.pourcentage}%
                                </span>
                              </span>
                            </td>
                            <td className="py-3 px-6">
                              <div className="w-full bg-gray-100 rounded-full h-2">
                                <div className={`bg-gradient-to-r ${getProgressColor(art.pourcentage)} h-2 rounded-full transition-all duration-500`} style={{ width: `${art.pourcentage}%` }} />
                              </div>
                            </td>
                            <td className="py-3 px-4 text-center">
                              {isEditing ? (
                                <div className="flex justify-center gap-1">
                                  <button
                                    onClick={() => updateArticle(etatsLieux.indexOf(etat), idx, editingArticle.val)}
                                    className="p-1 text-green-600 hover:bg-green-100 rounded"
                                  >
                                    <Save size={16} />
                                  </button>
                                  <button
                                    onClick={() => setEditingArticle(null)}
                                    className="p-1 text-red-500 hover:bg-red-100 rounded"
                                  >
                                    <X size={16} />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setEditingArticle({ zoneKey: key, articleIndex: idx, val: art.quantiteRealisee })}
                                  className="p-1.5 text-gray-400 hover:text-violet-600 hover:bg-gray-100 rounded transition-colors"
                                >
                                  <Edit3 size={16} />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
