import React, { useState, useMemo } from 'react';
import { Search, UserPlus, Trash2, X, Eye, EyeOff, AlertCircle, CheckCircle, Key, UserX, UserCheck, Building, Camera, MoreHorizontal, Pencil } from 'lucide-react';
import { Table, TableHead, TableBody, TableRow, TableCell } from '../../components/ui-ortho/Table';
import { Badge } from '../../components/ui-ortho/Badge';
import { Button } from '../../components/ui-ortho/Button';
import { Input } from '../../components/ui-ortho/Input';
import { Select } from '../../components/ui-ortho/Select';
import { Card } from '../../components/ui-ortho/Card';
import { Avatar } from '../../components/ui-ortho/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useUsers } from '../../hooks/useUsers';
import { UserCreateData } from '../../services/userServices';
import { User } from '../../types'; 

export const Users: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [cabinetFilter, setCabinetFilter] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [tempPassword, setTempPassword] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>('');
  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };
  const validatePhone = (phone: string) => {
    // Exemple simple : chiffres, espace, +, -, parenthèses autorisés, longueur 10 à 15
    const regex = /^[0-9+\-\s()]{10,15}$/;
    return regex.test(phone);
  };
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const email = e.target.value;
    setNewUser({ ...newUser, email });
    if (!validateEmail(email)) {
      setEmailError('Format d’email invalide');
    } else {
      setEmailError('');
    }
  };
  
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const phone = e.target.value;
    setNewUser({ ...newUser, phone });
    if (phone && !validatePhone(phone)) {
      setPhoneError('Format du numéro invalide');
    } else {
      setPhoneError('');
    }
  };
  /* L' Ajouter un état pour le mode édition et pour stocker l’utilisateur à modifier (avatarfile avatarpreview) */
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserCreateData | null>(null);
  /* L'ajouter un état qui signale la suppression de l’avatar */
  const [avatarRemoved, setAvatarRemoved] = useState(false)
  
