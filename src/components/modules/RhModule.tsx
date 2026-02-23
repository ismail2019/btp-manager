import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Calendar, 
  Banknote, 
  Plus, 
  Search, 
  Printer, 
  XCircle
} from 'lucide-react';
import { formatCurrency } from '../../utils/format';

// --- Types ---

type WorkerRole = 'Chef d\'équipe' | 'Maçon' | 'Ferrailleur' | 'Coffreur' | 'Manoeuvre' | 'Grutier' | 'Gardien';

type WorkerType = 'journalier' | 'salarie';

interface Worker {
  id: string;
  firstName: string;
  lastName: string;
  cin: string;
  role: WorkerRole;
  workerType: WorkerType;
  dailyRate: number; // Taux journalier en DH
  monthlySalary?: number; // Salaire fixe mensuel
  phone: string;
  status: 'active' | 'inactive';
  startDate: string;
}

interface AttendanceRecord {
  date: string; // ISO YYYY-MM-DD
  workerId: string;
  status: 'present' | 'absent' | 'half-day' | 'sick';
  hours: number;
  overtime: number; // Heures sup
}

// --- Mock Data ---

const INITIAL_WORKERS: Worker[] = [
  { id: '1', firstName: 'Mohamed', lastName: 'Idrissi', cin: 'AB123456', role: 'Chef d\'équipe', workerType: 'salarie', dailyRate: 0, monthlySalary: 6500, phone: '0661123456', status: 'active', startDate: '2023-01-15' },
  { id: '2', firstName: 'Hassan', lastName: 'Benali', cin: 'CD789012', role: 'Maçon', workerType: 'journalier', dailyRate: 150, monthlySalary: 0, phone: '0663789012', status: 'active', startDate: '2023-02-01' },
  { id: '3', firstName: 'Youssef', lastName: 'Alami', cin: 'EF345678', role: 'Ferrailleur', workerType: 'journalier', dailyRate: 140, monthlySalary: 0, phone: '0665345678', status: 'active', startDate: '2023-03-10' },
  { id: '4', firstName: 'Omar', lastName: 'Tazi', cin: 'GH901234', role: 'Manoeuvre', workerType: 'journalier', dailyRate: 100, monthlySalary: 0, phone: '0667901234', status: 'active', startDate: '2023-04-05' },
  { id: '5', firstName: 'Rachid', lastName: 'Fassi', cin: 'IJ567890', role: 'Gardien', workerType: 'salarie', dailyRate: 0, monthlySalary: 3500, phone: '0669567890', status: 'active', startDate: '2023-01-01' },
];

const ROLES: WorkerRole[] = ['Chef d\'équipe', 'Maçon', 'Ferrailleur', 'Coffreur', 'Manoeuvre', 'Grutier', 'Gardien'];

interface RhModuleProps {
  readOnly?: boolean;
}

