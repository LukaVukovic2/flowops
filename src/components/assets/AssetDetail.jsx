/**
 * AssetDetail Component
 * Displays full asset details with linked tickets
 * Requirements: 8.4, 8.6, 8.7, 12.1
 */

import React, { useState, useEffect } from 'react';
import { Package, MapPin, Calendar, Hash, Edit, Trash2, ExternalLink } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../context/NotificationContext';
import Badge from '../common/Badge';
import Button from '../common/Button';
import Modal from '../common/Modal';
import LoadingSkeleton from '../common/LoadingSkeleton';
import { formatDate, formatDateTime } from '../../utils/dateFormatter';
import { getAssetById, deleteAsset, getAssetTickets } from '../../services/assetService';

const AssetDetail = ({ assetId, onClose, onUpdate, onDelete, onEdit }) => {
  const { user } = useAuth();
  const { showSuccess, showError } = useNotification();
  const [asset, setAsset] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    loadAsset();
    loadTickets();
  }, [assetId]);

  const loadAsset = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAssetById(assetId);
      setAsset(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Greška pri učitavanju imovine');
      console.error('Failed to load asset:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadTickets = async () => {
    try {
      setLoadingTickets(true);
      const data = await getAssetTickets(assetId);
      // Handle different response formats
      const ticketsArray = data?.tickets || data?.data || data || [];
      setTickets(Array.isArray(ticketsArray) ? ticketsArray : []);
    } catch (err) {
      console.error('Failed to load tickets:', err);
      setTickets([]);
    } finally {
      setLoadingTickets(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await deleteAsset(assetId);
      showSuccess('Imovina je uspješno obrisana');
      onDelete?.(assetId);
      onClose?.();
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Greška pri brisanju imovine';
      setError(errorMessage);
      showError(errorMessage);
      console.error('Failed to delete asset:', err);
    } finally {
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  // Check permissions - only Administrators can delete
  const canEdit = user?.role === 'Administrator' || user?.role === 'Tehničar';
  const canDelete = user?.role === 'Administrator';

  if (loading) {
    return (
      <div className="space-y-4">
        <LoadingSkeleton className="h-8 w-3/4" />
        <LoadingSkeleton className="h-32 w-full" />
        <LoadingSkeleton className="h-4 w-full" />
        <LoadingSkeleton className="h-4 w-2/3" />
      </div>
    );
  }

  if (error || !asset) {
    return (
      <div className="text-center py-8">
        <p className="text-red-400 mb-4">{error || 'Imovina nije pronađena'}</p>
        <Button variant="secondary" onClick={onClose}>
          Zatvori
        </Button>
      </div>
    );
  }

  // Map status to badge variant
  const statusVariant = {
    'Active': 'success',
    'Inactive': 'default',
    'Maintenance': 'warning',
    'Retired': 'danger'
  }[asset.status] || 'default';

  const typeVariant = {
    'Hardware': 'info',
    'Software': 'success',
    'Network': 'warning',
    'Peripheral': 'default'
  }[asset.type] || 'default';

  return (
    <div className="space-y-6">
      {/* Header with badges and actions */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Badge variant={typeVariant}>{asset.type}</Badge>
          <Badge variant={statusVariant}>{asset.status}</Badge>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {canEdit && (
            <Button
              variant="secondary"
              size="small"
              onClick={() => onEdit?.(asset)}
            >
              <Edit size={16} className="mr-1" />
              Uredi
            </Button>
          )}
          
          {canDelete && (
            <Button
              variant="danger"
              size="small"
              onClick={() => setShowDeleteConfirm(true)}
            >
              <Trash2 size={16} className="mr-1" />
              Obriši
            </Button>
          )}
        </div>
      </div>

      {/* Asset Name */}
      <h1 className="text-3xl font-bold text-white">
        <Package className="inline-block mr-2 mb-1" size={32} />
        {asset.name}
      </h1>

      {/* Asset Details Grid */}
      <div className="bg-gray-800/50 rounded-lg p-6 space-y-4">
        <h2 className="text-xl font-semibold text-white mb-4">Detalji</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-300">
          {/* Manufacturer */}
          {asset.manufacturer && (
            <div>
              <p className="text-sm text-gray-400 mb-1">Proizvođač</p>
              <p className="font-medium">{asset.manufacturer}</p>
            </div>
          )}

          {/* Model */}
          {asset.model && (
            <div>
              <p className="text-sm text-gray-400 mb-1">Model</p>
              <p className="font-medium">{asset.model}</p>
            </div>
          )}

          {/* Serial Number */}
          {asset.serial_number && (
            <div>
              <p className="text-sm text-gray-400 mb-1">Serijski broj</p>
              <p className="font-mono text-sm">{asset.serial_number}</p>
            </div>
          )}

          {/* Location */}
          {asset.location && (
            <div>
              <p className="text-sm text-gray-400 mb-1">Lokacija</p>
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-gray-500" />
                <p>{asset.location}</p>
              </div>
            </div>
          )}

          {/* Assigned User */}
          {asset.assigned_to_user && (
            <div>
              <p className="text-sm text-gray-400 mb-1">Dodijeljeno korisniku</p>
              <p className="font-medium">
                {asset.assigned_to_user.first_name} {asset.assigned_to_user.last_name}
                <span className="text-sm text-gray-400 ml-2">
                  ({asset.assigned_to_user.email})
                </span>
              </p>
            </div>
          )}

          {/* Purchase Date */}
          {asset.purchase_date && (
            <div>
              <p className="text-sm text-gray-400 mb-1">Datum kupovine</p>
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-gray-500" />
                <p>{formatDate(asset.purchase_date)}</p>
              </div>
            </div>
          )}

          {/* Warranty Expiry */}
          {asset.warranty_expiry && (
            <div>
              <p className="text-sm text-gray-400 mb-1">Istek garancije</p>
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-gray-500" />
                <p>{formatDate(asset.warranty_expiry)}</p>
              </div>
            </div>
          )}
        </div>

        {/* Notes */}
        {asset.notes && (
          <div className="mt-4 pt-4 border-t border-gray-700">
            <p className="text-sm text-gray-400 mb-2">Bilješke</p>
            <p className="text-gray-300 whitespace-pre-wrap">{asset.notes}</p>
          </div>
        )}
      </div>

      {/* Linked Tickets Section */}
      <div className="bg-gray-800/50 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">
          Povezani tiketi ({tickets.length})
        </h2>
        
        {loadingTickets ? (
          <LoadingSkeleton className="h-20 w-full" />
        ) : tickets.length > 0 ? (
          <div className="space-y-3">
            {tickets.map((ticket) => (
              <div
                key={ticket.id}
                className="bg-gray-700/50 rounded-lg p-4 hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium text-white mb-1">
                      #{ticket.ticket_number} - {ticket.title}
                    </h3>
                    <div className="flex items-center gap-3 text-sm text-gray-400">
                      <Badge variant="default" size="small">
                        {ticket.status}
                      </Badge>
                      <Badge variant="info" size="small">
                        {ticket.priority}
                      </Badge>
                      <span>{formatDateTime(ticket.created_at)}</span>
                    </div>
                  </div>
                  <ExternalLink size={16} className="text-gray-500 flex-shrink-0 ml-2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-center py-8">
            Nema povezanih tiketa
          </p>
        )}
      </div>

      {/* Timestamps */}
      <div className="text-sm text-gray-400 border-t border-gray-700 pt-4">
        <p>Kreirano: {formatDateTime(asset.created_at)}</p>
        {asset.updated_at && asset.updated_at !== asset.created_at && (
          <p>Ažurirano: {formatDateTime(asset.updated_at)}</p>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-900/20 border border-red-700 rounded-lg p-4 text-red-400">
          {error}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="Potvrdi brisanje"
        size="small"
      >
        <div className="space-y-4">
          <p className="text-gray-300">
            Jeste li sigurni da želite obrisati ovu imovinu?
          </p>
          <p className="text-sm text-gray-400">
            Ova radnja se ne može poništiti. Povezani tiketi neće biti obrisani.
          </p>
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => setShowDeleteConfirm(false)}
              disabled={deleting}
            >
              Odustani
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              loading={deleting}
              disabled={deleting}
            >
              Obriši
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AssetDetail;
