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
import { getUsersByRole } from '../../services/userService';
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
  const [activeTab, setActiveTab] = useState('assigned-to-me'); // For Tehničar tabs
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [technicians, setTechnicians] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  });

  useEffect(() => {
    // Reset to first page when tab changes
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [activeTab]);

  // Load technicians for filter dropdown (for Admin and Tehničar on 'all' tab)
  useEffect(() => {
    const loadTechnicians = async () => {
      // Load technicians for Admin or Tehničar on 'all' tab
      const shouldLoadTechnicians = 
        user?.role === 'Administrator' || 
        (user?.role === 'Tehničar' && activeTab === 'all');
      
      if (shouldLoadTechnicians) {
        try {
          const techList = await getUsersByRole('Tehničar');
          setTechnicians(techList);
        } catch (err) {
          console.error('Failed to load technicians:', err);
          // Don't show error to user, filter will just be empty
        }
      } else {
        // Clear technicians if not needed
        setTechnicians([]);
      }
    };
    
    loadTechnicians();
  }, [user, activeTab]);

  useEffect(() => {
    loadTickets();
  }, [filters, activeTab, pagination.page, pagination.limit]);

  const loadTickets = useCallback(async () => {
    try {
      setLoading(true);
      clearError(); // Clear previous errors
      
      // Apply role-based filtering
      const queryFilters = { 
        ...filters,
        page: pagination.page,
        limit: pagination.limit
      };
      
      if (user?.role === 'Registrirani_Korisnik') {
        queryFilters.creatorId = user.id;
      } else if (user?.role === 'Tehničar') {
        // Apply tab-based filtering for Tehničar
        if (activeTab === 'unassigned') {
          queryFilters.assigneeId = 'unassigned'; // Filter for unassigned tickets
          // Exclude archived tickets on server side
          queryFilters.excludeStatuses = ['Zatvoreno', 'Riješeno'];
        } else if (activeTab === 'assigned-to-me') {
          queryFilters.assigneeId = user.id || user.userId; // Support both id and userId
          // Exclude archived tickets on server side
          queryFilters.excludeStatuses = ['Zatvoreno', 'Riješeno'];
        } else if (activeTab === 'archive') {
          // Archive: Show ONLY Zatvoreno OR Riješeno (server-side filtering)
          queryFilters.statuses = ['Zatvoreno', 'Riješeno'];
        } else if (activeTab === 'all') {
          // All tickets but exclude archived ones
          queryFilters.excludeStatuses = ['Zatvoreno', 'Riješeno'];
        }
      }
      
      const data = await getTickets(queryFilters);
      const ticketsList = data.tickets || data;
      
      // Update pagination info
      if (data.pagination) {
        setPagination(data.pagination);
      }
      
      setTickets(ticketsList);
    } catch (err) {
      // Use centralized error handling - Requirements: 20.1, 20.2, 20.5
      handleError(err, {
        customMessage: t('tickets.loadError')
      });
    } finally {
      setLoading(false);
    }
  }, [filters, activeTab, user, clearError, handleError, t, pagination.page, pagination.limit]);

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters);
    // Reset to first page when filters change
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  const handlePageChange = useCallback((newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  }, []);

  const handleItemsPerPageChange = useCallback((newLimit) => {
    setPagination(prev => ({ ...prev, limit: newLimit, page: 1 }));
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

  const canCreateTicket = user?.role !== 'Posjetitelj';
  const isTechnician = user?.role === 'Tehničar';

  const handleTicketUpdate = useCallback((updatedTicket) => {
    setTickets(prev => {
      // Check if the updated ticket should still be in the current view
      let shouldKeep = true;
      let shouldAdd = false;
      
      if (isTechnician) {
        if (activeTab === 'assigned-to-me' || activeTab === 'all' || activeTab === 'unassigned') {
          // Remove if status is Zatvoreno or Riješeno (these go to archive)
          shouldKeep = updatedTicket.status !== 'Zatvoreno' && updatedTicket.status !== 'Riješeno';
        } else if (activeTab === 'archive') {
          // Archive should only show Zatvoreno tickets
          const wasInArchive = prev.some(ticket => ticket.id === updatedTicket.id);
          shouldKeep = updatedTicket.status === 'Zatvoreno';
          
          // If ticket is now closed but wasn't in archive before, add it
          if (!wasInArchive && updatedTicket.status === 'Zatvoreno') {
            shouldAdd = true;
          }
        }
        
        // Additional check for unassigned tab
        if (activeTab === 'unassigned' && shouldKeep) {
          // Remove if now has an assignee
          shouldKeep = !updatedTicket.assigneeId;
        }
      }
      
      // If we should add this ticket (new archive entry)
      if (shouldAdd) {
        return [updatedTicket, ...prev];
      }
      
      if (!shouldKeep) {
        // Remove the ticket from the current view
        return prev.filter(ticket => ticket.id !== updatedTicket.id);
      }
      
      // Update the ticket in the list
      return prev.map(ticket =>
        ticket.id === updatedTicket.id ? updatedTicket : ticket
      );
    });
  }, [isTechnician, activeTab]);

  const handleTicketDelete = useCallback((ticketId) => {
    setTickets(prev => prev.filter(ticket => ticket.id !== ticketId));
    setIsDetailModalOpen(false);
  }, []);

  // Tab configuration for Tehničar with dynamic counts
  const getTechnicianTabs = useCallback(() => {
    if (!isTechnician) return [];
    
    return [
      { 
        id: 'unassigned', 
        label: 'Nedodijeljeni'
      },
      { 
        id: 'assigned-to-me', 
        label: 'Dodijeljeni meni'
      },
      { 
        id: 'all', 
        label: 'Svi tiketi'
      },
      { 
        id: 'archive', 
        label: 'Arhiva'
      }
    ];
  }, [isTechnician]);

  const technicianTabs = getTechnicianTabs();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">{t('tickets.title')}</h1>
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

        {/* Tabs for Tehničar */}
        {isTechnician && (
          <div className="mb-6">
            <div className="border-b border-gray-700">
              <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                {technicianTabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`
                        whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors
                        ${isActive
                          ? 'border-blue-500 text-blue-400'
                          : 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-300'
                        }
                      `}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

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
          assignees={technicians} // Pass technicians for assignee filter
          hideAssigneeFilter={isTechnician && (activeTab === 'assigned-to-me' || activeTab === 'unassigned' || activeTab === 'archive')}
          hideStatusFilter={isTechnician && activeTab === 'archive'}
          pagination={pagination}
          onPageChange={handlePageChange}
          onItemsPerPageChange={handleItemsPerPageChange}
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
