import { useState, useMemo } from 'react';
import { FileText, Upload, Search, Eye, Download, Grid3X3, List, Camera, ClipboardList, FileSignature, Mail, X, FolderOpen, FileImage, File, Edit3, Trash2 } from 'lucide-react';
import { documents } from '../data/mockData';
import { formatDate } from '../utils/format';
import { cn } from '../utils/cn';

type DocTypeFilter = 'all' | 'plan' | 'pv' | 'rapport' | 'photo' | 'os' | 'avenant' | 'courrier';
type ViewMode = 'grid' | 'list';

interface ExtendedDocument {
  id: string;
  nom: string;
  type: string;
  dateUpload: string;
  taille: string;
  version: number;
  description?: string;
  auteur?: string;
  reference?: string;
  fileName?: string;
  previewUrl?: string;
  fileType?: string;
}

const placeholderPdf = 'data:application/pdf;base64,JVBERi0xLjQKJcTl8uXrp/Og0MTGCjEgMCBvYmoKPDwvVHlwZS9DYXRhbG9nL1BhZ2VzIDIgMCBSPj4KZW5kb2JqCjIgMCBvYmoKPDwvVHlwZS9QYWdlcy9Db3VudCAxL0tpZHNbMyAwIFJdPj4KZW5kb2JqCjMgMCBvYmoKPDwvVHlwZS9QYWdlL1BhcmVudCAyIDAgUi9NZWRpYUJveFswIDAgNjEyIDc5Ml0vQ29udGVudHMgNCAwIFIvUmVzb3VyY2VzPDwvRm9udDw8L0YxIDUgMCBSPj4+Pj4+CmVuZG9iago0IDAgb2JqCjw8L0xlbmd0aCA0ND4+CnN0cmVhbQpCVAovRjEgMjQgVGYKMTAgNzAwIFRkCihBcGVyw6fDoCBkaXJpZ2UpIFRqCkVUCmVuZHN0cmVhbQplbmRvYmoKNSAwIG9iago8PC9UeXBlL0ZvbnQvU3VidHlwZS9UeXBlMS9CYXNlRm9udC9IZWx2ZXRpY2E+PgplbmRvYmoKeHJlZgowIDYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDkzIDAwMDAwIG4gCjAwMDAwMDAxNTQgMDAwMDAgbiAKMDAwMDAwMDI0MSAwMDAwMCBuIAowMDAwMDAwMzY0IDAwMDAwIG4gCjAwMDAwMDA0NjEgMDAwMDAgbiAKdHJhaWxlcgo8PC9Sb290IDEgMCBSL1NpemUgNj4+CnN0YXJ0eHJlZgo1NTcKJSVFT0Y=';

const previewByType: Record<string, string> = {
  photo: 'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80',
  plan: placeholderPdf,
  pv: placeholderPdf,
  rapport: placeholderPdf,
  os: placeholderPdf,
  avenant: placeholderPdf,
  courrier: placeholderPdf
};

const extendedDocuments: ExtendedDocument[] = documents.map(d => ({
  ...d,
  reference: `REF-${Math.floor(Math.random() * 1000)}`,
  fileName: `${d.nom}.pdf`,
  previewUrl: previewByType[d.type] || placeholderPdf,
  fileType: d.type === 'photo' ? 'image' : 'pdf'
}));

const typeConfig: Record<string, { icon: React.ReactNode; color: string; bg: string; text: string; label: string }> = {
  plan: { icon: <FileText size={20} />, color: 'from-blue-500 to-cyan-500', bg: 'bg-blue-50', text: 'text-blue-600', label: 'Plan' },
  pv: { icon: <ClipboardList size={20} />, color: 'from-violet-500 to-purple-500', bg: 'bg-violet-50', text: 'text-violet-600', label: 'PV' },
  rapport: { icon: <FileText size={20} />, color: 'from-green-500 to-emerald-500', bg: 'bg-green-50', text: 'text-green-600', label: 'Rapport' },
  photo: { icon: <Camera size={20} />, color: 'from-amber-500 to-orange-500', bg: 'bg-amber-50', text: 'text-amber-600', label: 'Photo' },
  os: { icon: <ClipboardList size={20} />, color: 'from-teal-500 to-cyan-500', bg: 'bg-teal-50', text: 'text-teal-600', label: 'Ordre Service' },
  avenant: { icon: <FileSignature size={20} />, color: 'from-rose-500 to-pink-500', bg: 'bg-rose-50', text: 'text-rose-600', label: 'Avenant' },
  courrier: { icon: <Mail size={20} />, color: 'from-gray-500 to-slate-500', bg: 'bg-gray-50', text: 'text-gray-600', label: 'Courrier' },
};

