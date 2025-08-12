import { User, Cabinet } from '../types';

    export interface UserCreateData {
    avatar?: string;
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: 'admin' | 'chef_cabinet' | 'orthophoniste' | 'secretaire';
    phone?: string;
    cabinet?: string;
    }

    export interface UserUpdateData {
    avatar?: string;
    username: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    role?: 'admin' | 'chef_cabinet' | 'orthophoniste' | 'secretaire';
    phone?: string;
    is_active?: boolean;
    cabinet?: string;
    }

    export interface UserFilters {
    search?: string;
    role?: string;
    is_active?: boolean;
    cabinet?: string;
    page?: number;
    page_size?: number;
    }

    export interface CabinetCreateData {
    name: string;
    address: string;
    phone: string;
    email: string;
    siret?: string;
    }

    // Mock service for demonstration - In production, this would make real API calls
    class UserService {
    private endpoint = '/auth/users/';
    private cabinetEndpoint = '/cabinets/';

    async getUsers(filters: UserFilters = {}) {
        // This is a mock implementation
        // In production, this would make an actual API call
        throw new Error('Service non implémenté - utilisez useUsers hook pour les données mock');
    }

    async getUser(id: string) {
        throw new Error('Service non implémenté - utilisez useUsers hook pour les données mock');
    }

    async createUser(data: UserCreateData) {
        throw new Error('Service non implémenté - utilisez useUsers hook pour les données mock');
    }

    async updateUser(id: string, data: UserUpdateData) {
        throw new Error('Service non implémenté - utilisez useUsers hook pour les données mock');
    }

    async deleteUser(id: string) {
        throw new Error('Service non implémenté - utilisez useUsers hook pour les données mock');
    }

    async deactivateUser(id: string) {
        throw new Error('Service non implémenté - utilisez useUsers hook pour les données mock');
    }

    async activateUser(id: string) {
        throw new Error('Service non implémenté - utilisez useUsers hook pour les données mock');
    }

    async resetPassword(id: string) {
        throw new Error('Service non implémenté - utilisez useUsers hook pour les données mock');
    }

    async changeUserRole(id: string, role: 'admin' | 'chef_cabinet' | 'orthophoniste' | 'secretaire') {
        return this.updateUser(id, { role });
    }

    // Gestion des cabinets
    async getCabinets() {
        throw new Error('Service non implémenté - utilisez useUsers hook pour les données mock');
    }

    async getCabinet(id: string) {
        throw new Error('Service non implémenté - utilisez useUsers hook pour les données mock');
    }

    async createCabinet(data: CabinetCreateData) {
        throw new Error('Service non implémenté - utilisez useUsers hook pour les données mock');
    }

    async updateCabinet(id: string, data: Partial<CabinetCreateData>) {
        throw new Error('Service non implémenté - utilisez useUsers hook pour les données mock');
    }

    async deleteCabinet(id: string) {
        throw new Error('Service non implémenté - utilisez useUsers hook pour les données mock');
    }

    // Méthodes spécifiques pour les permissions
    async getUsersByCurrentUserCabinet() {
        throw new Error('Service non implémenté - utilisez useUsers hook pour les données mock');
    }

    async getAllUsersForAdmin() {
        throw new Error('Service non implémenté - utilisez useUsers hook pour les données mock');
    }
    async getAllUsers() {
        return this.getUsers();
    }
}

export const userService = new UserService();