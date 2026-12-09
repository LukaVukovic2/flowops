/**
 * AssetForm Component
 * Form for creating and editing assets with validation
 * Requirements: 8.1, 8.4, 12.1, 12.6
 */

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Input from '../common/Input';
import Textarea from '../common/Textarea';
import Select from '../common/Select';
import Button from '../common/Button';
import { assetSchema } from '../../schemas/assetSchemas';
import { getAssignableUsers } from '../../services/userService';
import { useAuth } from '../../hooks/useAuth';

const AssetForm = ({ asset = null, onSubmit, onCancel, isLoading = false }) => {
  const isEditing = !!asset;
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    resolver: zodResolver(assetSchema),
    defaultValues: {
      name: asset?.name || '',
      type: asset?.type || 'Hardver',
      status: asset?.status || 'Aktivno',
      serialNumber: asset?.serial_number || '',
      model: asset?.model || '',
      manufacturer: asset?.manufacturer || '',
      location: asset?.location || '',
      purchaseDate: asset?.purchase_date || '',
      warrantyExpiry: asset?.warranty_expiry || '',
      notes: asset?.notes || '',
      assignedTo: asset?.assigned_to || '',
    },
  });

  // Fetch all users for assignment dropdown
  useEffect(() => {
    const fetchUsers = async () => {
      setLoadingUsers(true);
      try {
        const response = await getAssignableUsers(100);
        console.log('Users response:', response); // Debug log
        // Handle wrapped response format: {success: true, data: {users: [], total: X}}
        const usersList = response.data?.users || response.users || [];
        console.log('Extracted users:', usersList); // Debug log
        setUsers(Array.isArray(usersList) ? usersList : []);
      } catch (error) {
        console.error('Error loading users:', error);
        setUsers([]); // Set empty array on error
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchUsers();
  }, []);

  const handleFormSubmit = (data) => {
    console.log('Form data before cleanup:', data);
    // Clean up empty strings to null
    const formData = {
      name: data.name,
      type: data.type,
      status: data.status,
      serialNumber: data.serialNumber || null,
      model: data.model || null,
      manufacturer: data.manufacturer || null,
      location: data.location || null,
      purchaseDate: data.purchaseDate || null,
      warrantyExpiry: data.warrantyExpiry || null,
      notes: data.notes || null,
      assignedTo: data.assignedTo || null,
    };
    onSubmit(formData);
  };

  const typeOptions = [
    { value: 'Hardver', label: 'Hardver' },
    { value: 'Softver', label: 'Softver' },
    { value: 'Mrežna oprema', label: 'Mrežna oprema' },
    { value: 'Periferija', label: 'Periferija' },
  ];

  const statusOptions = [
    { value: 'Aktivno', label: 'Aktivno' },
    { value: 'Neaktivno', label: 'Neaktivno' },
    { value: 'Održavanje', label: 'Održavanje' },
    { value: 'Otpisano', label: 'Otpisano' },
  ];

  // Build user options for dropdown
  const userOptions = [
    { value: '', label: '-- Nije dodijeljeno --' },
    ...users.map(u => ({
      value: u.id || u.user_id, // Handle both field names
      label: `${u.firstName || u.first_name || 'Unknown'} ${u.lastName || u.last_name || 'User'} (${u.email})`
    }))
  ];

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Name */}
      <Input
        label="Naziv"
        name="name"
        placeholder="Unesite naziv imovine"
        required
        error={errors.name?.message}
        {...register('name')}
      />

      {/* Type and Status - Two columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Tip"
          name="type"
          options={typeOptions}
          required
          error={errors.type?.message}
          {...register('type')}
        />

        <Select
          label="Status"
          name="status"
          options={statusOptions}
          required
          error={errors.status?.message}
          {...register('status')}
        />
      </div>

      {/* Manufacturer and Model - Two columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Proizvođač"
          name="manufacturer"
          placeholder="npr. Dell, HP, Cisco"
          error={errors.manufacturer?.message}
          {...register('manufacturer')}
        />

        <Input
          label="Model"
          name="model"
          placeholder="npr. PowerEdge R740"
          error={errors.model?.message}
          {...register('model')}
        />
      </div>

      {/* Serial Number and Location */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Serijski broj"
          name="serialNumber"
          placeholder="Unesite serijski broj"
          error={errors.serialNumber?.message}
          {...register('serialNumber')}
        />

        <Input
          label="Lokacija"
          name="location"
          placeholder="npr. Serverska soba A, Rack 3"
          error={errors.location?.message}
          {...register('location')}
        />
      </div>

      {/* Assigned To User */}
      <Select
        label="Dodijeljeno korisniku"
        name="assignedTo"
        options={userOptions}
        disabled={loadingUsers}
        error={errors.assignedTo?.message}
        {...register('assignedTo')}
      />

      {/* Purchase Date and Warranty Expiry - Two columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Datum kupovine"
          name="purchaseDate"
          type="date"
          error={errors.purchaseDate?.message}
          {...register('purchaseDate')}
        />

        <Input
          label="Istek garancije"
          name="warrantyExpiry"
          type="date"
          error={errors.warrantyExpiry?.message}
          {...register('warrantyExpiry')}
        />
      </div>

      {/* Notes */}
      <Textarea
        label="Bilješke"
        name="notes"
        placeholder="Dodatne informacije o imovini..."
        rows={4}
        error={errors.notes?.message}
        {...register('notes')}
      />

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-700">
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
          {isEditing ? 'Spremi promjene' : 'Kreiraj imovinu'}
        </Button>
      </div>
    </form>
  );
};

export default AssetForm;