/*  Cette fonction permet d'ouvrir le formulaire de modification et pré-remplir avec les valeurs utilisateur */
  const openEditForm = (user: User) => {
    setEditingUser({
      username: user.username || '',
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email,
      password: '', // Ne pas remplir le mdp pour la sécurité ; à laisser vide
      role: user.role,
      phone: user.phone || '',
      cabinet: user.cabinet || '',
      avatar: user.avatar || '',
    });
    setAvatarPreview(user.avatar || ''); 
    setAvatarFile(null);
    setShowEditForm(true);
  };
  /*  la fonction handleUpdateUser qui sera appelée au submit du formulaire de modification */
  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
  
    setLoading(true);
    setError('');
    setSuccess('');
  
    try {
      const formData = new FormData();
      formData.append('username', editingUser.username);
      formData.append('firstName', editingUser.firstName);
      formData.append('lastName', editingUser.lastName);
      formData.append('email', editingUser.email);
      formData.append('role', editingUser.role);
      if (editingUser.phone) formData.append('phone', editingUser.phone);
  
      // Si mot de passe non vide, l’envoyer (pour mise à jour)
      if (editingUser.password) formData.append('password', editingUser.password);
  
      // Si admin, envoyer cabinet
      if (currentUser?.role === 'admin' && editingUser.cabinet) {
        formData.append('cabinet', editingUser.cabinet);
      }
  
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }
      if (avatarRemoved) {
        formData.append('avatar_removed', 'true');
      }
  
      await updateUser(editingUser.username, formData);
      setSuccess('Utilisateur mis à jour avec succès');
      setTimeout(() => setSuccess(''), 3000);
      setShowEditForm(false);
      setEditingUser(null);
      setAvatarFile(null);
      setAvatarPreview('');
      setAvatarRemoved(false);
      await refetch();
  
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la mise à jour');
    } finally {
      setLoading(false);
    }
  };
  
  const filters = useMemo(() => ({
    search: searchTerm,
    role: roleFilter === 'all' ? undefined : roleFilter,
    cabinet: cabinetFilter === 'all' ? undefined : cabinetFilter,
  }), [searchTerm, roleFilter, cabinetFilter]);

  const {
    users,
    cabinets,
    loading: usersLoading,
    error: usersError,
    createUser,
    updateUser,
    deleteUser,
    refetch,
  } = useUsers(filters);

  const [newUser, setNewUser] = useState<UserCreateData>({
    username: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'orthophoniste',
    phone: '',
    cabinet: currentUser?.role === 'chef_cabinet' ? currentUser.cabinet : '',
  });

  const canManageUsers = currentUser?.role === 'admin' || currentUser?.role === 'chef_cabinet';

  if (!canManageUsers) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="p-8 text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserX size={32} className="text-red-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Accès restreint</h3>
          <p className="text-gray-600">
            Seuls les administrateurs et chefs de cabinet peuvent gérer les utilisateurs.
          </p>
        </Card>
      </div>
    );
  }
  if (currentUser?.role === 'chef_cabinet' && !currentUser.cabinet) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="p-8 text-center max-w-md">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={32} className="text-yellow-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Aucun personnel à afficher
          </h3>
          <p className="text-gray-600">
            Vous n’êtes pas encore rattaché à un cabinet.
          </p>
        </Card>
      </div>
    );
  }
  const filteredUsers = users.filter(user => {
    const searchString = `${user.firstName} ${user.lastName} ${user.email}`.toLowerCase();
    const matchesSearch = searchString.includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesCabinet = cabinetFilter === 'all' || user.cabinet === cabinetFilter;
    return matchesSearch && matchesRole && matchesCabinet;
  });

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Veuillez sélectionner un fichier image');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError("L'image ne doit pas dépasser 5MB");
        return;
      }
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => {
        setAvatarPreview(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeAvatar = () => {
    setAvatarFile(null);
    setAvatarPreview('');
    setAvatarRemoved(true);  // signaler que l'avatar doit être supprimé
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    if (!validateEmail(newUser.email)) {
      setError('Veuillez entrer un format d\'email valide.');
      return;
    }
    
    setLoading(true);

    setSuccess('');
    try {
      const formData = new FormData();
      formData.append('username', newUser.username);
      formData.append('firstName', newUser.firstName);
      formData.append('lastName', newUser.lastName);
      formData.append('email', newUser.email);
      formData.append('password', newUser.password);
      formData.append('role', newUser.role);
      if (newUser.phone) formData.append('phone', newUser.phone);
      if (newUser.cabinet) formData.append('cabinet', newUser.cabinet);
      if (avatarFile) formData.append('avatar', avatarFile);
      if (!validateEmail(newUser.email)) {
        setEmailError("Format d’email invalide, ex: utilisateur@gmail.com");
        setError('');
        setLoading(false);
        return;
      }
      if (newUser.phone && !validatePhone(newUser.phone)) {
        setPhoneError("Numéro de téléphone invalide, utiliser uniquement chiffres, +, -, ()");
        setError('');
        setLoading(false);
        return;
      }
      
      // AJOUTER CE BLOC ICI POUR DEBUG
    for (const [key, value] of formData.entries()) {
      console.log(key, value);
    }
      await createUser(formData);
      setNewUser({
        username: '',
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        role: 'orthophoniste',
        phone: '',
        cabinet: currentUser?.role === 'chef_cabinet' ? currentUser.cabinet : '',
      });
      setAvatarFile(null);
      setAvatarPreview('');
      setShowAddForm(false);
      setSuccess('Utilisateur créé avec succès');
      setTimeout(() => setSuccess(''), 3000);
      await refetch();
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (userId === currentUser?.id) {
      setError('Vous ne pouvez pas supprimer votre propre compte');
      return;
    }
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      try {
        await deleteUser(userId);
        setSuccess('Utilisateur supprimé avec succès');
        setTimeout(() => setSuccess(''), 3000);
        await refetch();
      } catch (err: any) {
        setError(err.message || 'Erreur lors de la suppression');
      }
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge variant="primary">Administrateur</Badge>;
      case 'chef_cabinet':
        return <Badge variant="secondary">Chef de Cabinet</Badge>;
      case 'orthophoniste':
        return <Badge variant="success">Orthophoniste</Badge>;
      case 'secretaire':
        return <Badge variant="info">Secrétaire</Badge>;
      default:
        return <Badge>Autre</Badge>;
    }
  };

  const getCabinetName = (cabinetId: string) => {
    const cabinet = cabinets.find(c => c.id === cabinetId);
    return cabinet ? cabinet.name : 'Cabinet inconnu';
  };

  const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewUser({ ...newUser, password });
  };

  const getRoleOptions = () => {
    if (currentUser?.role === 'admin') {
      return [
        { value: 'admin', label: 'Administrateur' },
        { value: 'chef_cabinet', label: 'Chef de Cabinet' },
        { value: 'orthophoniste', label: 'Orthophoniste' },
        { value: 'secretaire', label: 'Secrétaire' }
      ];
    } else {
      return [
        { value: 'orthophoniste', label: 'Orthophoniste' },
        { value: 'secretaire', label: 'Secrétaire' }
      ];
    }
  };

  return (
    <div className="space-y-6 mt-16">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestion des utilisateurs</h2>
          <p className="text-gray-600">
            {currentUser?.role === 'admin'
              ? 'Gérez tous les utilisateurs de tous les cabinets'
              : 'Gérez les utilisateurs de votre cabinet'}
          </p>
        </div>
        <Button
          variant="primary"
          icon={<UserPlus size={18} />}
          onClick={() => setShowAddForm(true)}
        >
          Nouvel utilisateur
        </Button>
      </div>

      {success && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-md flex items-center space-x-2">
          <CheckCircle size={16} className="text-green-500" />
          <p className="text-sm text-green-600">{success}</p>
        </div>
      )}

      {(error || usersError) && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md flex items-center space-x-2">
          <AlertCircle size={16} className="text-red-500" />
          <p className="text-sm text-red-600">{error || usersError}</p>
        </div>
      )}

      {tempPassword && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
          <h4 className="font-medium text-blue-900 mb-2">Mot de passe temporaire généré :</h4>
          <div className="flex items-center space-x-2">
            <code className="bg-blue-100 px-3 py-1 rounded text-blue-800 font-mono">{tempPassword}</code>
            <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(tempPassword)}>
              Copier
            </Button>
          </div>
          <p className="text-sm text-blue-600 mt-2">
            Communiquez ce mot de passe à l'utilisateur. Il devra le changer lors de sa première connexion.
          </p>
        </div>
      )}

      {showAddForm && (
        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium">Ajouter un utilisateur</h3>
              <Button
                variant="ghost"
                size="sm"
                icon={<X size={18} />}
                onClick={() => {
                  setShowAddForm(false);
                  setAvatarFile(null);
                  setAvatarPreview('');
                  setError('');
                }}
                aria-label="Fermer"
              />
            </div>
            <form onSubmit={handleAddUser} className="space-y-6">
              <div className="flex flex-col items-center space-y-4 p-6 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700">Photo de profil</h4>
                <div className="relative">
                  <Avatar src={avatarPreview} alt="Aperçu avatar" size="lg" className="w-24 h-24" />
                  {avatarPreview && (
                    <button type="button" onClick={() => {
                      setAvatarFile(null);
                      setAvatarPreview('');
                      setAvatarRemoved(true); // important pour suppression backend
                    }} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors">
                      <X size={14} />
                    </button>
                  )}
                </div>
                <div className="flex flex-col items-center space-y-2">
                  <input
                    type="file"
                    id="avatar-upload"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    icon={<Camera size={16} />}
                    onClick={() => document.getElementById('avatar-upload')?.click()}
                  >
                    {avatarPreview ? 'Changer la photo' : 'Ajouter une photo'}
                  </Button>
                  <p className="text-xs text-gray-500 text-center">
                    JPG, PNG ou GIF • Max 5MB
                  </p>
                </div>
              </div>

              {/* Informations de connexion */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Nom d'utilisateur */}
                <Input
                  label="Nom d'utilisateur"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  required
                  fullWidth
                />
                {/* Email */}
                <Input
                  label="Email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  required
                  fullWidth
                />{emailError && <p className="text-red-600 text-sm mt-1">{emailError}</p>}
                {/* Mot de passe */}
                <div className="relative w-full">
                  <Input
                    label="Mot de passe"
                    type={showPassword ? 'text' : 'password'}
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    required
                    fullWidth
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-2 mt-6 flex items-center px-2 text-gray-400 hover:text-gray-600"
                    aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {/* Confirmer Mot de passe */}
                <div className="relative w-full">
                  <Input
                    label="Confirmer votre mot de passe"
                    type={showPassword ? 'text' : 'password'}
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    required
                    fullWidth
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-2 mt-6 flex items-center px-2 text-gray-400 hover:text-gray-600"
                    aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

              </div>

              {/* Informations utilisateur */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Nom */}
                <Input
                  label="Nom"
                  value={newUser.lastName}
                  onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })}
                  required
                  fullWidth
                />
                {/* Prénom */}
                <Input
                  label="Prénom"
                  value={newUser.firstName}
                  onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })}
                  required
                  fullWidth
                />
                {/* Téléphone */}
                <Input
                  label="Téléphone"
                  value={newUser.phone}
                  onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                  fullWidth
                />{phoneError && <p className="text-red-600 text-sm mt-1">{phoneError}</p>}
                {/* Rôle */}
                <Select
                label="Rôle"
                options={getRoleOptions()}
                value={newUser.role}
                onChange={(value) => setNewUser({ ...newUser, role: value as any })}
                fullWidth
                />

              </div>

              {/* Rôle et Cabinet */}
              {/* <div className="grid grid-cols-1 md:grid-cols-2 md:space-y-3 gap-4"> */}
                {/* Rôle */}
                {/* <Select
                label="Rôle"
                options={getRoleOptions()}
                value={newUser.role}
                onChange={(value) => setNewUser({ ...newUser, role: value as any })}
                fullWidth
                /> */}
                {/* {currentUser?.role === 'admin' && (
                  <Select
                    label="Cabinet"
                    options={[
                      { value: '', label: 'Sélectionner un cabinet' },
                      ...cabinets.map(cabinet => ({
                        value: cabinet.id, label: cabinet.name
                      }))
                    ]}
                    value={newUser.cabinet || ''}
                    onChange={(value) => setNewUser({ ...newUser, cabinet: value })}
                    fullWidth
                  />
                )} */}
              {/* </div> */}
              

              {/* Actions Bouton */}
              <div className="flex justify-end space-x-2 pt-4">
                {/* Annuler */}
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowAddForm(false);
                    setAvatarFile(null);
                    setAvatarPreview('');
                    setError('');
                  }}
                  disabled={loading}
                >
                  Annuler
                </Button>
                {/* Créer un utilisateur */}
                <Button
                  variant="primary"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? 'Création...' : 'Créer l\'utilisateur'}
                </Button>
              </div>
            </form>
          </div>
        </Card>
      )}

      {showEditForm && editingUser && (
        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium">Modifier l'utilisateur</h3>
              <Button
                variant="ghost"
                size="sm"
                icon={<X size={18} />}
                onClick={() => {
                  setShowEditForm(false);
                  setEditingUser(null);
                  setAvatarFile(null);
                  setAvatarPreview('');
                  setError('');
                }}
                aria-label="Fermer"
              />
            </div>
            <form onSubmit={handleUpdateUser} className="space-y-6">
              {/* Champs pré-remplis d'après editingUser */}
              <Input
                label="Nom d'utilisateur"
                value={editingUser.username}
                onChange={e => setEditingUser({ ...editingUser, username: e.target.value })}
                required
                fullWidth
                //disabled // souvent on ne modifie pas le username, 
              />

              {/* Prénom */}
              <Input
                label="Prénom"
                value={editingUser.firstName}
                onChange={e => setEditingUser({ ...editingUser, firstName: e.target.value })}
                required
                fullWidth
              />

              {/* Nom */}
              <Input
                label="Nom"
                value={editingUser.lastName}
                onChange={e => setEditingUser({ ...editingUser, lastName: e.target.value })}
                required
                fullWidth
              />

              {/* Téléphone */}
              <Input
                label="Téléphone"
                value={editingUser.phone}
                onChange={e => setEditingUser({ ...editingUser, phone: e.target.value })}
                fullWidth
              />

              <Input
                label="Email"
                type="email"
                value={editingUser.email}
                onChange={e => setEditingUser({ ...editingUser, email: e.target.value })}
                required
                fullWidth
              />

              {/* Champs mot de passe, laisser vide si pas modifié */}
              <Input
                label="Nouveau mot de passe (laisser vide pour ne pas modifier)"
                type={showPassword ? 'text' : 'password'}
                value={editingUser.password}
                onChange={e => setEditingUser({ ...editingUser, password: e.target.value })}
                fullWidth
                className="pr-10"
              />
              {/* Bouton pour afficher/cacher mot de passe (réutiliser le toggle showPassword) */}

              {/* Sélecteur rôle */}
              <Select
                label="Rôle"
                options={getRoleOptions()}
                value={editingUser.role}
                onChange={(value) => setEditingUser({ ...editingUser, role: value as any })}
                fullWidth
              />

              {/* Si admin, selector cabinet */}
              {currentUser?.role === 'admin' && (
                <Select
                  label="Cabinet"
                  options={[
                    { value: '', label: 'Sélectionner un cabinet' },
                    ...cabinets.map(cabinet => ({
                      value: cabinet.id,
                      label: cabinet.name,
                    })),
                  ]}
                  value={editingUser.cabinet || ''}
                  onChange={value => setEditingUser({ ...editingUser, cabinet: value })}
                  fullWidth
                />
              )}

              {/* Photo avatar */}
              <div className="flex flex-col items-center space-y-2">
                <Avatar src={avatarPreview} alt="Aperçu avatar" size="lg" className="w-24 h-24" />
                {avatarPreview && (
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarFile(null);
                      setAvatarPreview('');
                    }}
                    className="bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                  >
                    <X size={14} />
                  </button>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}  // réutiliser ta fonction
                  className="hidden"
                  id="avatar-upload-edit"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={<Camera size={16} />}
                  onClick={() => document.getElementById('avatar-upload-edit')?.click()}
                >
                  {avatarPreview ? 'Changer la photo' : 'Ajouter une photo'}
                </Button>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowEditForm(false);
                    setEditingUser(null);
                    setAvatarFile(null);
                    setAvatarPreview('');
                    setError('');
                  }}
                  disabled={loading}
                >
                  Annuler
                </Button>
                <Button variant="primary" type="submit" disabled={loading}>
                  {loading ? 'Mise à jour...' : 'Mettre à jour'}
                </Button>
              </div>
            </form>
          </div>
        </Card>
      )}


      <Card>
        {/* <div className="flex flex-col md:flex-row gap-4 mb-6">
          <Input
            placeholder="Rechercher un utilisateur..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            icon={<Search size={18} />}
            fullWidth
            className="md:max-w-xs"
          />
          <Select
            options={[
              { value: 'all', label: 'Tous les rôles' },
              { value: 'admin', label: 'Administrateurs' },
              { value: 'chef_cabinet', label: 'Chefs de Cabinet' },
              { value: 'orthophoniste', label: 'Orthophonistes' },
              { value: 'secretaire', label: 'Secrétaires' }
            ]}
            value={roleFilter}
            onChange={setRoleFilter}
            className="w-full md:w-48"
          />
          {currentUser?.role === 'admin' && (
            <Select
              options={[
                { value: 'all', label: 'Tous les cabinets' },
                ...cabinets.map(cabinet => ({
                  value: cabinet.id,
                  label: cabinet.name
                }))
              ]}
              value={cabinetFilter}
              onChange={setCabinetFilter}
              className="w-full md:w-48"
            />
          )}
        </div> */}

        {usersLoading ? (
          <div className="text-center py-8">
            <p className="text-gray-500">Chargement des utilisateurs...</p>
          </div>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell isHeader>Utilisateur</TableCell>
                <TableCell isHeader>Email</TableCell>
                <TableCell isHeader>Téléphone</TableCell>
                <TableCell isHeader>Rôle</TableCell>
                {currentUser?.role === 'admin' && <TableCell isHeader>Cabinet</TableCell>}
                {/* <TableCell isHeader>Statut</TableCell> */}
                <TableCell isHeader align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <Avatar src={user.avatar} alt={`${user.firstName} ${user.lastName}`} size="sm" />
                      <div>
                        <div className="font-medium text-gray-900">
                          {user.firstName} {user.lastName}
                        </div>
                        {user.id === currentUser?.id && (
                          <span className="text-xs text-blue-600">(Vous)</span>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.phone || '-'}</TableCell>
                  <TableCell>{getRoleBadge(user.role)}</TableCell>
                  {currentUser?.role === 'admin' && (
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Building size={16} className="text-gray-400" />
                        <span>{user.cabinet ? getCabinetName(user.cabinet) : 'Aucun'}</span>
                      </div>
                    </TableCell>
                  )}
                  {/* <TableCell>
                    <Badge variant={user.isActive !== false ? 'success' : 'warning'}>
                      {user.isActive !== false ? 'Actif' : 'Inactif'}
                    </Badge>
                  </TableCell> */}
                  <TableCell align="right">
                    <div className="flex items-center justify-end space-x-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        icon={<Pencil size={16} />}
                        onClick={() => openEditForm(user)}
                      >
                        <span className="sr-only">Modifier</span>
                    </Button>

                      {/* <Button
                        variant="ghost" size="sm"
                        icon={<Key size={16} />}
                        // onClick={() => handleResetPassword(user.id)}
                        disabled={user.id === currentUser?.id}
                      >
                        <span className="sr-only">Réinitialiser mot de passe</span>
                      </Button> */}
                      {/* Gestion activation/désactivation ici au besoin */}
                      {/* 
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={user.isActive !== false ? <UserX size={16} /> : <UserCheck size={16} />}
                        onClick={() => handleToggleUserStatus(user.id, user.isActive !== false)}
                        disabled={user.id === currentUser?.id}
                      >
                        <span className="sr-only">{user.isActive !== false ? 'Désactiver' : 'Activer'}</span>
                      </Button>
                      */}
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<Trash2 size={16} />}
                        onClick={() => handleDeleteUser(user.id)}
                        disabled={user.id === currentUser?.id}
                      >
                        <span className="sr-only">Supprimer</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<MoreHorizontal size={16} />}
                      >
                        <span className="sr-only">Plus</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredUsers.length === 0 && !usersLoading && (
                <TableRow>
                  <td colSpan={currentUser?.role === 'admin' ? 7 : 6} className="text-center py-8">
                    <p className="text-gray-500">Aucun utilisateur trouvé</p>
                  </td>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
};

export default Users;