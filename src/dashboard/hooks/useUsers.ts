//useUsers.ts
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { User, Cabinet } from '../types';
import { useAuth } from '../context/AuthContext';



export interface UserCreateData {
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: 'admin' | 'chef_cabinet' | 'orthophoniste' | 'secretaire';
    phone?: string;
    cabinet?: string;
    avatar?: string;
}

export interface UserUpdateData {
    username: string; 
    firstName?: string;
    lastName?: string;
    email?: string;
    role?: 'admin' | 'chef_cabinet' | 'orthophoniste' | 'secretaire';
    phone?: string;
    is_active?: boolean;
    cabinet?: string;
    avatar?: string;
}

export interface UserFilters {
    search?: string;
    role?: string;
    is_active?: boolean;
    cabinet?: string | number;
    page?: number;
    page_size?: number;
}

export const useUsers = (filters: UserFilters = {}) => {
    const { user: currentUser } = useAuth();

    const [users, setUsers] = useState<User[]>([]);
    const [cabinets, setCabinets] = useState<Cabinet[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [pagination, setPagination] = useState({
        count: 0,
        next: null as string | null,
        previous: null as string | null,
    });

    const csrfToken = getCookie('csrftoken');
    function getCookie(name: string) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
          const cookies = document.cookie.split(';');
          for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            // Vérifie si ce cookie commence par notre nom
            if (cookie.startsWith(name + '=')) {
              cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
              break;
            }
          }
        }
        return cookieValue;
      }
      
    
      
    const axiosInstance = create({
    baseURL: '/api/',
    headers: {
        //'Content-Type': 'application/json',
        'X-CSRFToken': csrfToken,
        Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}`,
    },
    });


    const fetchUsers = useCallback(async () => {
        if (currentUser?.role === 'chef_cabinet' && !currentUser.cabinet) {
            // On ne fait rien : pas de cabinet, pas d’utilisateurs
            setUsers([]);
            setLoading(false);
            return;
          }
        setLoading(true);
        setError(null);
        try {
        const params: any = {};
        if (filters.search) params.search = filters.search;
        if (filters.role && filters.role !== 'all') params.role = filters.role;
        if (filters.cabinet && filters.cabinet !== 'all') params.cabinet = filters.cabinet;
        if (filters.page) params.page = filters.page;
        if (filters.page_size) params.page_size = filters.page_size;

        if (currentUser?.role === 'chef_cabinet') {
            params.cabinet = currentUser.cabinet;
        }

        const response = await axiosInstance.get('cabinets/users/', { params });
        setUsers(response.data);

        // TODO: gérer pagination selon retour API si besoin.
        } catch (err: any) {
        setError(err.response?.data?.detail || err.message || 'Erreur inconnue');
        } finally {
        setLoading(false);
        }
    }, [filters, currentUser]);

    const fetchCabinets = useCallback(async () => {
        if (currentUser?.role !== 'admin') {
        setCabinets([]);
        return;
        }
        try {
        const response = await axiosInstance.get('/cabinets/cabinets/');
        setCabinets(response.data);
        } catch (err: any) {
        console.error('Erreur chargement cabinets', err);
        }
    }, [currentUser]);

    useEffect(() => {
        if (currentUser && (currentUser.role === 'admin' || currentUser.role === 'chef_cabinet')) {
        fetchUsers();
        fetchCabinets();
        }
    }, [fetchUsers, fetchCabinets, currentUser]);

    const createUser = async (userData: UserCreateData | FormData) => {
        try {
        const headers: Record<string, string> = {
            'X-CSRFToken': csrfToken || '',
            Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}`,
        };
        // Si c'est un objet FormData, ne pas fixer Content-Type, Axios fera ça
        if (!(userData instanceof FormData)) {
            headers['Content-Type'] = 'application/json';
        }
            
        // Le backend gère l'affectation du cabinet s'il s'agit d'un chef de cabinet
        const response = await axiosInstance.post('cabinets/users/', userData);
        await fetchUsers();
        return response.data;
        } catch (err: any) {
        throw new Error(err.response?.data?.detail || err.message);
        }
    };

    const updateUser = async (id: number | string, userData: UserUpdateData | FormData) => {
        try {
        // Le backend gère l'affectation du cabinet s'il s'agit d'un chef de cabinet
        const headers: Record<string, string> = {
            'X-CSRFToken': csrfToken || '',
            Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}`,
        };

        if (!(userData instanceof FormData)) {
            headers['Content-Type'] = 'application/json';
        }
        const response = await axiosInstance.patch(`cabinets/users/${id}/`, userData);
        await fetchUsers();
        return response.data;
        } catch (err: any) {
        throw new Error(err.response?.data?.detail || err.message);
        }
    };

    const deleteUser = async (id: number | string) => {
        try {
        await axiosInstance.delete(`cabinets/users/${id}/`);
        await fetchUsers();
        } catch (err: any) {
        throw new Error(err.response?.data?.detail || err.message);
        }
    };

    /* 
    //  activer la désactivation utilisateur :
    const deactivateUser = async (id: number | string) => {
        // Logique : appeler updateUser en mettant is_active: false
        return updateUser(id, { is_active: false });
    };

    //  activer l'activation utilisateur :
    const activateUser = async (id: number | string) => {
        // Logique : appeler updateUser en mettant is_active: true
        return updateUser(id, { is_active: true });
    };

    //  activer la réinitialisation mot de passe :
    const resetPassword = async (id: number | string): Promise<string> => {
        try {
        // Supposez que vous avez un endpoint API POST /users/{id}/reset_password/ qui renvoie un nouveau password
        const response = await axiosInstance.post(`/users/${id}/reset_password/`);
        return response.data.new_password; // Adaptez selon votre backend
        } catch (err: any) {
        throw new Error(err.response?.data?.detail || err.message);
        }
    };
    */

    return {
        users,
        cabinets,
        loading,
        error,
        pagination,
        refetch: fetchUsers,
        createUser,
        updateUser,
        deleteUser,
        // deactivateUser,   // décommentez au besoin
        // activateUser,     // décommentez au besoin
        // resetPassword,    // décommentez au besoin
    };
    };
