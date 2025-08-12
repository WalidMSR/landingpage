import { User } from '../types';
import { jwtDecode } from 'jwt-decode';


export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  password_confirm: string;
  firstName: string;
  lastName: string;
  role: string;
  avatar?: File | null;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: User;
}

class AuthService {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await fetch('http://127.0.0.1:8000/api/accounts/login/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials), // { username, password }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Nom d\'utilisateur ou mot de passe incorrect');
    }

    const data = await response.json();
    localStorage.setItem('access_token', data.access);
    localStorage.setItem('refresh_token', data.refresh);
    localStorage.setItem('currentUser', JSON.stringify(data.user));
    return data;
  }

  async logout(): Promise<void> {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('currentUser');
  }

  async getCurrentUser(): Promise<User> {
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) throw new Error('Utilisateur non connecté');
    return JSON.parse(userStr);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('access_token');
  }

  getStoredUser(): User | null {
    const userStr = localStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
  }

  
  async register(data: RegisterData): Promise<any> {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value);
      }
    });
  
    const csrftoken = getCookie('csrftoken');
  
    const response = await fetch('http://127.0.0.1:8000/api/accounts/register/', {
      method: 'POST',
      body: formData,
      headers: {
        // Ne mettez pas 'Content-Type' ici, fetch le gère automatiquement avec FormData
        ...(csrftoken ? { 'X-CSRFToken': csrftoken } : {}),
      },
      credentials: 'include', // Important pour envoyer les cookies au serveur
    });
  
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.detail ||
        errorData.message ||
        Object.values(errorData)[0] ||
        "Erreur lors de l'inscription"
      );
    }
    return response.json();
  }
  


  
}

function getCookie(name: string): string | null {
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      cookie = cookie.trim();
      if (cookie.startsWith(name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

export const authService = new AuthService();



function isTokenValid(token: string | null): boolean {
  if (!token) return false;
  try {
    const decoded: any = jwtDecode(token);
    const now = Date.now().valueOf() / 1000;
    return decoded.exp > now;
  } catch (error) {
    return false;
  }
}
