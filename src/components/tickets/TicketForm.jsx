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

  const isEditing = !!ticket;
  const canAssign = user?.role === 'Administrator'; // Only Administrator can assign tickets

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      title: ticket?.title || '',
      description: ticket?.description || '',
      priority: ticket?.priority || 'Srednja',
      assigneeId: ticket?.assigneeId || '',
      assetId: ticket?.assetId || ''
    }
  });

  // Load technicians for assignment dropdown
  useEffect(() => {
    if (canAssign) {
      loadTechnicians();
    }
    loadUserAssets();
  }, [canAssign]);

  const loadUserAssets = async () => {
    try {
      setLoadingAssets(true);
      // For regular users, load their assigned assets
      // For IT staff, they can reference any asset
      const endpoint = user?.role === 'Registrirani_Korisnik' 
        ? '/assets/my-assets' 
        : '/assets';
      
      const response = await apiClient.get(endpoint, {
        params: { limit: 100, status: 'Active' }
      });
      
      const data = response.data?.data || response.data;
      const assetsList = data.assets || [];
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

  const handleFormSubmit = (data) => {
    // Send assigneeId and assetId as string (UUID) or null
    const formData = {
      ...data,
      assigneeId: data.assigneeId || null,
      assetId: data.assetId || null
    };
    onSubmit(formData);
  };

  const priorityOptions = [
    { value: 'Niska', label: 'Niska' },
    { value: 'Srednja', label: 'Srednja' },
    { value: 'Visoka', label: 'Visoka' },
    { value: 'Hitna', label: 'Hitna' }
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

      {/* Assignee (only for Tehničar and Administrator) */}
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
