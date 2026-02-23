
import { TabId } from '../App';

export type PermissionLevel = 'none' | 'read' | 'write';

export type UserRole = 'admin' | 'ingenieur' | 'conducteur' | 'moa' | 'invite' | 'secretaire';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
  email?: string;
}

// Définition de la matrice des droits pour les onglets
export const PERMISSIONS: Record<UserRole, Partial<Record<TabId, PermissionLevel>>> = {
  admin: {
    // Admin has write access to everything by default
  },
  ingenieur: {
    dashboard: 'read',
    bpu: 'write',
    metre: 'write',
    attachements: 'write',
    decomptes: 'write',
    suivi: 'write',
    ordres: 'write',
    avenants: 'write',
    documents: 'write',
    rapports: 'write',
    rh: 'read',
    parc: 'read',
    etat: 'read',
    parametres: 'read',
    ao: 'read',
    cautions: 'read',
    entreprises: 'write',
    hse: 'write',
  },
  conducteur: {
    dashboard: 'read',
    bpu: 'read',
    metre: 'write',
    attachements: 'write',
    decomptes: 'read',
    suivi: 'read',
    ordres: 'read',
    avenants: 'read',
    documents: 'write',
    rapports: 'write',
    rh: 'write',
    parc: 'write',
    etat: 'write',
    parametres: 'none',
    ao: 'none',
    cautions: 'none',
    entreprises: 'read',
    hse: 'write',
  },
  moa: { // Maître d'Ouvrage
    dashboard: 'read',
    bpu: 'read',
    metre: 'read',
    attachements: 'read',
    decomptes: 'read',
    suivi: 'read',
    ordres: 'read',
    avenants: 'read',
    documents: 'read',
    rapports: 'read',
    rh: 'none',
    parc: 'none',
    etat: 'read',
    parametres: 'none',
    ao: 'read',
    cautions: 'read',
    entreprises: 'read',
    hse: 'read',
  },
  invite: {
    dashboard: 'read',
    bpu: 'read',
    metre: 'read',
    attachements: 'read',
    decomptes: 'read',
    suivi: 'read',
    ordres: 'read',
    avenants: 'read',
    documents: 'read',
    rapports: 'read',
    rh: 'none',
    parc: 'none',
    etat: 'read',
    parametres: 'none',
    ao: 'none',
    cautions: 'none',
    entreprises: 'none',
    hse: 'none',
  },
  secretaire: {
    dashboard: 'read',
    bpu: 'read',
    metre: 'read',
    attachements: 'read',
    decomptes: 'read',
    suivi: 'read',
    ordres: 'read',
    avenants: 'read',
    documents: 'write',
    rapports: 'read',
    rh: 'none',
    parc: 'none',
    etat: 'read',
    parametres: 'none',
    ao: 'read',
    cautions: 'none',
    entreprises: 'read',
    hse: 'read',
  }
};

export const MOCK_USERS: User[] = [
  { id: '1', name: 'Admin Système', role: 'admin', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
  { id: '2', name: 'Ingénieur Études', role: 'ingenieur', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
  { id: '3', name: 'Chef de Chantier', role: 'conducteur', avatar: 'https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
  { id: '4', name: 'Client (MOA)', role: 'moa', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
  { id: '5', name: 'Secrétaire', role: 'secretaire', avatar: 'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80' },
];

export function getPermission(role: UserRole, module: TabId): PermissionLevel {
  if (role === 'admin') return 'write';
  
  const rolePermissions = PERMISSIONS[role];
  if (!rolePermissions) return 'none';
  
  return rolePermissions[module] || 'none';
}

export function canWrite(role: UserRole, module: TabId): boolean {
  return getPermission(role, module) === 'write';
}
