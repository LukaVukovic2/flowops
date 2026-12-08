/**
 * Workflows Page
 * Manage workflow automation rules
 * Requirements: 4.1, 4.6, 4.9, 4.10
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Workflow, AlertCircle, GripVertical, Edit2 } from 'lucide-react';
import WorkflowCard from '../../components/workflows/WorkflowCard';
import WorkflowDetailModal from '../../components/workflows/WorkflowDetailModal';
import WorkflowFormModal from '../../components/workflows/WorkflowFormModal';
import ConfirmModal from '../../components/common/ConfirmModal';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { useNotification } from '../../context/NotificationContext';
import * as workflowService from '../../services/workflowService';

const WorkflowsPage = () => {
  const { showSuccess, showError } = useNotification();
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Modal states
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingWorkflow, setEditingWorkflow] = useState(null);
  
  // Delete confirmation
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [workflowToDelete, setWorkflowToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Toggle state
  const [togglingId, setTogglingId] = useState(null);
  
  // Reorder mode
  const [isReorderMode, setIsReorderMode] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [reorderLoading, setReorderLoading] = useState(false);
  
  // Check if priority feature is available (priority !== 100 means column exists)
  const hasPrioritySupport = workflows.length > 0 && workflows.some(w => w.priority !== 100);

  useEffect(() => {
    loadWorkflows();
  }, []);

  const loadWorkflows = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await workflowService.getWorkflows();
      setWorkflows(data.workflows || data || []);
    } catch (err) {
      console.error('Error loading workflows:', err);
      const message = err.response?.data?.error?.message || 'Greška pri učitavanju workflow pravila';
      setError(message);
      showError(message);
    } finally {
      setLoading(false);
    }
  }, [showError]);

  const handleWorkflowClick = useCallback((workflow) => {
    setSelectedWorkflow(workflow);
    setIsDetailModalOpen(true);
  }, []);

  const handleToggleWorkflow = useCallback(async (workflowId, currentStatus) => {
    try {
      setTogglingId(workflowId);
      const updatedWorkflow = await workflowService.toggleWorkflow(workflowId, !currentStatus);
      
      setWorkflows(prev => prev.map(w => 
        w.id === workflowId ? updatedWorkflow : w
      ));
      
      showSuccess(updatedWorkflow.isEnabled ? 'Workflow aktiviran' : 'Workflow pauziran');
    } catch (err) {
      console.error('Error toggling workflow:', err);
      const message = err.response?.data?.error?.message || 'Greška pri promjeni statusa workflow pravila';
      showError(message);
    } finally {
      setTogglingId(null);
    }
  }, [showSuccess, showError]);

  const handleCreateWorkflow = useCallback(async (workflowData) => {
    try {
      const newWorkflow = await workflowService.createWorkflow(workflowData);
      setWorkflows(prev => [newWorkflow, ...prev]);
      setIsCreateModalOpen(false);
      showSuccess('Workflow pravilo uspješno kreirano');
    } catch (err) {
      console.error('Error creating workflow:', err);
      const message = err.response?.data?.error?.message || 'Greška pri kreiranju workflow pravila';
      showError(message);
      throw err;
    }
  }, [showSuccess, showError]);

  const handleEditWorkflow = useCallback(async (workflowData) => {
    try {
      const updatedWorkflow = await workflowService.updateWorkflow(editingWorkflow.id, workflowData);
      setWorkflows(prev => prev.map(w => 
        w.id === updatedWorkflow.id ? updatedWorkflow : w
      ));
      setIsEditModalOpen(false);
      setEditingWorkflow(null);
      showSuccess('Workflow pravilo uspješno ažurirano');
    } catch (err) {
      console.error('Error updating workflow:', err);
      const message = err.response?.data?.error?.message || 'Greška pri ažuriranju workflow pravila';
      showError(message);
      throw err;
    }
  }, [editingWorkflow, showSuccess, showError]);

  const handleDeleteWorkflow = useCallback((workflow) => {
    setWorkflowToDelete(workflow.id);
    setIsDeleteModalOpen(true);
  }, []);

  const confirmDeleteWorkflow = useCallback(async () => {
    if (!workflowToDelete) return;

    try {
      setIsDeleting(true);
      await workflowService.deleteWorkflow(workflowToDelete);
      setWorkflows(prev => prev.filter(w => w.id !== workflowToDelete));
      setIsDetailModalOpen(false);
      setIsDeleteModalOpen(false);
      setWorkflowToDelete(null);
      showSuccess('Workflow pravilo uspješno obrisano');
    } catch (err) {
      console.error('Error deleting workflow:', err);
      const message = err.response?.data?.error?.message || 'Greška pri brisanju workflow pravila';
      showError(message);
    } finally {
      setIsDeleting(false);
    }
  }, [workflowToDelete, showSuccess, showError]);

  const handleEditClick = useCallback((workflow) => {
    setEditingWorkflow(workflow);
    setIsDetailModalOpen(false);
    setIsEditModalOpen(true);
  }, []);

  const handleDragStart = useCallback((index) => {
    setDraggedIndex(index);
  }, []);

  const handleDragOver = useCallback((e, index) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newWorkflows = [...workflows];
    const draggedItem = newWorkflows[draggedIndex];
    
    newWorkflows.splice(draggedIndex, 1);
    newWorkflows.splice(index, 0, draggedItem);
    
    setWorkflows(newWorkflows);
    setDraggedIndex(index);
  }, [draggedIndex, workflows]);

  const handleDragEnd = useCallback(() => {
    setDraggedIndex(null);
  }, []);

  const handleSavePriorities = useCallback(async () => {
    try {
      setReorderLoading(true);
      
      // Assign priorities based on order (lower index = higher priority)
      const workflowsWithPriority = workflows.map((workflow, index) => ({
        id: workflow.id,
        priority: (index + 1) * 10 // 10, 20, 30, etc.
      }));

      const result = await workflowService.updateWorkflowPriorities(workflowsWithPriority);
      
      setIsReorderMode(false);
      showSuccess('Prioriteti workflow pravila uspješno ažurirani');
      
      // Update workflows with new data
      if (result && result.workflows) {
        setWorkflows(result.workflows);
      } else {
        // Reload workflows if result doesn't contain them
        await loadWorkflows();
      }
    } catch (err) {
      console.error('Error saving priorities:', err);
      let message = 'Greška pri spremanju prioriteta';
      
      if (err.response?.status === 500 && err.response?.data?.error?.message) {
        message = err.response.data.error.message;
      }
      
      // Check if it's a database column error
      if (err.message?.includes('column') || message.includes('column')) {
        message = 'Priority kolona još nije dodana u bazu. Molimo primijenite SQL migraciju.';
      }
      
      showError(message);
      setIsReorderMode(false);
      await loadWorkflows(); // Reset
    } finally {
      setReorderLoading(false);
    }
  }, [workflows, showSuccess, showError]);

  const handleCancelReorder = useCallback(() => {
    setIsReorderMode(false);
    loadWorkflows(); // Reset to original order
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Workflow className="h-8 w-8 text-blue-500" />
            <div>
              <h1 className="text-3xl font-bold text-white">Tijekovi rada</h1>
              <p className="text-gray-400 mt-1">Automatizirajte procese i zadatke</p>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-gray-800 rounded-lg p-6 border border-gray-700">
              <LoadingSkeleton className="h-6 w-3/4 mb-4" />
              <LoadingSkeleton className="h-4 w-full mb-2" />
              <LoadingSkeleton className="h-4 w-5/6" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error && workflows.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Workflow className="h-8 w-8 text-blue-500" />
          <div>
            <h1 className="text-3xl font-bold text-white">Tijekovi rada</h1>
            <p className="text-gray-400 mt-1">Automatizirajte procese i zadatke</p>
          </div>
        </div>

        <div className="bg-red-900/20 border border-red-700 rounded-lg p-6 text-center">
          <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-400 mb-4">{error}</p>
          <Button onClick={loadWorkflows} variant="outline">
            Pokušaj ponovno
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Workflow className="h-8 w-8 text-blue-500" />
          <div>
            <h1 className="text-3xl font-bold text-white">Tijekovi rada</h1>
            <p className="text-gray-400 mt-1">
              {isReorderMode 
                ? 'Povucite pravila za promjenu prioriteta izvršavanja' 
                : 'Automatizirajte procese i zadatke'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {isReorderMode ? (
            <>
              <Button
                variant="secondary"
                onClick={handleCancelReorder}
                disabled={reorderLoading}
              >
                Odustani
              </Button>
              <Button
                variant="primary"
                onClick={handleSavePriorities}
                loading={reorderLoading}
                disabled={reorderLoading}
              >
                Spremi prioritete
              </Button>
            </>
          ) : (
            <>
              {workflows.length > 1 && hasPrioritySupport && (
                <Button
                  variant="secondary"
                  onClick={() => setIsReorderMode(true)}
                >
                  <GripVertical size={20} className="mr-2" />
                  Prioritiziraj
                </Button>
              )}
              <Button
                variant="primary"
                onClick={() => setIsCreateModalOpen(true)}
              >
                <Plus size={20} className="mr-2" />
                Novo pravilo
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Workflows Grid */}
      {workflows.length === 0 ? (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-12 text-center">
          <Workflow className="h-16 w-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Nema definiranih workflow pravila</h3>
          <p className="text-gray-400 mb-6">
            Kreirajte automatizirana pravila za upravljanje tiketima, objavama i ostalim procesima
          </p>
          <Button
            variant="primary"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <Plus size={20} className="mr-2" />
            Kreiraj prvo pravilo
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workflows.map((workflow, index) => (
            <div
              key={workflow.id}
              draggable={isReorderMode}
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={`relative ${isReorderMode ? 'cursor-move' : ''}`}
            >
              {isReorderMode && (
                <div className="absolute -left-3 top-1/2 -translate-y-1/2 z-10">
                  <div className="bg-gray-700 rounded p-2">
                    <GripVertical size={20} className="text-gray-400" />
                  </div>
                </div>
              )}
              <div className="absolute top-2 right-2 z-10 flex items-center gap-2">
                {isReorderMode && (
                  <div className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">
                    #{index + 1}
                  </div>
                )}
                {!isReorderMode && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditClick(workflow);
                    }}
                    className="bg-gray-700 hover:bg-gray-600 text-white p-2 rounded transition-colors"
                    title="Uredi workflow"
                  >
                    <Edit2 size={16} />
                  </button>
                )}
              </div>
              <WorkflowCard
                workflow={workflow}
                onToggle={isReorderMode ? undefined : handleToggleWorkflow}
                onClick={isReorderMode ? undefined : () => handleWorkflowClick(workflow)}
                isToggling={togglingId === workflow.id}
              />
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedWorkflow && (
        <WorkflowDetailModal
          workflow={selectedWorkflow}
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedWorkflow(null);
          }}
          onEdit={handleEditClick}
          onDelete={handleDeleteWorkflow}
        />
      )}

      {/* Create Modal */}
      <WorkflowFormModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateWorkflow}
        title="Kreiraj novo workflow pravilo"
      />

      {/* Edit Modal */}
      {editingWorkflow && (
        <WorkflowFormModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingWorkflow(null);
          }}
          onSubmit={handleEditWorkflow}
          workflow={editingWorkflow}
          title="Uredi workflow pravilo"
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setWorkflowToDelete(null);
        }}
        onConfirm={confirmDeleteWorkflow}
        title="Obriši Workflow Pravilo"
        message="Jeste li sigurni da želite obrisati ovo workflow pravilo? Ova radnja se ne može poništiti."
        confirmText="Obriši"
        cancelText="Odustani"
        variant="danger"
        loading={isDeleting}
      />
    </div>
  );
};

export default WorkflowsPage;
