/**
 * WorkflowFormModal Component
 * Modal wrapper for WorkflowForm - handles create and edit operations
 */

import React from 'react';
import Modal from '../common/Modal';
import WorkflowForm from './WorkflowForm';

const WorkflowFormModal = ({ 
  workflow = null, 
  isOpen, 
  onClose, 
  onSubmit, 
  isLoading = false 
}) => {
  const isEditing = !!workflow;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Uredi Workflow Pravilo' : 'Novo Workflow Pravilo'}
      size="large"
    >
      <WorkflowForm
        workflow={workflow}
        onSubmit={onSubmit}
        onCancel={onClose}
        isLoading={isLoading}
      />
    </Modal>
  );
};

export default WorkflowFormModal;
