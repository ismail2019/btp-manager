import { useState } from 'react';
import { BookOpen, Calendar, Cloud, Sun, CloudRain, Users, Plus, Save, FileText, CheckCircle } from 'lucide-react';
import { cn } from '../../utils/cn';

interface DailyReport {
  id: string;
  date: string;
  weather: 'sunny' | 'cloudy' | 'rainy';
  temperature: number;
  workforce: {
    cadres: number;
    ouvriers: number;
    sousTraitants: number;
  };
  equipment: string[];
  workDone: string;
  incidents: string;
  status: 'draft' | 'validated';
}

const MOCK_REPORTS: DailyReport[] = [
  {
    id: '1',
    date: new Date().toISOString().split('T')[0],
    weather: 'sunny',
    temperature: 24,
    workforce: { cadres: 2, ouvriers: 15, sousTraitants: 8 },
    equipment: ['Pelle mécanique JCB', 'Grue à tour G1', 'Bétonnière'],
    workDone: 'Coulage fondations plot A. Ferraillage amorces poteaux.',
    incidents: 'Aucun incident signalé.',
    status: 'validated'
  }
];

export function JournalChantierModule() {
  const [reports, setReports] = useState<DailyReport[]>(MOCK_REPORTS);
  const [showModal, setShowModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState<DailyReport | null>(null);

  const [formData, setFormData] = useState<Partial<DailyReport>>({
    date: new Date().toISOString().split('T')[0],
    weather: 'sunny',
    temperature: 20,
    workforce: { cadres: 0, ouvriers: 0, sousTraitants: 0 },
    equipment: [],
    workDone: '',
    incidents: '',
    status: 'draft'
  });

  const handleOpenModal = (report?: DailyReport) => {
    if (report) {
      setFormData(report);
      setSelectedReport(report);
    } else {
      setFormData({
        date: new Date().toISOString().split('T')[0],
        weather: 'sunny',
        temperature: 20,
        workforce: { cadres: 0, ouvriers: 0, sousTraitants: 0 },
        equipment: [],
        workDone: '',
        incidents: '',
        status: 'draft'
      });
      setSelectedReport(null);
    }
    setShowModal(true);
  };

  const handleSave = () => {
    if (selectedReport) {
      setReports(reports.map(r => r.id === selectedReport.id ? { ...r, ...formData } as DailyReport : r));
    } else {
      setReports([{ ...formData, id: Math.random().toString(36).substr(2, 9) } as DailyReport, ...reports]);
    }
    setShowModal(false);
  };

  const handleValidate = (id: string) => {
    setReports(reports.map(r => r.id === id ? { ...r, status: 'validated' } : r));
  };

  const getWeatherIcon = (weather: string) => {
    switch (weather) {
      case 'sunny': return <Sun className="text-yellow-500" size={20} />;
      case 'cloudy': return <Cloud className="text-gray-400" size={20} />;
      case 'rainy': return <CloudRain className="text-blue-500" size={20} />;
      default: return <Sun className="text-yellow-500" size={20} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
            <BookOpen size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Journal de Chantier</h1>
            <p className="text-gray-500">Rapports quotidiens et suivi opérationnel</p>
          </div>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl hover:bg-indigo-700 transition-colors"
        >
          <Plus size={20} />
          Nouveau Rapport
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map(report => (
          <div key={report.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-2">
                <Calendar size={18} className="text-gray-400" />
                <span className="font-semibold text-gray-900">{report.date}</span>
              </div>
              <span className={cn(
                "px-2.5 py-1 rounded-full text-xs font-medium border",
                report.status === 'validated' 
                  ? "bg-green-50 text-green-700 border-green-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              )}>
                {report.status === 'validated' ? 'Validé' : 'Brouillon'}
              </span>
            </div>

            <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-50">
              <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg">
                {getWeatherIcon(report.weather)}
                <span className="text-sm font-medium text-gray-700">{report.temperature}°C</span>
              </div>
              <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-lg">
                <Users size={16} className="text-gray-500" />
                <span className="text-sm font-medium text-gray-700">
                  {report.workforce.cadres + report.workforce.ouvriers + report.workforce.sousTraitants} pers.
                </span>
              </div>
            </div>

            <div className="space-y-3 mb-5">
              <div>
                <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                  <FileText size={14} /> Travaux réalisés
                </p>
                <p className="text-sm text-gray-800 line-clamp-2">{report.workDone}</p>
              </div>
              {report.incidents && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Observations / Incidents</p>
                  <p className="text-sm text-amber-700 line-clamp-1">{report.incidents}</p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-4 border-t border-gray-50">
              <button 
                onClick={() => handleOpenModal(report)}
                className="flex-1 px-3 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
              >
                Détails
              </button>
              {report.status === 'draft' && (
                <button 
                  onClick={() => handleValidate(report.id)}
                  className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-green-700 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                  title="Valider"
                >
                  <CheckCircle size={18} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <h2 className="text-xl font-bold text-gray-900">
                {selectedReport ? 'Modifier le rapport' : 'Nouveau Rapport Journalier'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                ✕
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={e => setFormData({...formData, date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Météo</label>
                  <select
                    value={formData.weather}
                    onChange={e => setFormData({...formData, weather: e.target.value as any})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="sunny">Ensoleillé</option>
                    <option value="cloudy">Nuageux</option>
                    <option value="rainy">Pluvieux</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Température (°C)</label>
                  <input
                    type="number"
                    value={formData.temperature}
                    onChange={e => setFormData({...formData, temperature: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Users size={16} className="text-indigo-600" />
                  Effectifs présents
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Cadres</label>
                    <input
                      type="number"
                      value={formData.workforce?.cadres || 0}
                      onChange={e => setFormData({...formData, workforce: {...formData.workforce!, cadres: parseInt(e.target.value)}})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Ouvriers</label>
                    <input
                      type="number"
                      value={formData.workforce?.ouvriers || 0}
                      onChange={e => setFormData({...formData, workforce: {...formData.workforce!, ouvriers: parseInt(e.target.value)}})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Sous-traitants</label>
                    <input
                      type="number"
                      value={formData.workforce?.sousTraitants || 0}
                      onChange={e => setFormData({...formData, workforce: {...formData.workforce!, sousTraitants: parseInt(e.target.value)}})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Travaux réalisés</label>
                <textarea
                  rows={4}
                  value={formData.workDone}
                  onChange={e => setFormData({...formData, workDone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 resize-none"
                  placeholder="Détaillez les tâches accomplies aujourd'hui..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Incidents / Remarques</label>
                <textarea
                  rows={2}
                  value={formData.incidents}
                  onChange={e => setFormData({...formData, incidents: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 resize-none"
                  placeholder="Retards, accidents, problèmes de livraison..."
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 flex justify-end gap-3 bg-gray-50 rounded-b-2xl sticky bottom-0">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                <Save size={18} />
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
