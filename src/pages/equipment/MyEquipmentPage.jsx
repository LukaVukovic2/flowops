/**
 * MyEquipmentPage Component
 * Shows equipment assigned to the current user (read-only)
 * Requirements: 8.4, 12.1, 17.3
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import AssetCard from '../../components/assets/AssetCard';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { handleApiError } from '../../utils/errorHandler';
import apiClient from '../../services/api';

const MyEquipmentPage = () => {
  const { user } = useAuth();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    fetchMyAssets();
  }, [pagination.page]);

  const fetchMyAssets = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/assets/my-assets', {
        params: {
          page: pagination.page,
          limit: pagination.limit,
        },
      });

      // Handle wrapped response
      const data = response.data?.data || response.data;
      setAssets(data.assets || []);
      setPagination((prev) => ({
        ...prev,
        total: data.total || 0,
        totalPages: data.totalPages || 0,
      }));
    } catch (err) {
      const errorMessage = handleApiError(err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading && assets.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSkeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Moja oprema</h1>
        <p className="text-gray-400">
          Pregled opreme koja vam je dodijeljena
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/20 border border-red-700 rounded-lg p-4 mb-6">
          <p className="text-red-300">{error}</p>
          <Button
            variant="secondary"
            size="small"
            onClick={fetchMyAssets}
            className="mt-2"
          >
            Pokušaj ponovno
          </Button>
        </div>
      )}

      {/* Assets List */}
      {!error && assets.length === 0 ? (
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-12 text-center">
          <div className="text-gray-400 mb-4">
            <svg
              className="w-16 h-16 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            <h3 className="text-xl font-semibold mb-2">Nema dodijeljene opreme</h3>
            <p className="text-gray-500">
              Trenutno vam nije dodijeljena nikakva oprema.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {assets.map((asset) => (
              <AssetCard
                key={asset.asset_id}
                asset={asset}
                onClick={() => {
                  // Optionally navigate to asset detail if needed
                  // For now, cards are just informational
                }}
                showActions={false}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-gray-700 pt-6">
              <div className="text-gray-400">
                Stranica {pagination.page} od {pagination.totalPages} (ukupno{' '}
                {pagination.total} stavki)
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="small"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                >
                  Prethodna
                </Button>
                <Button
                  variant="secondary"
                  size="small"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                >
                  Sljedeća
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Info Box */}
      <div className="mt-8 bg-blue-900/20 border border-blue-700 rounded-lg p-4">
        <h3 className="text-blue-300 font-semibold mb-2">Informacije</h3>
        <ul className="text-blue-400 text-sm space-y-1 list-disc list-inside">
          <li>Ovdje možete pregledati opremu koja vam je dodijeljena</li>
          <li>Prilikom stvaranja tiketa možete referencirati ovu opremu</li>
          <li>Za promjene ili pitanja kontaktirajte IT odjel</li>
        </ul>
      </div>
    </div>
  );
};

export default MyEquipmentPage;
