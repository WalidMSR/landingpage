import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { authService, LoginCredentials } from '../services/authService';

interface AuthContextType {
  user: User | null;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  hasAccess: (page: string) => boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Définition des accès par rôle
const rolePermissions = {
  admin: ['dashboard', 'patients-list', 'patients', 'reports', 'appointments', 'billing', 'messages', 'chatbot', 'users','evaluation-reports'],
  chef_cabinet: ['dashboard', 'patients-list', 'patients', 'reports', 'appointments', 'billing', 'messages', 'chatbot', 'users', 'evaluation-reports'],
  orthophoniste: ['dashboard', 'patients-list', 'patients', 'reports', 'appointments', 'messages', 'chatbot'],
  secretaire: ['dashboard', 'patients-list', 'appointments', 'billing', 'messages']
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Vérifier si l'utilisateur est déjà connecté
        const storedUser = authService.getStoredUser();
        const hasToken = authService.isAuthenticated();
        console.log('[AuthProvider] initializeAuth: storedUser:', storedUser, 'hasToken:', hasToken);
        if (storedUser && hasToken) {
          // Vérifier que le token est toujours valide en récupérant les infos utilisateur
          try {
            const currentUser = await authService.getCurrentUser();
            setUser(currentUser);
            setIsAuthenticated(true);
            console.log('[AuthProvider] User authenticated', currentUser);
          } catch (error) {
            console.error('[AuthProvider] getCurrentUser error:', error);
            // Token invalide, nettoyer le localStorage
            await authService.logout();
            setUser(null);
            setIsAuthenticated(false);
          }
        } else {
          console.log('[AuthProvider] No storedUser or no valid token');
          await authService.logout();
          setUser(null);
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('[AuthProvider] initializeAuth error:', error);
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
      console.log('Auth State changed:', { user, isAuthenticated });
     

    };[user, isAuthenticated]

    initializeAuth();
  }, []);

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    try {
      setLoading(true);
      const response = await authService.login(credentials);
      setUser(response.user);
      setIsAuthenticated(true);
      return true;
    } catch (error) {
      console.error('Erreur de connexion:', error);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await authService.logout();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      setLoading(false);
    }
  };

  const hasAccess = (page: string): boolean => {
    if (!user) return false;
    return rolePermissions[user.role]?.includes(page) || false;
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      logout, 
      isAuthenticated, 
      hasAccess, 
      loading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};