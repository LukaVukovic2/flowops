/**
 * TicketForm Component
 * Form for creating and editing tickets
 * Requirements: 2.1, 2.10, 12.1, 12.6, 15.8
 */

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Input from '../common/Input';
import Textarea from '../common/Textarea';
import Select from '../common/Select';
import Button from '../common/Button';
import { ticketSchema } from '../../schemas/ticketSchemas';
import { getAssignableUsers } from '../../services/userService';
import { useAuth } from '../../hooks/useAuth';
import apiClient from '../../services/api';

const TicketForm = ({ ticket = null, onSubmit, onCancel, isLoading = false }) => {
  const { user } = useAuth();
  const [technicians, setTechnicians] = useState([]);
  const [loadingTechnicians, setLoadingTechnicians] = useState(false);
  const [assets, setAssets] = useState([]);
  const [loadingAssets, setLoadingAssets] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const isEditing = !!ticket;
  const canAssign = user?.role === 'Administrator'; // Only Administrator can assign tickets

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue
  } = useForm({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      title: ticket?.title || '',
      description: ticket?.description || '',
      priority: ticket?.priority || 'Srednji',
      assigneeId: ticket?.assigneeId || '',
      assetId: ticket?.assetId || ''
    }
  });

  // Reset form when ticket changes (for edit mode)
  useEffect(() => {
    if (ticket) {
      setValue('title', ticket.title || '');
      setValue('description', ticket.description || '');
      setValue('priority', ticket.priority || 'Srednji');
      // Set these after a small delay to ensure dropdowns are populated
      setTimeout(() => {
        setValue('assigneeId', ticket.assigneeId || '');
        setValue('assetId', ticket.assetId || '');
      }, 100);
    }
  }, [ticket, setValue]);

  // Also set values when technicians or assets are loaded
  useEffect(() => {
    if (ticket && technicians.length > 0) {
      setValue('assigneeId', ticket.assigneeId || '');
    }
  }, [technicians, ticket, setValue]);

  useEffect(() => {
    if (ticket && assets.length > 0) {
      setValue('assetId', ticket.assetId || '');
    }
  }, [assets, ticket, setValue]);

  // Load technicians for assignment dropdown
  useEffect(() => {
    if (canAssign) {
      loadTechnicians();
    }
    loadUserAssets();
  }, [canAssign, ticket?.assetId]); // Add ticket.assetId as dependency

  const loadUserAssets = async () => {
    try {
      setLoadingAssets(true);
      // For regular users, load their assigned assets
      // For IT staff, they can reference any asset
      const endpoint = user?.role === 'Registrirani_Korisnik' 
        ? '/assets/my-assets' 
        : '/assets';
      
      const response = await apiClient.get(endpoint, {
        params: { limit: 100 } // Remove status filter to avoid validation error
      });
      
      const data = response.data?.data || response.data;
      let assetsList = data.assets || [];
      
      // If editing a ticket with an existing asset, fetch and include it if not already in the list
      if (ticket?.assetId && !assetsList.find(a => a.id === ticket.assetId)) {
        try {
          const assetResponse = await apiClient.get(`/assets/${ticket.assetId}`);
          const existingAsset = assetResponse.data?.data || assetResponse.data;
          if (existingAsset) {
            // Add the existing asset to the beginning of the list
            assetsList = [existingAsset, ...assetsList];
          }
        } catch (assetError) {
          console.error('Failed to load existing asset:', assetError);
          // Continue without the existing asset
        }
      }
      
      setAssets(assetsList);
    } catch (error) {
      console.error('Failed to load assets:', error);
      setAssets([]);
    } finally {
      setLoadingAssets(false);
    }
  };

  const loadTechnicians = async () => {
    try {
      setLoadingTechnicians(true);
      const response = await getAssignableUsers(100);
      // Extract users from response format: {success: true, data: {users: [], total: X}}
      const usersList = response.data?.users || response.users || [];
      // Filter for Tehničar and Administrator roles
      const techList = usersList.filter(u => 
        u.role === 'Tehničar' || u.role === 'Administrator'
      );
      setTechnicians(techList);
    } catch (error) {
      console.error('Failed to load technicians:', error);
      setTechnicians([]);
    } finally {
      setLoadingTechnicians(false);
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Datoteka je prevelika. Maksimalna veličina je 5MB.');
      return;
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      setUploadError('Nepodržani format. Dozvoljeni: JPEG, PNG, GIF, WebP, PDF');
      return;
    }

    try {
      setUploading(true);
      setUploadError(null);

      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post('/upload/ticket-attachment', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const data = response.data?.data || response.data;
      setUploadedFile({
        url: data.url,
        name: file.name,
      });
    } catch (error) {
      console.error('Upload error:', error);
      let errorMsg = 'Greška pri učitavanju datoteke';
      
      if (error.response?.data?.error?.message) {
        errorMsg = error.response.data.error.message;
      } else if (error.response?.status === 500) {
        errorMsg = 'Greška servera. Supabase Storage možda nije pravilno konfiguriran.';
      }
      
      setUploadError(errorMsg);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setUploadError(null);
  };

  const handleFormSubmit = (data) => {
    // Send assigneeId, assetId, and attachmentUrl as string (UUID) or null
    const formData = {
      ...data,
      assigneeId: data.assigneeId || null,
      assetId: data.assetId || null,
      attachmentUrl: uploadedFile?.url || null,
    };
    onSubmit(formData);
  };

  const priorityOptions = [
    { value: 'Niski', label: 'Niski' },
    { value: 'Srednji', label: 'Srednji' },
    { value: 'Visoki', label: 'Visoki' },
    { value: 'Hitni', label: 'Hitni' }
  ];

  const technicianOptions = [
    { value: '', label: 'Nije dodijeljen' },
    ...technicians.map(tech => ({
      value: tech.id,
      label: `${tech.firstName} ${tech.lastName}`
    }))
  ];

  const assetOptions = [
    { value: '', label: '-- Nije povezano s imovinom --' },
    ...assets.map(asset => ({
      value: asset.id,
      label: `${asset.name}${asset.serial_number ? ` (SN: ${asset.serial_number})` : ''}`
    }))
  ];

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/* Title */}
      <Input
        label="Naslov"
        name="title"
        placeholder="Unesite naslov tiketa"
        required
        error={errors.title?.message}
        {...register('title')}
      />

      {/* Description */}
      <Textarea
        label="Opis"
        name="description"
        placeholder="Detaljno opišite problem ili zahtjev"
        rows={6}
        required
        error={errors.description?.message}
        {...register('description')}
      />

      {/* Priority */}
      <Select
        label="Prioritet"
        name="priority"
        options={priorityOptions}
        required
        error={errors.priority?.message}
        {...register('priority')}
      />

      {/* Asset Selection */}
      <div>
        <Select
          label="Povezana imovina"
          name="assetId"
          options={assetOptions}
          disabled={loadingAssets}
          error={errors.assetId?.message}
          {...register('assetId')}
        />
        <p className="text-sm text-gray-400 mt-1">
          {user?.role === 'Registrirani_Korisnik'
            ? 'Odaberite opremu koja vam je dodijeljena i na koju se odnosi ovaj tiket'
            : 'Odaberite opremu na koju se odnosi ovaj tiket (opcionalno)'}
        </p>
      </div>

      {/* Assignee (only for Administrator) */}
      {canAssign && (
        <Select
          label="Dodijeljen"
          name="assigneeId"
          options={technicianOptions}
          disabled={loadingTechnicians}
          error={errors.assigneeId?.message}
          {...register('assigneeId')}
        />
      )}

      {/* File Upload */}
      <div>
        <label className="label">
          Prilog (slika ili PDF)
        </label>
        
        {!uploadedFile ? (
          <div>
            <input
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"
              onChange={handleFileChange}
              disabled={uploading}
              className="block w-full text-sm text-gray-300
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-600 file:text-white
                hover:file:bg-blue-700
                file:cursor-pointer
                disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <p className="text-sm text-gray-400 mt-1">
              Maksimalna veličina: 5MB. Formati: JPEG, PNG, GIF, WebP, PDF
            </p>
          </div>
        ) : (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-sm text-gray-300">{uploadedFile.name}</span>
            </div>
            <button
              type="button"
              onClick={handleRemoveFile}
              className="text-red-400 hover:text-red-300 text-sm"
            >
              Ukloni
            </button>
          </div>
        )}

        {uploading && (
          <p className="text-sm text-blue-400 mt-2">Učitavanje...</p>
        )}

        {uploadError && (
          <p className="text-sm text-red-400 mt-2">{uploadError}</p>
        )}
      </div>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-4">
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isLoading}
          >
            Odustani
          </Button>
        )}
        <Button
          type="submit"
          variant="primary"
          loading={isLoading}
          disabled={isLoading}
        >
          {isEditing ? 'Spremi' : 'Kreiraj'}
        </Button>
      </div>
    </form>
  );
};

export default TicketForm;
