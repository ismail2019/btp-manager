import { useMemo, useState } from 'react';
import { Plus, Search, Phone, Mail, MapPin, Calendar, StickyNote, Users, X } from 'lucide-react';
import { contacts as initialContacts, notes as initialNotes, appointments as initialAppointments } from '../../data/crmData';
import { formatDate } from '../../utils/format';
import { cn } from '../../utils/cn';

export default function CrmModule() {
  const [contacts, setContacts] = useState(initialContacts);
  const [notes, setNotes] = useState(initialNotes);
  const [appointments, setAppointments] = useState(initialAppointments);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'contacts' | 'notes' | 'appointments'>('contacts');
  const [showContactModal, setShowContactModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingAppointmentId, setEditingAppointmentId] = useState<string | null>(null);
  const [newContact, setNewContact] = useState({
    name: '',
    role: '',
    company: '',
    phone: '',
    email: '',
    city: '',
    tags: ''
  });
  const [newNote, setNewNote] = useState({
    title: '',
    content: '',
    relatedTo: '',
    priority: 'medium'
  });
  const [newAppointment, setNewAppointment] = useState({
    title: '',
    contact: '',
    date: new Date().toISOString().split('T')[0],
    time: '09:00',
    location: '',
    type: 'reunion'
  });

  const filteredContacts = useMemo(() => {
    const query = search.toLowerCase();
    return contacts.filter((c) =>
      `${c.name} ${c.company} ${c.role}`.toLowerCase().includes(query)
    );
  }, [contacts, search]);

  const filteredNotes = useMemo(() => {
    const query = search.toLowerCase();
    return notes.filter((n) =>
      `${n.title} ${n.content} ${n.relatedTo || ''}`.toLowerCase().includes(query)
    );
  }, [notes, search]);

  const filteredAppointments = useMemo(() => {
    const query = search.toLowerCase();
    return appointments.filter((a) =>
      `${a.title} ${a.contact} ${a.location}`.toLowerCase().includes(query)
    );
  }, [appointments, search]);

  const upcoming = appointments.filter((a) => a.status === 'a_venir');

  const addContact = () => {
    if (!newContact.name || !newContact.company) return;
    const payload = {
      name: newContact.name,
      role: newContact.role,
      company: newContact.company,
      phone: newContact.phone,
      email: newContact.email,
      city: newContact.city,
      tags: newContact.tags.split(',').map((t) => t.trim()).filter(Boolean)
    };

    setContacts((prev) => {
      if (editingContactId) {
        return prev.map((c) => (c.id === editingContactId ? { ...c, ...payload } : c));
      }
      return [
        {
          id: `C-${Date.now()}`,
          ...payload
        },
        ...prev
      ];
    });
    setShowContactModal(false);
    setEditingContactId(null);
    setNewContact({ name: '', role: '', company: '', phone: '', email: '', city: '', tags: '' });
  };

  const deleteContact = (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const deleteAppointment = (id: string) => {
    setAppointments((prev) => prev.filter((a) => a.id !== id));
  };

  const addNote = () => {
    if (!newNote.title || !newNote.content) return;
    setNotes((prev) => {
      if (editingNoteId) {
        return prev.map((note) =>
          note.id === editingNoteId
            ? {
                ...note,
                title: newNote.title,
                content: newNote.content,
                relatedTo: newNote.relatedTo,
                priority: newNote.priority as 'low' | 'medium' | 'high'
              }
            : note
        );
      }
      return [
        {
          id: `N-${Date.now()}`,
          title: newNote.title,
          content: newNote.content,
          author: 'Utilisateur',
          date: new Date().toISOString().split('T')[0],
          relatedTo: newNote.relatedTo,
          priority: newNote.priority as 'low' | 'medium' | 'high'
        },
        ...prev
      ];
    });
    setShowNoteModal(false);
    setEditingNoteId(null);
    setNewNote({ title: '', content: '', relatedTo: '', priority: 'medium' });
  };

  const addAppointment = () => {
    if (!newAppointment.title || !newAppointment.contact) return;
    setAppointments((prev) => {
      if (editingAppointmentId) {
        return prev.map((appt) =>
          appt.id === editingAppointmentId
            ? {
                ...appt,
                title: newAppointment.title,
                contact: newAppointment.contact,
                date: newAppointment.date,
                time: newAppointment.time,
                location: newAppointment.location,
                type: newAppointment.type as 'reunion' | 'visite' | 'appel' | 'negociation'
              }
            : appt
        );
      }
      return [
        {
          id: `A-${Date.now()}`,
          title: newAppointment.title,
          contact: newAppointment.contact,
          date: newAppointment.date,
          time: newAppointment.time,
          location: newAppointment.location,
          type: newAppointment.type as 'reunion' | 'visite' | 'appel' | 'negociation',
          status: 'a_venir'
        },
        ...prev
      ];
    });
    setShowAppointmentModal(false);
    setEditingAppointmentId(null);
    setNewAppointment({ title: '', contact: '', date: new Date().toISOString().split('T')[0], time: '09:00', location: '', type: 'reunion' });
  };

  const priorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-50 text-red-600';
      case 'low':
        return 'bg-green-50 text-green-600';
      default:
        return 'bg-amber-50 text-amber-600';
    }
  };

  const appointmentBadge = (type: string) => {
    switch (type) {
      case 'visite':
        return 'bg-blue-50 text-blue-600';
      case 'appel':
        return 'bg-violet-50 text-violet-600';
      case 'negociation':
        return 'bg-emerald-50 text-emerald-600';
      default:
        return 'bg-gray-50 text-gray-600';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Carnet de Contact & Agenda</h2>
          <p className="text-sm text-gray-500 mt-1">Contacts, notes internes et rendez-vous chantier</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowContactModal(true)}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white px-4 py-2.5 rounded-xl shadow-md shadow-violet-200 text-sm font-semibold"
          >
            <Plus size={16} /> Contact
          </button>
          <button
            onClick={() => setShowNoteModal(true)}
            className="inline-flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-semibold"
          >
            <StickyNote size={16} /> Note
          </button>
          <button
            onClick={() => setShowAppointmentModal(true)}
            className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold"
          >
            <Calendar size={16} /> Rendez-vous
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Users size={16} className="text-blue-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Contacts</p>
          </div>
          <p className="text-2xl font-black text-gray-900">{contacts.length}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <StickyNote size={16} className="text-amber-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">Notes actives</p>
          </div>
          <p className="text-2xl font-black text-gray-900">{notes.length}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Calendar size={16} className="text-emerald-500" />
            <p className="text-xs font-semibold text-gray-500 uppercase">RDV à venir</p>
          </div>
          <p className="text-2xl font-black text-gray-900">{upcoming.length}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500"
            />
          </div>
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
            {[
              { id: 'contacts', label: 'Contacts' },
              { id: 'notes', label: 'Notes' },
              { id: 'appointments', label: 'Rendez-vous' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                  activeTab === tab.id ? 'bg-white text-violet-600 shadow-sm' : 'text-gray-500'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeTab === 'contacts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredContacts.map((contact) => (
            <div key={contact.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-gray-900">{contact.name}</h3>
                  <p className="text-xs text-gray-500">{contact.role} • {contact.company}</p>
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-violet-50 text-violet-600">{contact.city}</span>
              </div>
              <div className="mt-4 space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2"><Phone size={14} /> {contact.phone}</div>
                <div className="flex items-center gap-2"><Mail size={14} /> {contact.email}</div>
                <div className="flex items-center gap-2"><MapPin size={14} /> {contact.city}</div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {contact.tags.map((tag) => (
                  <span key={tag} className="text-[10px] font-semibold px-2 py-1 rounded-full bg-blue-50 text-blue-600">{tag}</span>
                ))}
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => {
                    setEditingContactId(contact.id);
                    setNewContact({
                      name: contact.name,
                      role: contact.role,
                      company: contact.company,
                      phone: contact.phone,
                      email: contact.email,
                      city: contact.city,
                      tags: contact.tags.join(', ')
                    });
                    setShowContactModal(true);
                  }}
                  className="text-[10px] font-semibold px-2 py-1 rounded-full bg-blue-50 text-blue-600"
                >
                  Modifier
                </button>
                <button
                  onClick={() => deleteContact(contact.id)}
                  className="text-[10px] font-semibold px-2 py-1 rounded-full bg-red-50 text-red-600"
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'notes' && (
        <div className="space-y-4">
          {filteredNotes.map((note) => (
            <div key={note.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-gray-900">{note.title}</h3>
                  <p className="text-xs text-gray-500">{formatDate(note.date)} • {note.author}</p>
                </div>
                <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full', priorityBadge(note.priority))}>
                  {note.priority.toUpperCase()}
                </span>
              </div>
              <p className="text-sm text-gray-700 mt-3">{note.content}</p>
              {note.relatedTo && (
                <p className="text-[11px] text-gray-400 mt-2">Référence: {note.relatedTo}</p>
              )}
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => {
                    setEditingNoteId(note.id);
                    setNewNote({
                      title: note.title,
                      content: note.content,
                      relatedTo: note.relatedTo || '',
                      priority: note.priority
                    });
                    setShowNoteModal(true);
                  }}
                  className="text-[10px] font-semibold px-2 py-1 rounded-full bg-blue-50 text-blue-600"
                >
                  Modifier
                </button>
                <button
                  onClick={() => deleteNote(note.id)}
                  className="text-[10px] font-semibold px-2 py-1 rounded-full bg-red-50 text-red-600"
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'appointments' && (
        <div className="space-y-4">
          {filteredAppointments.map((appt) => (
            <div key={appt.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-gray-900">{appt.title}</h3>
                  <p className="text-xs text-gray-500">{appt.contact} • {formatDate(appt.date)} à {appt.time}</p>
                </div>
                <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full', appointmentBadge(appt.type))}>
                  {appt.type.toUpperCase()}
                </span>
              </div>
              <p className="text-sm text-gray-700 mt-3">Lieu: {appt.location}</p>
              <div className="mt-3 text-xs text-gray-400">
                Statut: {appt.status === 'a_venir' ? 'À venir' : appt.status === 'termine' ? 'Terminé' : 'Annulé'}
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => {
                    setEditingAppointmentId(appt.id);
                    setNewAppointment({
                      title: appt.title,
                      contact: appt.contact,
                      date: appt.date,
                      time: appt.time,
                      location: appt.location,
                      type: appt.type
                    });
                    setShowAppointmentModal(true);
                  }}
                  className="text-[10px] font-semibold px-2 py-1 rounded-full bg-blue-50 text-blue-600"
                >
                  Modifier
                </button>
                <button
                  onClick={() => deleteAppointment(appt.id)}
                  className="text-[10px] font-semibold px-2 py-1 rounded-full bg-red-50 text-red-600"
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showContactModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">Nouveau contact</h3>
              <button onClick={() => { setShowContactModal(false); setEditingContactId(null); }} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Nom complet</label>
                <input
                  value={newContact.name}
                  onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Rôle</label>
                  <input
                    value={newContact.role}
                    onChange={(e) => setNewContact({ ...newContact, role: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Société</label>
                  <input
                    value={newContact.company}
                    onChange={(e) => setNewContact({ ...newContact, company: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Téléphone</label>
                  <input
                    value={newContact.phone}
                    onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Email</label>
                  <input
                    value={newContact.email}
                    onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Ville</label>
                  <input
                    value={newContact.city}
                    onChange={(e) => setNewContact({ ...newContact, city: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Tags</label>
                  <input
                    value={newContact.tags}
                    onChange={(e) => setNewContact({ ...newContact, tags: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                    placeholder="MOA, Client..."
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => { setShowContactModal(false); setEditingContactId(null); }} className="px-4 py-2.5 rounded-xl text-sm bg-gray-100 text-gray-600">Annuler</button>
                <button onClick={addContact} className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-blue-600 text-white">
                  {editingContactId ? 'Mettre à jour' : 'Enregistrer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showNoteModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">Nouvelle note</h3>
              <button onClick={() => { setShowNoteModal(false); setEditingNoteId(null); }} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Titre</label>
                <input
                  value={newNote.title}
                  onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Contenu</label>
                <textarea
                  value={newNote.content}
                  onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Référence</label>
                  <input
                    value={newNote.relatedTo}
                    onChange={(e) => setNewNote({ ...newNote, relatedTo: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Priorité</label>
                  <select
                    value={newNote.priority}
                    onChange={(e) => setNewNote({ ...newNote, priority: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  >
                    <option value="low">Basse</option>
                    <option value="medium">Moyenne</option>
                    <option value="high">Haute</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => { setShowNoteModal(false); setEditingNoteId(null); }} className="px-4 py-2.5 rounded-xl text-sm bg-gray-100 text-gray-600">Annuler</button>
                <button onClick={addNote} className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-blue-600 text-white">
                  {editingNoteId ? 'Mettre à jour' : 'Enregistrer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAppointmentModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-bounce-in">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">Nouveau rendez-vous</h3>
              <button onClick={() => { setShowAppointmentModal(false); setEditingAppointmentId(null); }} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={16} className="text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Titre</label>
                <input
                  value={newAppointment.title}
                  onChange={(e) => setNewAppointment({ ...newAppointment, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Contact</label>
                <input
                  value={newAppointment.contact}
                  onChange={(e) => setNewAppointment({ ...newAppointment, contact: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Date</label>
                  <input
                    type="date"
                    value={newAppointment.date}
                    onChange={(e) => setNewAppointment({ ...newAppointment, date: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">Heure</label>
                  <input
                    type="time"
                    value={newAppointment.time}
                    onChange={(e) => setNewAppointment({ ...newAppointment, time: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Lieu</label>
                <input
                  value={newAppointment.location}
                  onChange={(e) => setNewAppointment({ ...newAppointment, location: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">Type</label>
                <select
                  value={newAppointment.type}
                  onChange={(e) => setNewAppointment({ ...newAppointment, type: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                >
                  <option value="reunion">Réunion</option>
                  <option value="visite">Visite chantier</option>
                  <option value="appel">Appel</option>
                  <option value="negociation">Négociation</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => { setShowAppointmentModal(false); setEditingAppointmentId(null); }} className="px-4 py-2.5 rounded-xl text-sm bg-gray-100 text-gray-600">Annuler</button>
                <button onClick={addAppointment} className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 text-white">
                  {editingAppointmentId ? 'Mettre à jour' : 'Enregistrer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
