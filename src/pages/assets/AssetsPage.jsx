/**
 * Assets Page
 * Main page for IT asset management with list, create, detail, and edit views
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9, 12.1, 17.3
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Package } from 'lucide-react';
import AssetCard from '../../components/assets/AssetCard';
import AssetDetail from '../../components/assets/AssetDetail';
import AssetForm from '../../components/assets/AssetForm';
import AssetFilters from '../../components/assets/AssetFilters';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { getAssets, createAsset, updateAsset } from '../../services/assetService';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../context/NotificationContext';
import { handleApiError, isNetworkError } from '../../utils/errorHandler';

const AssetsPage = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useNotification();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({});
  const [selectedAssetId, setSelectedAssetId] = useState(null);
  const [editingAsset, setEditingAsset] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadAssets();
  }, [filters]);

  const loadAssets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAssets(filters);
      // API may return {assets, pagination} or just assets array
      const assetsArray = response.assets || response.data || response;
      setAssets(Array.isArray(assetsArray) ? assetsArray : []);
    } catch (err) {
      const errorMessage = handleApiError(err, 'AssetsPage.loadAssets');
      setError(errorMessage);
      
      if (isNetworkError(err)) {
        showError('Greška u mreži. Provjerite vezu.');
      } else {
        showError('Greška pri učitavanju imovine');
      }
    } finally {
      setLoading(false);
    }
  }, [filters, showError]);

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  const handleAssetClick = useCallback((asset) => {
    setSelectedAssetId(asset.id);
    setIsDetailModalOpen(true);
  }, []);

  const handleCreateAsset = useCallback(async (formData) => {
    try {
      setSubmitting(true);
      const newAsset = await createAsset(formData);
      setAssets(prev => [newAsset, ...prev]);
      setIsCreateModalOpen(false);
      showSuccess('Imovina je uspješno kreirana');
    } catch (err) {
      const errorMessage = handleApiError(err, 'AssetsPage.handleCreateAsset');
      showError(errorMessage);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, [showSuccess, showError]);

  const handleEditAsset = useCallback(async (formData) => {
    try {
      setSubmitting(true);
      const updatedAsset = await updateAsset(editingAsset.id, formData);
      setAssets(prev =>
        prev.map(asset =>
          asset.id === updatedAsset.id ? updatedAsset : asset
        )
      );
      setIsEditModalOpen(false);
      setEditingAsset(null);
      showSuccess('Imovina je uspješno ažurirana');
    } catch (err) {
      const errorMessage = handleApiError(err, 'AssetsPage.handleEditAsset');
      showError(errorMessage);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, [editingAsset, showSuccess, showError]);

  const handleAssetUpdate = useCallback((updatedAsset) => {
    setAssets(prev =>
      prev.map(asset =>
        asset.id === updatedAsset.id ? updatedAsset : asset
      )
    );
  }, []);

  const handleAssetDelete = useCallback((assetId) => {
    setAssets(prev => prev.filter(asset => asset.id !== assetId));
    setIsDetailModalOpen(false);
  }, []);

  const handleEditClick = useCallback((asset) => {
    setEditingAsset(asset);
    setIsDetailModalOpen(false);
    setIsEditModalOpen(true);
  }, []);

  // Check if user can create assets (Tehničar or Administrator)
  const canCreateAsset = user?.role === 'Tehničar' || user?.role === 'Administrator';

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Package className="h-8 w-8 text-blue-500" />
              <h1 className="text-3xl font-bold text-white">Imovina</h1>
            </div>
            <p className="text-gray-400 mt-1">
              {canCreateAsset 
                ? 'Pregledajte, kreirajte i upravljajte IT imovinom'
                : 'Pregledajte IT imovinu organizacije'}
            </p>
          </div>
          {canCreateAsset && (
            <Button
              variant="primary"
              onClick={() => setIsCreateModalOpen(true)}
            >
              <Plus size={20} className="mr-2" />
              Nova imovina
            </Button>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 bg-red-900/20 border border-red-700 rounded-lg p-4 text-red-400">
            {error}
          </div>
        )}

        {/* Filters */}
        <div className="mb-6">
          <AssetFilters 
            onFilterChange={handleFilterChange}
            initialFilters={filters}
          />
        </div>

        {/* Assets Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <LoadingSkeleton key={i} className="h-64 rounded-lg" />
            ))}
          </div>
        ) : assets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assets
              .filter((asset) => {
                // Client-side search filtering
                if (!filters.search) return true;
                const searchLower = filters.search.toLowerCase();
                return (
                  asset.name?.toLowerCase().includes(searchLower) ||
                  asset.model?.toLowerCase().includes(searchLower) ||
                  asset.serialNumber?.toLowerCase().includes(searchLower) ||
                  asset.manufacturer?.toLowerCase().includes(searchLower)
                );
              })
              .map((asset) => (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  onClick={handleAssetClick}
                />
              ))}
          </div>
        ) : (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-12 text-center">
            <Package className="h-16 w-16 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400 text-lg mb-2">
              {filters.type || filters.status || filters.location || filters.search
                ? 'Nema imovine koja odgovara odabranim filterima'
                : 'Nema imovine za prikaz'}
            </p>
            {canCreateAsset && !filters.type && !filters.status && !filters.location && !filters.search && (
              <Button
                variant="primary"
                onClick={() => setIsCreateModalOpen(true)}
                className="mt-4"
              >
                <Plus size={20} className="mr-2" />
                Dodaj prvu imovinu
              </Button>
            )}
          </div>
        )}

        {/* Create Asset Modal */}
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Nova imovina"
          size="large"
        >
          <AssetForm
            onSubmit={handleCreateAsset}
            onCancel={() => setIsCreateModalOpen(false)}
            isLoading={submitting}
          />
        </Modal>

        {/* Edit Asset Modal */}
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingAsset(null);
          }}
          title="Uredi imovinu"
          size="large"
        >
          {editingAsset && (
            <AssetForm
              asset={editingAsset}
              onSubmit={handleEditAsset}
              onCancel={() => {
                setIsEditModalOpen(false);
                setEditingAsset(null);
              }}
              isLoading={submitting}
            />
          )}
        </Modal>

        {/* Asset Detail Modal */}
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title="Detalji imovine"
          size="xlarge"
        >
          {selectedAssetId && (
            <AssetDetail
              assetId={selectedAssetId}
              onClose={() => setIsDetailModalOpen(false)}
              onUpdate={handleAssetUpdate}
              onDelete={handleAssetDelete}
              onEdit={handleEditClick}
            />
          )}
        </Modal>
      </div>
    </div>
  );
};

export default AssetsPage;
