/**
 * Tests for WorkflowDetailModal component
 * Requirements: 4.9, 4.10, 12.1
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import WorkflowDetailModal from './WorkflowDetailModal';
import * as workflowService from '../../services/workflowService';

// Mock dependencies
vi.mock('../../services/workflowService');
vi.mock('../../context/NotificationContext', () => ({
  useNotification: () => ({
    showSuccess: vi.fn(),
    showError: vi.fn()
  })
}));

describe('WorkflowDetailModal', () => {
  const mockWorkflow = {
    id: 'workflow-123',
    name: 'Auto-assign high priority tickets',
    description: 'Automatically assign technician to high priority tickets',
    isEnabled: true,
    triggerType: 'ticket_created',
    triggerConfig: { priority: 'Visoka' },
    actions: [
      {
        type: 'assign_technician',
        config: { assignmentStrategy: 'round_robin' }
      },
      {
        type: 'send_notification',
        config: { recipientRole: 'Tehničar', messageTemplate: 'New high priority ticket' }
      }
    ],
    createdAt: '2024-01-15T10:00:00Z'
  };

  const mockTestResults = {
    result: 'success',
    actionsExecuted: 2,
    logs: [
      'Trigger type: ticket_created',
      'Action 1: assign_technician',
      '  Would assign technician using strategy: round_robin',
      'Action 2: send_notification',
      '  Would send notification to: Tehničar',
      'Dry-run completed successfully'
    ]
  };

  const mockExecutions = [
    {
      id: 'exec-1',
      status: 'success',
      executed_at: '2024-01-15T12:00:00Z',
      error_message: null
    },
    {
      id: 'exec-2',
      status: 'failure',
      executed_at: '2024-01-15T11:00:00Z',
      error_message: 'Test error message'
    }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders workflow details correctly', async () => {
    workflowService.getWorkflowExecutions.mockResolvedValue({ executions: [] });

    render(
      <WorkflowDetailModal
        workflow={mockWorkflow}
        isOpen={true}
        onClose={vi.fn()}
      />
    );

    // Check workflow name and description
    expect(screen.getByText('Auto-assign high priority tickets')).toBeInTheDocument();
    expect(screen.getByText('Automatically assign technician to high priority tickets')).toBeInTheDocument();

    // Check status
    expect(screen.getByText('Aktivno')).toBeInTheDocument();

    // Check trigger type
    expect(screen.getByText('Tiket kreiran')).toBeInTheDocument();

    // Check actions
    expect(screen.getByText('Akcije (2)')).toBeInTheDocument();
    expect(screen.getByText('Dodijeli tehničara')).toBeInTheDocument();
    expect(screen.getByText('Pošalji obavijest')).toBeInTheDocument();
  });

  it('displays test workflow button', () => {
    workflowService.getWorkflowExecutions.mockResolvedValue({ executions: [] });

    render(
      <WorkflowDetailModal
        workflow={mockWorkflow}
        isOpen={true}
        onClose={vi.fn()}
      />
    );

    const testButton = screen.getByText('Testiraj Workflow');
    expect(testButton).toBeInTheDocument();
  });

  it('handles workflow testing and displays results', async () => {
    workflowService.getWorkflowExecutions.mockResolvedValue({ executions: [] });
    workflowService.testWorkflow.mockResolvedValue(mockTestResults);

    render(
      <WorkflowDetailModal
        workflow={mockWorkflow}
        isOpen={true}
        onClose={vi.fn()}
      />
    );

    // Click test button
    const testButton = screen.getByText('Testiraj Workflow');
    fireEvent.click(testButton);

    // Wait for test to complete
    await waitFor(() => {
      expect(workflowService.testWorkflow).toHaveBeenCalledWith('workflow-123', {});
    });

    // Check test results are displayed
    await waitFor(() => {
      expect(screen.getByText('Rezultati testiranja')).toBeInTheDocument();
      expect(screen.getByText('Uspješno')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument(); // actionsExecuted
    });

    // Check log entries are displayed
    expect(screen.getByText('Trigger type: ticket_created')).toBeInTheDocument();
    expect(screen.getByText('Dry-run completed successfully')).toBeInTheDocument();
  });

  it('displays failure status when test fails', async () => {
    workflowService.getWorkflowExecutions.mockResolvedValue({ executions: [] });
    const failureResults = {
      result: 'failure',
      actionsExecuted: 0,
      logs: ['Error during dry-run: Test error']
    };
    workflowService.testWorkflow.mockResolvedValue(failureResults);

    render(
      <WorkflowDetailModal
        workflow={mockWorkflow}
        isOpen={true}
        onClose={vi.fn()}
      />
    );

    // Click test button
    const testButton = screen.getByText('Testiraj Workflow');
    fireEvent.click(testButton);

    // Wait for test to complete
    await waitFor(() => {
      expect(screen.getByText('Neuspješno')).toBeInTheDocument();
    });
  });

  it('displays execution history', async () => {
    workflowService.getWorkflowExecutions.mockResolvedValue({ executions: mockExecutions });

    render(
      <WorkflowDetailModal
        workflow={mockWorkflow}
        isOpen={true}
        onClose={vi.fn()}
      />
    );

    // Wait for executions to load
    await waitFor(() => {
      expect(screen.getByText('Povijest izvršavanja (zadnjih 5)')).toBeInTheDocument();
    });

    // Check execution entries are displayed
    const successBadges = screen.getAllByText('Uspješno');
    expect(successBadges.length).toBeGreaterThan(0);
    
    expect(screen.getByText('Test error message')).toBeInTheDocument();
  });

  it('closes modal when close button is clicked', () => {
    workflowService.getWorkflowExecutions.mockResolvedValue({ executions: [] });
    const onClose = vi.fn();

    render(
      <WorkflowDetailModal
        workflow={mockWorkflow}
        isOpen={true}
        onClose={onClose}
      />
    );

    // Find and click close button in footer
    const closeButtons = screen.getAllByText('Zatvori');
    fireEvent.click(closeButtons[closeButtons.length - 1]);

    expect(onClose).toHaveBeenCalled();
  });

  it('does not render when isOpen is false', () => {
    workflowService.getWorkflowExecutions.mockResolvedValue({ executions: [] });

    const { container } = render(
      <WorkflowDetailModal
        workflow={mockWorkflow}
        isOpen={false}
        onClose={vi.fn()}
      />
    );

    // Modal should not be visible
    expect(container.querySelector('.bg-gray-800.rounded-lg')).not.toBeInTheDocument();
  });

  it('displays inactive status for disabled workflows', () => {
    workflowService.getWorkflowExecutions.mockResolvedValue({ executions: [] });
    const disabledWorkflow = { ...mockWorkflow, isEnabled: false };

    render(
      <WorkflowDetailModal
        workflow={disabledWorkflow}
        isOpen={true}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText('Pauzirano')).toBeInTheDocument();
  });

  it('displays different trigger type labels correctly', () => {
    workflowService.getWorkflowExecutions.mockResolvedValue({ executions: [] });
    
    const triggerTypes = [
      { type: 'ticket_status_changed', label: 'Status tiketa promijenjen' },
      { type: 'time_scheduled', label: 'Vremenski raspored' },
      { type: 'external_status_changed', label: 'Vanjski status promijenjen' }
    ];

    triggerTypes.forEach(({ type, label }) => {
      const workflow = { ...mockWorkflow, triggerType: type };
      const { unmount } = render(
        <WorkflowDetailModal
          workflow={workflow}
          isOpen={true}
          onClose={vi.fn()}
        />
      );

      expect(screen.getByText(label)).toBeInTheDocument();
      unmount();
    });
  });

  it('shows loading state during test execution', async () => {
    workflowService.getWorkflowExecutions.mockResolvedValue({ executions: [] });
    workflowService.testWorkflow.mockImplementation(
      () => new Promise(resolve => setTimeout(() => resolve(mockTestResults), 100))
    );

    render(
      <WorkflowDetailModal
        workflow={mockWorkflow}
        isOpen={true}
        onClose={vi.fn()}
      />
    );

    // Click test button
    const testButton = screen.getByText('Testiraj Workflow');
    fireEvent.click(testButton);

    // Check loading state
    expect(screen.getByText('Testiranje...')).toBeInTheDocument();

    // Wait for test to complete
    await waitFor(() => {
      expect(screen.getByText('Testiraj Workflow')).toBeInTheDocument();
    });
  });
});
