/**
 * TicketsPage Component
 * Main page for ticket management with list, create, and detail views
 * Optimized with useCallback to prevent unnecessary rerenders
 * Requirements: 2.3, 2.4, 2.5, 12.1, 20.1, 20.2, 20.5, 36.1
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Plus } from 'lucide-react';
import TicketList from '../../components/tickets/TicketList';
import TicketDetail from '../../components/tickets/TicketDetail';
import TicketForm from '../../components/tickets/TicketForm';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { ErrorState } from '../../components/common';
import { getTickets, createTicket } from '../../services/ticketService';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../context/NotificationContext';
import { useTranslation } from '../../context/TranslationContext';
import { useErrorHandler } from '../../hooks/useErrorHandler';

const TicketsPage = () => {
  const { user } = useAuth();
  const { showSuccess } = useNotification();
  const { t } = useTranslation();
  const { error, isNetworkError: isNetErr, handleError, clearError } = useErrorHandler({
    context: 'TicketsPage'
  });
  
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadTickets();
  }, [filters]);

  const loadTickets = useCallback(async () => {
    try {
      setLoading(true);
      clearError(); // Clear previous errors
      
      // Apply role-based filtering
      const queryFilters = { ...filters };
      if (user?.role === 'Registrirani_Korisnik') {
        queryFilters.creatorId = user.id;
      } else if (user?.role === 'Tehničar') {
        queryFilters.assigneeId = user.id;
      }
      
      const data = await getTickets(queryFilters);
      setTickets(data.tickets || data);
    } catch (err) {
      // Use centralized error handling - Requirements: 20.1, 20.2, 20.5
      handleError(err, {
        customMessage: t('tickets.loadError')
      });
    } finally {
      setLoading(false);
    }
  }, [filters, user, clearError, handleError, t]);

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  const handleTicketClick = useCallback((ticket) => {
    setSelectedTicketId(ticket.id);
    setIsDetailModalOpen(true);
  }, []);

  const handleCreateTicket = useCallback(async (formData) => {
    try {
      setCreating(true);
      const newTicket = await createTicket(formData);
      setTickets(prev => [newTicket, ...prev]);
      setIsCreateModalOpen(false);
      showSuccess(t('tickets.createSuccess'));
    } catch (err) {
      // Let the form component handle field errors
      // This will bubble up to form's error handling
      throw err;
    } finally {
      setCreating(false);
    }
  }, [showSuccess, t]);

  const handleTicketUpdate = useCallback((updatedTicket) => {
    setTickets(prev =>
      prev.map(ticket =>
        ticket.id === updatedTicket.id ? updatedTicket : ticket
      )
    );
  }, []);

  const handleTicketDelete = useCallback((ticketId) => {
    setTickets(prev => prev.filter(ticket => ticket.id !== ticketId));
    setIsDetailModalOpen(false);
  }, []);

  const canCreateTicket = user?.role !== 'Posjetitelj';

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">{t('tickets.title')}</h1>
            <p className="text-gray-400 mt-1">
              {canCreateTicket 
                ? t('tickets.myTickets')
                : 'Pregledajte tikete'}
            </p>
          </div>
          {canCreateTicket && (
            <Button
              variant="primary"
              onClick={() => setIsCreateModalOpen(true)}
            >
              <Plus size={20} className="mr-2" />
              {t('tickets.newTicket')}
            </Button>
          )}
        </div>

        {/* Error Display with Retry - Requirements: 20.1, 20.2, 20.5 */}
        {error && (
          <div className="mb-6">
            <ErrorState
              error={error}
              onRetry={loadTickets}
              isNetworkError={isNetErr}
            />
          </div>
        )}

        {/* Ticket List */}
        <TicketList
          tickets={tickets}
          loading={loading}
          onTicketClick={handleTicketClick}
          onFilterChange={handleFilterChange}
          showCreateButton={false} // We have our own button in the header
        />

        {/* Create Ticket Modal */}
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title={t('tickets.newTicket')}
          size="large"
        >
          <TicketForm
            onSubmit={handleCreateTicket}
            onCancel={() => setIsCreateModalOpen(false)}
            isLoading={creating}
          />
        </Modal>

        {/* Ticket Detail Modal */}
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title={t('tickets.ticketDetails')}
          size="xlarge"
        >
          {selectedTicketId && (
            <TicketDetail
              ticketId={selectedTicketId}
              onClose={() => setIsDetailModalOpen(false)}
              onUpdate={handleTicketUpdate}
              onDelete={handleTicketDelete}
            />
          )}
        </Modal>
      </div>
    </div>
  );
};

export default TicketsPage;