const getDocPreviewIcon = (type: string) => {
  if (type === 'photo') return <FileImage size={48} />;
  if (type === 'plan') return <FolderOpen size={48} />;
  return <File size={48} />;
};

export function DocumentsModule() {
  const [localDocuments, setLocalDocuments] = useState<ExtendedDocument[]>(extendedDocuments);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<DocTypeFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedDoc, setSelectedDoc] = useState<ExtendedDocument | null>(null);
  const [showViewer, setShowViewer] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [uploadForm, setUploadForm] = useState({
    nom: '',
    type: 'plan' as DocTypeFilter,
    reference: '',
    auteur: '',
    description: '',
    file: null as File | null,
    previewUrl: ''
  });

  const versionHistory = useMemo(() => {
    if (!selectedDoc) return [];
    const versions = Array.from({ length: selectedDoc.version }, (_, idx) => ({
      version: selectedDoc.version - idx,
      date: selectedDoc.dateUpload,
      auteur: selectedDoc.auteur || 'Équipe projet',
      note: idx === 0 ? 'Version actuelle' : 'Version précédente'
    }));
    return versions;
  }, [selectedDoc]);

  const filtered = useMemo(() => {
    let docs = [...localDocuments];
    if (search) {
      const s = search.toLowerCase();
      docs = docs.filter(d => 
        d.nom.toLowerCase().includes(s) || 
        d.reference?.toLowerCase().includes(s) ||
        d.auteur?.toLowerCase().includes(s)
      );
    }
    if (typeFilter !== 'all') {
      docs = docs.filter(d => d.type === typeFilter);
    }
    return docs;
  }, [search, typeFilter, localDocuments]);

  const handleUpload = () => {
    if (!uploadForm.nom || !uploadForm.type || !uploadForm.file) return;
    const newDoc: ExtendedDocument = {
      id: `DOC-${Date.now()}`,
      nom: uploadForm.nom,
      type: uploadForm.type,
      dateUpload: new Date().toISOString().split('T')[0],
      taille: uploadForm.file ? `${(uploadForm.file.size / (1024 * 1024)).toFixed(1)} MB` : '0 MB',
      version: 1,
      description: uploadForm.description || '',
      auteur: uploadForm.auteur || 'Utilisateur',
      reference: uploadForm.reference || `REF-${Math.floor(Math.random() * 1000)}`,
      fileName: uploadForm.file?.name,
      previewUrl: uploadForm.previewUrl || previewByType[uploadForm.type] || placeholderPdf,
      fileType: uploadForm.type === 'photo' ? 'image' : 'pdf'
    };
    setLocalDocuments(prev => [newDoc, ...prev]);
    setShowUploadModal(false);
    setEditingDocId(null);
    setUploadForm({ nom: '', type: 'plan', reference: '', auteur: '', description: '', file: null, previewUrl: '' });
  };

  const openEditDoc = (doc: ExtendedDocument) => {
    setEditingDocId(doc.id);
    setUploadForm({
      nom: doc.nom,
      type: doc.type as DocTypeFilter,
      reference: doc.reference || '',
      auteur: doc.auteur || '',
      description: doc.description || '',
      file: null,
      previewUrl: doc.previewUrl || ''
    });
    setShowUploadModal(true);
  };

  const handleUpdateDoc = () => {
    if (!editingDocId) return;
    if (!uploadForm.nom || !uploadForm.type) return;
    setLocalDocuments(prev => prev.map(doc => {
      if (doc.id !== editingDocId) return doc;
      const updated: ExtendedDocument = {
        ...doc,
        nom: uploadForm.nom,
        type: uploadForm.type,
        reference: uploadForm.reference || doc.reference,
        auteur: uploadForm.auteur || doc.auteur,
        description: uploadForm.description || doc.description,
        previewUrl: uploadForm.previewUrl || doc.previewUrl,
        fileType: uploadForm.type === 'photo' ? 'image' : 'pdf'
      };
      return updated;
    }));
    setShowUploadModal(false);
    setEditingDocId(null);
    setUploadForm({ nom: '', type: 'plan', reference: '', auteur: '', description: '', file: null, previewUrl: '' });
  };

  const handleDeleteDoc = (docId: string) => {
    setLocalDocuments(prev => prev.filter(doc => doc.id !== docId));
    if (selectedDoc?.id === docId) {
      setSelectedDoc(null);
      setShowViewer(false);
    }
  };

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    Object.keys(typeConfig).forEach(t => {
      counts[t] = localDocuments.filter(d => d.type === t).length;
    });
    return counts;
  }, [localDocuments]);

  return (
    <div className="space-y-6 animate-fade-in relative h-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">GED Technique</h2>
          <p className="text-sm text-gray-500 mt-1">Gestion Électronique des Documents & Plans</p>
        </div>
        <button 
          onClick={() => setShowUploadModal(true)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white px-5 py-2.5 rounded-xl shadow-md shadow-violet-200 hover:shadow-lg transition-all text-sm font-semibold"
        >
          <Upload size={16} />
          Nouveau Document
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-3">
        {Object.entries(typeConfig).map(([type, config]) => (
          <button
            key={type}
            onClick={() => setTypeFilter(typeFilter === type ? 'all' : type as DocTypeFilter)}
            className={cn(
              'bg-white rounded-2xl p-3 border shadow-sm transition-all hover:shadow-md flex flex-col items-center text-center',
              typeFilter === type ? 'border-violet-300 ring-2 ring-violet-100' : 'border-gray-100'
            )}
          >
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${config.color} flex items-center justify-center shadow-sm mb-2`}>
              <span className="text-white scale-75">{config.icon}</span>
            </div>
            <p className="text-xs font-bold text-gray-900">{typeCounts[type] || 0}</p>
            <p className="text-[10px] text-gray-500">{config.label}</p>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm sticky top-0 z-10">
        <div className="flex flex-col md:flex-row gap-3 items-center">
          <div className="relative flex-1 w-full">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un document, une référence..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            />
          </div>
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
            <button onClick={() => setViewMode('grid')} className={cn('p-2 rounded-lg transition-colors', viewMode === 'grid' ? 'bg-white shadow-sm text-violet-600' : 'text-gray-400 hover:text-gray-600')}>
              <Grid3X3 size={16} />
            </button>
            <button onClick={() => setViewMode('list')} className={cn('p-2 rounded-lg transition-colors', viewMode === 'list' ? 'bg-white shadow-sm text-violet-600' : 'text-gray-400 hover:text-gray-600')}>
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Document</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Référence</th>
                <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Version</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Auteur</th>
                <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                <th className="py-3 px-4 text-center text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((doc) => {
                const config = typeConfig[doc.type] || typeConfig.plan;
                return (
                  <tr key={doc.id} onClick={() => setSelectedDoc(doc)} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors cursor-pointer">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${config.color} flex items-center justify-center shadow-sm flex-shrink-0`}>
                          <span className="text-white scale-75">{config.icon}</span>
                        </div>
                        <span className="font-medium text-gray-900 line-clamp-1">{doc.nom}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs font-mono text-gray-500">{doc.reference}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded">v{doc.version}</span>
                    </td>
                    <td className="py-3 px-4 text-gray-500 text-xs hidden md:table-cell">{doc.auteur || '-'}</td>
                    <td className="py-3 px-4 text-gray-600 text-xs">{formatDate(doc.dateUpload)}</td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors text-blue-500"><Download size={14} /></button>
                        <button
                          onClick={(e) => { e.stopPropagation(); openEditDoc(doc); }}
                          className="p-1.5 hover:bg-violet-50 rounded-lg transition-colors text-violet-500"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDeleteDoc(doc.id); }}
                          className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-red-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedDoc && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full flex flex-col max-h-[90vh] animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900 text-lg">Détails du Document</h3>
              <button onClick={() => setSelectedDoc(null)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={20} className="text-gray-400" /></button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <div className="flex gap-6">
                <div className={cn("w-1/3 rounded-xl flex items-center justify-center h-48 shadow-inner", typeConfig[selectedDoc.type]?.bg || 'bg-gray-100')}>
                  <div className={cn("text-6xl", typeConfig[selectedDoc.type]?.text)}>
                    {typeConfig[selectedDoc.type]?.icon}
                  </div>
                </div>
                
                <div className="flex-1 space-y-4">
                  <div>
                    <h4 className="font-bold text-gray-900 text-lg leading-tight">{selectedDoc.nom}</h4>
                    <p className="text-sm text-gray-500 mt-1">{selectedDoc.reference} • v{selectedDoc.version}</p>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    <span className={cn('px-2.5 py-1 rounded-lg text-xs font-semibold border', typeConfig[selectedDoc.type]?.bg, typeConfig[selectedDoc.type]?.text)}>
                      {typeConfig[selectedDoc.type]?.label}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-gray-100 text-gray-600 border border-gray-200">
                      {selectedDoc.taille}
                    </span>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 text-sm space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Auteur</span>
                      <span className="font-medium text-gray-900">{selectedDoc.auteur}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Date</span>
                      <span className="font-medium text-gray-900">{formatDate(selectedDoc.dateUpload)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Fichier</span>
                      <span className="font-mono text-xs font-bold text-violet-600">{selectedDoc.fileName || '—'}</span>
                    </div>
                  </div>
                </div>
              </div>

                              <div className="mt-6 border-t border-gray-100 pt-6">
                  <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700">
                    <p className="font-semibold">Aperçu disponible</p>
                    <p className="text-[11px] text-emerald-600">Cliquez sur "Ouvrir" pour afficher le document.</p>
                  </div>
                  <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <FileText size={16} className="text-blue-500" />
                    Historique des versions
                  </h4>
                <div className="space-y-2">
                  {versionHistory.map((item) => (
                    <div key={item.version} className="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-xl px-3 py-2 text-xs">
                      <div>
                        <p className="font-semibold text-gray-800">Version v{item.version}</p>
                        <p className="text-[10px] text-gray-400">{item.note}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-600">{formatDate(item.date)}</p>
                        <p className="text-[10px] text-gray-400">{item.auteur}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3 rounded-b-2xl">
              <button className="px-4 py-2 bg-white border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-100 flex items-center gap-2">
                <Download size={16} /> Télécharger
              </button>
              <button
                onClick={() => setShowViewer(true)}
                className="px-4 py-2 bg-violet-600 text-white font-medium rounded-xl hover:bg-violet-700 flex items-center gap-2 shadow-md shadow-violet-200"
              >
                <Eye size={16} /> Ouvrir
              </button>
            </div>
          </div>
        </div>
      )}

      {showViewer && selectedDoc && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl overflow-hidden animate-fade-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Lecture du document</h3>
                <p className="text-xs text-gray-500 mt-1">{selectedDoc.nom} • {selectedDoc.fileName || 'Document'}</p>
              </div>
              <button onClick={() => setShowViewer(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-0">
              <div className="lg:col-span-3 p-6 bg-gray-50">
                <div className="h-[520px] rounded-2xl border border-dashed border-gray-300 bg-white overflow-hidden flex items-center justify-center">
                  {selectedDoc.previewUrl ? (
                    selectedDoc.fileType === 'image' ? (
                      <img src={selectedDoc.previewUrl} alt={selectedDoc.nom} className="max-h-full max-w-full object-contain" />
                    ) : (
                      <iframe title={selectedDoc.nom} src={selectedDoc.previewUrl} className="w-full h-full" />
                    )
                  ) : (
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      {getDocPreviewIcon(selectedDoc.type)}
                      <p className="text-sm font-semibold mt-2">Aperçu non disponible</p>
                      <p className="text-xs text-gray-400">Téléchargez le document pour l’ouvrir localement.</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="p-6 border-l border-gray-100 space-y-4">
                <div>
                  <p className="text-xs text-gray-400 uppercase font-semibold">Informations</p>
                  <div className="mt-2 space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between"><span>Type</span><span className="font-medium text-gray-900">{typeConfig[selectedDoc.type]?.label}</span></div>
                    <div className="flex justify-between"><span>Version</span><span className="font-medium text-gray-900">v{selectedDoc.version}</span></div>
                    <div className="flex justify-between"><span>Taille</span><span className="font-medium text-gray-900">{selectedDoc.taille}</span></div>
                    <div className="flex justify-between"><span>Date</span><span className="font-medium text-gray-900">{formatDate(selectedDoc.dateUpload)}</span></div>
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-400 uppercase font-semibold">Actions</p>
                  <div className="mt-3 flex flex-col gap-2">
                    <button className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-semibold">Télécharger</button>
                    <button className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 text-sm font-semibold">Imprimer</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-fade-in flex flex-col">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-900 text-lg">Importer un document</h3>
              <button onClick={() => setShowUploadModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={18} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Nom du document</label>
                  <input
                    type="text"
                    value={uploadForm.nom}
                    onChange={(e) => setUploadForm({ ...uploadForm, nom: e.target.value })}
                    placeholder="Ex: Plan BA RDC"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Type</label>
                  <select
                    value={uploadForm.type}
                    onChange={(e) => setUploadForm({ ...uploadForm, type: e.target.value as DocTypeFilter })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  >
                    <option value="plan">Plan</option>
                    <option value="pv">PV</option>
                    <option value="rapport">Rapport</option>
                    <option value="photo">Photo</option>
                    <option value="os">Ordre de Service</option>
                    <option value="avenant">Avenant</option>
                    <option value="courrier">Courrier</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Référence</label>
                  <input
                    type="text"
                    value={uploadForm.reference}
                    onChange={(e) => setUploadForm({ ...uploadForm, reference: e.target.value })}
                    placeholder="REF-001"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Auteur</label>
                  <input
                    type="text"
                    value={uploadForm.auteur}
                    onChange={(e) => setUploadForm({ ...uploadForm, auteur: e.target.value })}
                    placeholder="Ex: BET Atlas"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-gray-500 uppercase">Description</label>
                  <textarea
                    value={uploadForm.description}
                    onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                    placeholder="Description / Objet du document"
                  />
                </div>
              </div>

              <label className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer block">
                <Upload size={28} className="mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-gray-600 font-medium">Glisser un fichier ici ou cliquer pour sélectionner</p>
                <p className="text-[11px] text-gray-400 mt-1">PDF, DOCX, XLSX, JPG, PNG — 50 MB max</p>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    if (!file) {
                      setUploadForm({ ...uploadForm, file: null, previewUrl: '' });
                      return;
                    }
                    const fileType = file.type;
                    if (fileType.startsWith('image/')) {
                      const imageUrl = URL.createObjectURL(file);
                      setUploadForm({ ...uploadForm, file, previewUrl: imageUrl });
                    } else if (fileType === 'application/pdf') {
                      const pdfUrl = URL.createObjectURL(file);
                      setUploadForm({ ...uploadForm, file, previewUrl: pdfUrl });
                    } else {
                      setUploadForm({ ...uploadForm, file, previewUrl: '' });
                    }
                  }}
                />
                {uploadForm.file && (
                  <p className="text-xs text-violet-600 font-semibold mt-2">Fichier sélectionné : {uploadForm.file.name}</p>
                )}
              </label>
            </div>
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setShowUploadModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Annuler</button>
              <button
                onClick={editingDocId ? handleUpdateDoc : handleUpload}
                className="px-4 py-2 bg-violet-600 text-white rounded-lg font-semibold hover:bg-violet-700"
              >
                {editingDocId ? 'Mettre à jour' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
