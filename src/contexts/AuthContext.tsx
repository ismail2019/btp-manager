import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut 
} from 'firebase/auth';
import { auth as firebaseAuth } from '../firebase';

interface AuthContextType {
  currentUser: any;
  loading: boolean;
  signIn: (email: string, pass: string) => Promise<any>;
  signOut: () => Promise<void>;
  login: (email: string, pass: string) => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Fonction de connexion (Hybride Firebase / Démo)
  const signIn = async (email: string, pass: string) => {
    if (firebaseAuth) {
      return signInWithEmailAndPassword(firebaseAuth, email, pass);
    } else {
      // Mode Démo : on simule un succès immédiat
      console.warn("Mode Démo: Connexion simulée réussie");
      const demoUser = {
        uid: "demo-user-123",
        email: email,
        displayName: "Utilisateur Démo",
        emailVerified: true,
        isAnonymous: false,
        metadata: {},
        providerData: [],
        refreshToken: "",
        tenantId: null,
        delete: async () => {},
        getIdToken: async () => "mock-token",
        getIdTokenResult: async () => ({
            token: "mock-token",
            signInProvider: "password",
            claims: {},
            authTime: new Date().toISOString(),
            issuedAtTime: new Date().toISOString(),
            expirationTime: new Date().toISOString(),
        }),
        reload: async () => {},
        toJSON: () => ({}),
        phoneNumber: null,
        photoURL: null,
        providerId: "password"
      };
      
      setCurrentUser(demoUser);
      return demoUser;
    }
  };

  // Fonction de déconnexion (Hybride)
  const signOut = async () => {
    if (firebaseAuth) {
      return firebaseSignOut(firebaseAuth);
    } else {
      setCurrentUser(null);
      return Promise.resolve();
    }
  };

  // Écouteur de changement d'état (connecté/déconnecté)
  useEffect(() => {
    if (!firebaseAuth) {
      console.warn("Auth context: No auth instance found. Running in demo mode.");
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    loading,
    signIn,
    login: signIn,
    signOut
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
