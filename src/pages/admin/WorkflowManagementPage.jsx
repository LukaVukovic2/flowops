/**
 * Workflow Management Page
 * Administrator interface for managing workflow automation rules
 * Requirements: 4.10, 12.1
 */

import React, { useState, useEffect } from 'react';
import * as workflowService from '../../services/workflowService.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import Button from '../../components/common/Button.jsx';
import WorkflowCard from '../../components/workflows/WorkflowCard.jsx';
import WorkflowDetailModal from '../../components/workflows/WorkflowDetailModal.jsx';
import { Plus, RefreshCw } from 'lucide-react';

const WorkflowManagementPage = () => {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  
  const { showSuccess, showError } = useNotification();

  // Load workflows on mount
  useEffect(() => {
    loadWorkflows();
  }, []);

  const loadWorkflows = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await workflowService.getWorkflows();
      setWorkflows(data.workflows || data);
    } catch (err) {
      console.error('Error loading workflows:', err);
      setError('Greška pri učitavanju workflow pravila');
      showError('Greška pri učitavanju workflow pravila');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleWorkflow = async (id, newStatus) => {
    try {
      setTogglingId(id);
      await workflowService.toggleWorkflow(id, newStatus);
      
      // Update local state
      setWorkflows(prevWorkflows =>
        prevWorkflows.map(w =>
          w.id === id ? { ...w, isEnabled: newStatus } : w
        )
      );
      
      showSuccess(
        newStatus 
          ? 'Workflow pravilo uspješno aktivirano' 
          : 'Workflow pravilo uspješno pauzirano'
      );
    } catch (err) {
      console.error('Error toggling workflow:', err);
      const message = err.response?.data?.message || 'Greška pri promjeni statusa workflow pravila';
      showError(message);
    } finally {
      setTogglingId(null);
    }
  };

  const handleWorkflowClick = (workflow) => {
    setSelectedWorkflow(workflow);
    setIsDetailModalOpen(true);
  };

  const handleCreateWorkflow = () => {
    // TODO: Navigate to workflow create page or open modal
    console.log('Create workflow clicked');
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedWorkflow(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-400">Učitavanje workflow pravila...</p>
        </div>
      </div>
    );
  }

  if (error && workflows.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <Button onClick={loadWorkflows} variant="primary">
            <RefreshCw size={16} className="mr-2" />
            Pokušaj ponovno
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Upravljanje Workflow pravilima</h1>
            <p className="mt-2 text-gray-400">
              Pregledajte i upravljajte automatizacijskim pravilima sustava
            </p>
          </div>
          
          <Button onClick={handleCreateWorkflow} variant="primary">
            <Plus size={20} className="mr-2" />
            Novo pravilo
          </Button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
            <p className="text-sm text-gray-400">Ukupno pravila</p>
            <p className="text-2xl font-bold text-white mt-1">{workflows.length}</p>
          </div>
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
            <p className="text-sm text-gray-400">Aktivna pravila</p>
            <p className="text-2xl font-bold text-green-400 mt-1">
              {workflows.filter(w => w.isEnabled).length}
            </p>
          </div>
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
            <p className="text-sm text-gray-400">Pauzirana pravila</p>
            <p className="text-2xl font-bold text-gray-400 mt-1">
              {workflows.filter(w => !w.isEnabled).length}
            </p>
          </div>
        </div>

        {/* Workflows Grid */}
        {workflows.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workflows.map((workflow) => (
              <WorkflowCard
                key={workflow.id}
                workflow={workflow}
                onToggle={handleToggleWorkflow}
                onClick={handleWorkflowClick}
                isToggling={togglingId === workflow.id}
              />
            ))}
          </div>
        ) : (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-12 text-center">
            <p className="text-gray-400 mb-4">Nema definiranih workflow pravila</p>
            <Button onClick={handleCreateWorkflow} variant="primary">
              <Plus size={20} className="mr-2" />
              Kreiraj prvo pravilo
            </Button>
          </div>
        )}
      </div>

      {/* Workflow Detail Modal */}
      <WorkflowDetailModal
        workflow={selectedWorkflow}
        isOpen={isDetailModalOpen}
        onClose={handleCloseDetailModal}
      />
    </div>
  );
};

export default WorkflowManagementPage;
