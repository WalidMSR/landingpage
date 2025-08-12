import apiClient from './api';
import { DjangoResponse, PaginationParams } from '../types';

/**
 * Service de base pour les appels API Django
 * Fournit des méthodes génériques pour les opérations CRUD
 */
class DjangoApiService {
  /**
   * Récupère une liste paginée d'éléments
   */
  async getList<T>(
    endpoint: string, 
    params: PaginationParams & Record<string, any> = {}
  ): Promise<DjangoResponse<T>> {
    try {
      const response = await apiClient.get(endpoint, { params });
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Récupère un élément par son ID
   */
  async getById<T>(endpoint: string, id: string | number): Promise<T> {
    try {
      const response = await apiClient.get(`${endpoint}${id}/`);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Crée un nouvel élément
   */async create<T, D>(endpoint: string, data: D): Promise<T> {
  try {
    const response = await apiClient.post(endpoint, data);
    return response.data;
  } catch (error: any) {
    throw this.handleError(error);
  }
}


  /**
   * Met à jour un élément existant (PUT)
   */
  async update<T>(endpoint: string, id: string | number, data: Partial<T>): Promise<T> {
    try {
      const response = await apiClient.put(`${endpoint}${id}/`, data);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Met à jour partiellement un élément (PATCH)
   */
  async partialUpdate<T>(endpoint: string, id: string | number, data: Partial<T>): Promise<T> {
    try {
      const response = await apiClient.patch(`${endpoint}${id}/`, data);
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Supprime un élément
   */
  async delete(endpoint: string, id: string | number): Promise<void> {
    try {
      await apiClient.delete(`${endpoint}${id}/`);
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Upload de fichier
   */
  async uploadFile<T>(
    endpoint: string, 
    file: File, 
    additionalData: Record<string, any> = {}
  ): Promise<T> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, value);
      });

      const response = await apiClient.post(endpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Appel d'action personnalisée
   */
  async customAction<T>(
    endpoint: string, 
    action: string, 
    data: any = {}, 
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'POST'
  ): Promise<T> {
    try {
      const url = `${endpoint}${action}/`;
      let response;

      switch (method) {
        case 'GET':
          response = await apiClient.get(url, { params: data });
          break;
        case 'POST':
          response = await apiClient.post(url, data);
          break;
        case 'PUT':
          response = await apiClient.put(url, data);
          break;
        case 'PATCH':
          response = await apiClient.patch(url, data);
          break;
        case 'DELETE':
          response = await apiClient.delete(url, { data });
          break;
        default:
          throw new Error(`Méthode HTTP non supportée: ${method}`);
      }

      return response.data;
    } catch (error: any) {
      throw this.handleError(error);
    }
  }

  /**
   * Gestion centralisée des erreurs
   */
  private handleError(error: any): Error {
    if (error.response) {
      // Erreur de réponse du serveur
      const { status, data } = error.response;
      
      if (status === 400) {
        // Erreurs de validation
        if (data.non_field_errors) {
          throw new Error(data.non_field_errors.join(', '));
        }
        
        // Erreurs de champs spécifiques
        const fieldErrors = Object.entries(data)
          .filter(([key]) => key !== 'non_field_errors')
          .map(([field, errors]) => `${field}: ${(errors as string[]).join(', ')}`)
          .join('; ');
        
        throw new Error(fieldErrors || 'Données invalides');
      }
      
      if (status === 401) {
        throw new Error('Non autorisé. Veuillez vous reconnecter.');
      }
      
      if (status === 403) {
        throw new Error('Accès interdit. Vous n\'avez pas les permissions nécessaires.');
      }
      
      if (status === 404) {
        throw new Error('Ressource non trouvée.');
      }
      
      if (status === 500) {
        throw new Error('Erreur serveur. Veuillez réessayer plus tard.');
      }
      
      throw new Error(data.detail || `Erreur ${status}`);
    }
    
    if (error.request) {
      // Erreur de réseau
      throw new Error('Erreur de connexion. Vérifiez votre connexion internet.');
    }
    
    // Erreur de configuration
    throw new Error(error.message || 'Une erreur inattendue s\'est produite.');
  }
}

export const djangoApiService = new DjangoApiService();
export default djangoApiService;