const RhModule: React.FC<RhModuleProps> = ({ readOnly = false }) => {
  const [activeTab, setActiveTab] = useState<'workers' | 'attendance' | 'payroll' | 'fixed'>('workers');
  
  // State
  const [workers, setWorkers] = useState<Worker[]>(INITIAL_WORKERS);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7)); // YYYY-MM

  // Filters & UI State
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddWorkerModal, setShowAddWorkerModal] = useState(false);
  const [editingWorkerId, setEditingWorkerId] = useState<string | null>(null);
  const [newWorker, setNewWorker] = useState<Partial<Worker>>({
    role: 'Manoeuvre',
    status: 'active',
    workerType: 'journalier',
    dailyRate: 100,
    monthlySalary: 0
  });

  // Salaire fixe (prime / avance)
  const [fixedAdjustments, setFixedAdjustments] = useState<Record<string, { prime: number; avance: number }>>({});
  const [editingFixedId, setEditingFixedId] = useState<string | null>(null);
  const [fixedDraft, setFixedDraft] = useState({ monthlySalary: 0, prime: 0, avance: 0 });
  const [showFixedModal, setShowFixedModal] = useState(false);

  // variables cleaned

  // --- Helpers ---

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month, 0).getDate();
  };

  const currentYear = parseInt(selectedMonth.split('-')[0]);
  const currentMonth = parseInt(selectedMonth.split('-')[1]);
  const daysInMonth = getDaysInMonth(currentYear, currentMonth);

  // Generate array of days for the grid
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => {
    const d = new Date(currentYear, currentMonth - 1, i + 1);
    return {
      date: i + 1,
      dayName: d.toLocaleDateString('fr-FR', { weekday: 'narrow' }),
      fullDate: d.toISOString().split('T')[0],
      isWeekend: d.getDay() === 0 // Sunday
    };
  });

  // --- Logic ---

  const handleSaveWorker = () => {
    if (!newWorker.firstName || !newWorker.lastName || !newWorker.dailyRate) return;

    if (editingWorkerId) {
      setWorkers((prev) => prev.map((worker) => (
        worker.id === editingWorkerId
          ? {
              ...worker,
              firstName: newWorker.firstName || worker.firstName,
              lastName: newWorker.lastName || worker.lastName,
              cin: newWorker.cin || worker.cin,
              role: (newWorker.role as WorkerRole) || worker.role,
              workerType: newWorker.workerType || worker.workerType,
              dailyRate: Number(newWorker.dailyRate || worker.dailyRate || 0),
              monthlySalary: Number(newWorker.monthlySalary || worker.monthlySalary || 0),
              phone: newWorker.phone || worker.phone,
              status: (newWorker.status as Worker['status']) || worker.status
            }
          : worker
      )));
    } else {
      const worker: Worker = {
        id: Date.now().toString(),
        firstName: newWorker.firstName,
        lastName: newWorker.lastName,
        cin: newWorker.cin || '',
        role: newWorker.role as WorkerRole,
        workerType: newWorker.workerType || 'journalier',
        dailyRate: Number(newWorker.dailyRate || 0),
        monthlySalary: Number(newWorker.monthlySalary || 0),
        phone: newWorker.phone || '',
        status: (newWorker.status as Worker['status']) || 'active',
        startDate: new Date().toISOString().split('T')[0]
      };
      setWorkers((prev) => [...prev, worker]);
    }

    setShowAddWorkerModal(false);
    setEditingWorkerId(null);
    setNewWorker({ role: 'Manoeuvre', status: 'active', dailyRate: 100, monthlySalary: 0 });
  };

  const handleEditWorker = (worker: Worker) => {
    setEditingWorkerId(worker.id);
    setNewWorker({
      firstName: worker.firstName,
      lastName: worker.lastName,
      cin: worker.cin,
      role: worker.role,
      workerType: worker.workerType,
      dailyRate: worker.dailyRate,
      monthlySalary: worker.monthlySalary || 0,
      phone: worker.phone,
      status: worker.status
    });
    setShowAddWorkerModal(true);
  };

  const handleDeleteWorker = (workerId: string) => {
    setWorkers((prev) => prev.filter((worker) => worker.id !== workerId));
    setAttendance((prev) => prev.filter((record) => record.workerId !== workerId));
  };

  const toggleAttendance = (workerId: string, date: string) => {
    if (readOnly) return;
    setAttendance(prev => {
      const existingIndex = prev.findIndex(r => r.workerId === workerId && r.date === date);
      if (existingIndex >= 0) {
        // Cycle: Present (8h) -> Half (4h) -> Absent (0h) -> Present
        const current = prev[existingIndex];
        const nextStatus = current.status === 'present' ? 'half-day' : (current.status === 'half-day' ? 'absent' : 'present');
        const nextHours = nextStatus === 'present' ? 8 : (nextStatus === 'half-day' ? 4 : 0);
        
        if (nextStatus === 'absent') {
          return prev.filter((_, i) => i !== existingIndex); // Remove if absent to save space
        }
        
        const newRecords = [...prev];
        newRecords[existingIndex] = { ...current, status: nextStatus, hours: nextHours };
        return newRecords;
      } else {
        // Create new 'Present'
        return [...prev, { date, workerId, status: 'present', hours: 8, overtime: 0 }];
      }
    });
  };

  const getAttendanceForDay = (workerId: string, date: string) => {
    return attendance.find(r => r.workerId === workerId && r.date === date);
  };

  // --- Payroll Calculation ---
  
  const payrollData = useMemo(() => {
    return workers.map(worker => {
      // Filter attendance for selected month and this worker
      const monthlyRecords = attendance.filter(r => 
        r.workerId === worker.id && r.date.startsWith(selectedMonth)
      );

      const daysWorked = monthlyRecords.reduce((acc, r) => {
        if (r.status === 'present') return acc + 1;
        if (r.status === 'half-day') return acc + 0.5;
        return acc;
      }, 0);

      const totalHours = monthlyRecords.reduce((acc, r) => acc + r.hours, 0);
      const totalOvertime = monthlyRecords.reduce((acc, r) => acc + r.overtime, 0);
      
      const baseSalary = daysWorked * worker.dailyRate;
      const overtimeAmount = totalOvertime * (worker.dailyRate / 8 * 1.5); // 1.5x rate for overtime
      
      return {
        ...worker,
        daysWorked,
        totalHours,
        totalOvertime,
        baseSalary,
        overtimeAmount,
        totalNet: baseSalary + overtimeAmount // Simplified (no primes/avances yet)
      };
    });
  }, [workers, attendance, selectedMonth]);

  const totalPayroll = payrollData.reduce((acc, curr) => acc + curr.totalNet, 0);

  // --- Render Components ---

  const renderWorkersTab = () => {
    const filteredWorkers = workers.filter(
      w => w.firstName.toLowerCase().includes(searchTerm.toLowerCase()) || w.lastName.toLowerCase().includes(searchTerm.toLowerCase())
    );
    const ouvriers = filteredWorkers.filter((w) => (w.monthlySalary || 0) === 0);
    const salaries = filteredWorkers.filter((w) => (w.monthlySalary || 0) > 0);

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Rechercher un ouvrier..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {!readOnly && (
            <button
              onClick={() => {
                setEditingWorkerId(null);
                setNewWorker({ role: 'Manoeuvre', status: 'active', dailyRate: 100, monthlySalary: 0 });
                setShowAddWorkerModal(true);
              }}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white px-4 py-2.5 rounded-xl shadow-md shadow-violet-200 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span>Ajouter un Ouvrier</span>
            </button>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
              <h3 className="text-sm font-bold text-gray-900">Ouvriers journaliers</h3>
              <p className="text-xs text-gray-500 mt-1">Paiement au taux journalier</p>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Ouvrier</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Rôle</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">CIN</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Téléphone</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Taux Journalier</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Statut</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {ouvriers.map(worker => (
                  <tr key={worker.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-blue-500 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-sm">
                          {worker.firstName[0]}{worker.lastName[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{worker.firstName} {worker.lastName}</p>
                          <p className="text-xs text-gray-500">Entrée: {worker.startDate}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-700 font-medium">{worker.role}</td>
                    <td className="px-6 py-4 text-gray-600">{worker.cin}</td>
                    <td className="px-6 py-4 text-gray-600">{worker.phone}</td>
                    <td className="px-6 py-4 text-right font-semibold text-violet-700">{formatCurrency(worker.dailyRate)} /j</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2.5 py-1 text-[10px] rounded-full font-semibold ${worker.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                        {worker.status === 'active' ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {!readOnly && (
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEditWorker(worker)}
                            className="text-xs font-semibold text-blue-600 hover:underline"
                          >
                            Modifier
                          </button>
                          <button
                            onClick={() => handleDeleteWorker(worker.id)}
                            className="text-xs font-semibold text-red-600 hover:underline"
                          >
                            Supprimer
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {ouvriers.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-sm text-gray-500">Aucun ouvrier journalier.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
              <h3 className="text-sm font-bold text-gray-900">Salariés fixes</h3>
              <p className="text-xs text-gray-500 mt-1">Paiement au salaire mensuel</p>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Salarié</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Rôle</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">CIN</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Téléphone</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Salaire Mensuel</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Statut</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {salaries.map(worker => (
                  <tr key={worker.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-blue-500 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-sm">
                          {worker.firstName[0]}{worker.lastName[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{worker.firstName} {worker.lastName}</p>
                          <p className="text-xs text-gray-500">Entrée: {worker.startDate}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-700 font-medium">{worker.role}</td>
                    <td className="px-6 py-4 text-gray-600">{worker.cin}</td>
                    <td className="px-6 py-4 text-gray-600">{worker.phone}</td>
                    <td className="px-6 py-4 text-right font-semibold text-emerald-700">{formatCurrency(worker.monthlySalary || 0)} /mois</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2.5 py-1 text-[10px] rounded-full font-semibold ${worker.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                        {worker.status === 'active' ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {!readOnly && (
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEditWorker(worker)}
                            className="text-xs font-semibold text-blue-600 hover:underline"
                          >
                            Modifier
                          </button>
                          <button
                            onClick={() => handleDeleteWorker(worker.id)}
                            className="text-xs font-semibold text-red-600 hover:underline"
                          >
                            Supprimer
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {salaries.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-4 text-sm text-gray-500">Aucun salarié fixe.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderAttendanceTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-violet-500" />
            <input 
              type="month" 
              value={selectedMonth} 
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Présent (8h)</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span>Demi-journée (4h)</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
              <span>Absent</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-violet-500 rounded-full"></div>
              <span>Heures sup.</span>
            </div>
          </div>
        </div>
        <div className="text-xs text-gray-400">
          Cliquez sur une case pour changer le statut
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100">
              <th className="sticky left-0 bg-gray-50 z-10 p-3 text-left text-xs font-semibold text-gray-600 min-w-[220px] border-r">
                Ouvrier
              </th>
              {daysArray.map(day => (
                <th key={day.date} className={`p-2 text-center min-w-[42px] border-r ${day.isWeekend ? 'bg-gray-100 text-red-500' : 'text-gray-500'}`}>
                  <div className="text-[10px] font-normal">{day.dayName}</div>
                  <div className="font-bold text-xs">{day.date}</div>
                </th>
              ))}
              <th className="p-3 text-center text-xs font-semibold text-gray-600 min-w-[90px]">Jours</th>
              <th className="p-3 text-center text-xs font-semibold text-gray-600 min-w-[90px]">Heures sup.</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {workers.filter(w => w.status === 'active' && (w.monthlySalary || 0) === 0).map(worker => {
              const monthlyStats = payrollData.find(p => p.id === worker.id);
              const overtimeTotal = attendance
                .filter(r => r.workerId === worker.id && r.date.startsWith(selectedMonth))
                .reduce((acc, r) => acc + r.overtime, 0);
              return (
                <tr key={worker.id} className="hover:bg-gray-50/50">
                  <td className="sticky left-0 bg-white z-10 p-3 border-r font-medium text-gray-900 flex flex-col">
                    <span>{worker.firstName} {worker.lastName}</span>
                    <span className="text-[10px] text-gray-500 font-normal">{worker.role}</span>
                  </td>
                  {daysArray.map(day => {
                    const record = getAttendanceForDay(worker.id, day.fullDate);
                    let bgColor = 'bg-gray-50';
                    let content = '';
                    
                    if (record?.status === 'present') {
                      bgColor = 'bg-green-100 text-green-700 hover:bg-green-200';
                      content = 'P';
                    } else if (record?.status === 'half-day') {
                      bgColor = 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200';
                      content = '1/2';
                    } else {
                      bgColor = 'hover:bg-gray-100 cursor-pointer';
                    }

                    return (
                      <td 
                        key={day.date} 
                        onClick={() => toggleAttendance(worker.id, day.fullDate)}
                        className={`p-0 text-center border-r cursor-pointer transition-colors ${bgColor} ${day.isWeekend ? 'opacity-50' : ''}`}
                      >
                        <div className="h-10 w-full flex items-center justify-center font-bold text-xs">
                          {content}
                        </div>
                        {(record?.overtime ?? 0) > 0 && (
                          <div className="text-[9px] text-violet-600 pb-1">+{record?.overtime}h</div>
                        )}
                      </td>
                    );
                  })}
                  <td className="p-3 text-center font-bold text-violet-700">
                    {monthlyStats?.daysWorked || 0}j
                  </td>
                  <td className="p-3 text-center font-bold text-blue-600">
                    {overtimeTotal}h
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderPayrollTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-violet-600 to-blue-600 text-white rounded-2xl p-6 shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-white/70 text-sm font-medium">Masse Salariale (Estimée)</p>
              <h3 className="text-3xl font-bold mt-2">{formatCurrency(totalPayroll)}</h3>
            </div>
            <div className="p-2 bg-white/20 rounded-lg">
              <Banknote className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="mt-4 text-sm text-white/70">
            Pour {workers.length} ouvriers actifs
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Bulletin de Paie (Journaliers) - {selectedMonth}</h2>
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50"
          >
            <Printer className="h-4 w-4" />
            <span>Imprimer</span>
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-700 font-semibold uppercase text-xs">
              <tr>
                <th className="px-6 py-4">Ouvrier</th>
                <th className="px-6 py-4">Rôle</th>
                <th className="px-6 py-4 text-center">Jours Trav.</th>
                <th className="px-6 py-4 text-right">Taux J.</th>
                <th className="px-6 py-4 text-right">Salaire Base</th>
                <th className="px-6 py-4 text-right">Heures Sup</th>
                <th className="px-6 py-4 text-right">Primes</th>
                <th className="px-6 py-4 text-right">Avances</th>
                <th className="px-6 py-4 text-right bg-violet-50">Net à Payer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {payrollData.map((data) => (
                <tr key={data.id} className="hover:bg-gray-50/50">
                  <td className="px-6 py-4 font-medium text-gray-900">{data.firstName} {data.lastName}</td>
                  <td className="px-6 py-4">{data.role}</td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-violet-100 text-violet-700">
                      {data.daysWorked} j
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">{formatCurrency(data.dailyRate)}</td>
                  <td className="px-6 py-4 text-right font-medium">{formatCurrency(data.baseSalary)}</td>
                  <td className="px-6 py-4 text-right text-gray-400">0.00 DH</td>
                  <td className="px-6 py-4 text-right text-green-600">+0.00 DH</td>
                  <td className="px-6 py-4 text-right text-red-400">-0.00 DH</td>
                  <td className="px-6 py-4 text-right font-bold text-violet-700 bg-violet-50/60">
                    {formatCurrency(data.totalNet)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50 font-bold text-gray-900">
              <tr>
                <td colSpan={4} className="px-6 py-4 text-right">TOTAUX</td>
                <td className="px-6 py-4 text-right">{formatCurrency(totalPayroll)}</td>
                <td colSpan={3}></td>
                <td className="px-6 py-4 text-right text-violet-700">{formatCurrency(totalPayroll)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );

  const renderFixedPayrollTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-2xl p-6 shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-emerald-100 text-sm font-medium">Masse Salariale Fixe</p>
              <h3 className="text-3xl font-bold mt-1">
                {formatCurrency(workers.reduce((s, w) => s + (w.monthlySalary || 0), 0))}
              </h3>
            </div>
            <div className="p-2 bg-white/20 rounded-lg">
              <Banknote className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="mt-4 text-sm text-emerald-100">
            Salaires fixes mensuels
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Salaires Fixes Mensuels</h2>
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50"
          >
            <Printer className="h-4 w-4" />
            <span>Imprimer</span>
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-gray-700 font-semibold uppercase text-xs">
              <tr>
                <th className="px-6 py-4">Ouvrier</th>
                <th className="px-6 py-4">Rôle</th>
                <th className="px-6 py-4 text-right">Salaire fixe</th>
                <th className="px-6 py-4 text-right">Prime</th>
                <th className="px-6 py-4 text-right">Avance</th>
                <th className="px-6 py-4 text-right bg-emerald-50">Net à Payer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {workers.filter(w => w.workerType === 'salarie' && w.status === 'active').map((worker) => {
                const prime = fixedAdjustments[worker.id]?.prime || 0;
                const avance = fixedAdjustments[worker.id]?.avance || 0;
                const net = (worker.monthlySalary || 0) + prime - avance;
                return (
                  <tr key={worker.id} className="hover:bg-gray-50/50 group">
                    <td className="px-6 py-4 font-medium text-gray-900">{worker.firstName} {worker.lastName}</td>
                    <td className="px-6 py-4">{worker.role}</td>
                    <td className="px-6 py-4 text-right font-medium">{formatCurrency(worker.monthlySalary || 0)}</td>
                    <td className="px-6 py-4 text-right text-green-600">+{formatCurrency(prime)}</td>
                    <td className="px-6 py-4 text-right text-red-400">-{formatCurrency(avance)}</td>
                    <td className="px-6 py-4 text-right font-bold text-emerald-700 bg-emerald-50/60 relative">
                      {formatCurrency(net)}
                      {!readOnly && (
                        <button
                          onClick={() => {
                            setEditingFixedId(worker.id);
                            setFixedDraft({ monthlySalary: worker.monthlySalary || 0, prime, avance });
                            setShowFixedModal(true);
                          }}
                          className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 text-xs text-blue-600 hover:underline bg-white px-2 py-1 rounded shadow-sm border"
                        >
                          Modifier
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ressources Humaines</h1>
          <p className="text-sm text-gray-500">Gestion des ouvriers, pointage et paie</p>
        </div>
        
        <div className="flex bg-gray-100 p-1 rounded-2xl shadow-sm">
          <button
            onClick={() => setActiveTab('workers')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'workers' ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md' : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Ouvriers</span>
          </button>
          <button
            onClick={() => setActiveTab('attendance')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'attendance' ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md' : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span>Pointage</span>
          </button>
          <button
            onClick={() => setActiveTab('payroll')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'payroll' ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md' : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
            }`}
          >
            <Banknote className="h-4 w-4" />
            <span>Paie Journalière</span>
          </button>
          <button
            onClick={() => setActiveTab('fixed')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'fixed' ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-md' : 'text-gray-500 hover:text-gray-700 hover:bg-white/50'
            }`}
          >
            <Banknote className="h-4 w-4" />
            <span>Salaire Fixe</span>
          </button>
        </div>
      </div>

      {activeTab === 'workers' && renderWorkersTab()}
      {activeTab === 'attendance' && renderAttendanceTab()}
      {activeTab === 'payroll' && renderPayrollTab()}
      {activeTab === 'fixed' && renderFixedPayrollTab()}

      {/* Edit Fixed Salary Adjustments Modal */}
      {showFixedModal && editingFixedId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">Ajustements Mensuels</h3>
              <button onClick={() => setShowFixedModal(false)} className="text-gray-400 hover:text-gray-500">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Salaire Fixe de Base (DH)</label>
                <input 
                  type="number" 
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  value={fixedDraft.monthlySalary}
                  onChange={e => setFixedDraft({...fixedDraft, monthlySalary: Number(e.target.value)})}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1 text-green-600">Prime Exceptionnelle (DH)</label>
                <input 
                  type="number" 
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
                  value={fixedDraft.prime}
                  onChange={e => setFixedDraft({...fixedDraft, prime: Number(e.target.value)})}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1 text-red-500">Avance / Retenue (DH)</label>
                <input 
                  type="number" 
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                  value={fixedDraft.avance}
                  onChange={e => setFixedDraft({...fixedDraft, avance: Number(e.target.value)})}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button 
                onClick={() => setShowFixedModal(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg text-sm"
              >
                Annuler
              </button>
              <button 
                onClick={() => {
                  // Update worker base salary
                  setWorkers(prev => prev.map(w => w.id === editingFixedId ? { ...w, monthlySalary: fixedDraft.monthlySalary } : w));
                  // Update adjustments
                  setFixedAdjustments(prev => ({
                    ...prev,
                    [editingFixedId]: { prime: fixedDraft.prime, avance: fixedDraft.avance }
                  }));
                  setShowFixedModal(false);
                }}
                className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-lg hover:shadow-lg text-sm font-medium"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Worker Modal */}
      {showAddWorkerModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">
                {editingWorkerId ? 'Modifier Ouvrier' : 'Nouvel Ouvrier'}
              </h3>
              <button
                onClick={() => {
                  setShowAddWorkerModal(false);
                  setEditingWorkerId(null);
                }}
                className="text-gray-400 hover:text-gray-500"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              
              <div className="mb-4 bg-gray-50 p-1 rounded-xl flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setNewWorker({...newWorker, workerType: 'journalier', monthlySalary: 0})}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${newWorker.workerType === 'journalier' ? 'bg-white text-violet-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Ouvrier Journalier
                </button>
                <button
                  type="button"
                  onClick={() => setNewWorker({...newWorker, workerType: 'salarie', dailyRate: 0})}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${newWorker.workerType === 'salarie' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Salaire Fixe
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Prénom</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                    value={newWorker.firstName || ''}
                    onChange={e => setNewWorker({...newWorker, firstName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Nom</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                    value={newWorker.lastName || ''}
                    onChange={e => setNewWorker({...newWorker, lastName: e.target.value})}
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">CIN</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                  value={newWorker.cin || ''}
                  onChange={e => setNewWorker({...newWorker, cin: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Rôle</label>
                  <select 
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 bg-white"
                    value={newWorker.role}
                    onChange={e => setNewWorker({...newWorker, role: e.target.value as WorkerRole})}
                  >
                    {ROLES.map(role => <option key={role} value={role}>{role}</option>)}
                  </select>
                </div>
                
                {newWorker.workerType === 'journalier' ? (
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Taux Journalier (DH)</label>
                    <input 
                      type="number" 
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                      value={newWorker.dailyRate || ''}
                      onChange={e => setNewWorker({...newWorker, dailyRate: Number(e.target.value)})}
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Salaire Fixe Mensuel (DH)</label>
                    <input 
                      type="number" 
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                      value={newWorker.monthlySalary || ''}
                      onChange={e => setNewWorker({...newWorker, monthlySalary: Number(e.target.value)})}
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Téléphone</label>
                <input 
                  type="tel" 
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
                  value={newWorker.phone || ''}
                  onChange={e => setNewWorker({...newWorker, phone: e.target.value})}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-8">
              <button 
                onClick={() => setShowAddWorkerModal(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg"
              >
                Annuler
              </button>
              <button 
                onClick={handleSaveWorker}
                className="px-4 py-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white rounded-lg hover:from-violet-700 hover:to-blue-700"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RhModule;
