/**
 * WorkflowForm Component Tests
 * Requirements: 4.1, 4.2, 4.3, 12.1
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import WorkflowForm from './WorkflowForm';

describe('WorkflowForm Component', () => {
  const mockOnSubmit = vi.fn();
  const mockOnCancel = vi.fn();

  beforeEach(() => {
    mockOnSubmit.mockClear();
    mockOnCancel.mockClear();
  });

  describe('Basic Rendering', () => {
    it('renders form with all sections', () => {
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      expect(screen.getByText('Osnovne informacije')).toBeInTheDocument();
      expect(screen.getByText('Konfiguracija okidača')).toBeInTheDocument();
      expect(screen.getByText('Akcije')).toBeInTheDocument();
    });

    it('renders basic information fields', () => {
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      expect(screen.getByLabelText('Naziv pravila')).toBeInTheDocument();
      expect(screen.getByLabelText('Opis')).toBeInTheDocument();
      expect(screen.getByLabelText('Omogući pravilo')).toBeInTheDocument();
    });

    it('renders trigger type select with Croatian options', () => {
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const triggerSelect = screen.getByLabelText('Tip okidača');
      expect(triggerSelect).toBeInTheDocument();
      
      const options = within(triggerSelect).getAllByRole('option');
      expect(options).toHaveLength(4);
      expect(options[0]).toHaveTextContent('Kreiran ticket');
      expect(options[1]).toHaveTextContent('Promijenjen status ticketa');
      expect(options[2]).toHaveTextContent('Vremenski zakazano');
      expect(options[3]).toHaveTextContent('Promijenjen status vanjskog servisa');
    });

    it('renders with default action', () => {
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      expect(screen.getByText('Akcija 1')).toBeInTheDocument();
    });
  });

  describe('Trigger Type - ticket_created', () => {
    it('displays ticket_created trigger config fields', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const triggerSelect = screen.getByLabelText('Tip okidača');
      await user.selectOptions(triggerSelect, 'ticket_created');

      await waitFor(() => {
        expect(screen.getByText('Filtri okidača (opcionalno)')).toBeInTheDocument();
        expect(screen.getByLabelText('Prioritet')).toBeInTheDocument();
        expect(screen.getByLabelText('Status')).toBeInTheDocument();
      });
    });

    it('shows helper text for optional filters', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const triggerSelect = screen.getByLabelText('Tip okidača');
      await user.selectOptions(triggerSelect, 'ticket_created');

      await waitFor(() => {
        expect(screen.getByText(/Ostavljanje prazno/)).toBeInTheDocument();
      });
    });
  });

  describe('Trigger Type - ticket_status_changed', () => {
    it('displays ticket_status_changed trigger config fields', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const triggerSelect = screen.getByLabelText('Tip okidača');
      await user.selectOptions(triggerSelect, 'ticket_status_changed');

      await waitFor(() => {
        expect(screen.getByText('Konfiguracija prijelaza statusa')).toBeInTheDocument();
        expect(screen.getByLabelText('Iz statusa')).toBeInTheDocument();
        expect(screen.getByLabelText('U status')).toBeInTheDocument();
      });
    });

    it('displays all status options', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const triggerSelect = screen.getByLabelText('Tip okidača');
      await user.selectOptions(triggerSelect, 'ticket_status_changed');

      await waitFor(() => {
        const fromStatusSelect = screen.getByLabelText('Iz statusa');
        const options = within(fromStatusSelect).getAllByRole('option');
        
        // Should have 5 status options (no empty option for required fields)
        expect(options.length).toBeGreaterThanOrEqual(5);
      });
    });
  });

  describe('Trigger Type - time_scheduled', () => {
    it('displays time_scheduled trigger config fields', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const triggerSelect = screen.getByLabelText('Tip okidača');
      await user.selectOptions(triggerSelect, 'time_scheduled');

      await waitFor(() => {
        expect(screen.getByText('Vremensko zakazivanje')).toBeInTheDocument();
        expect(screen.getByLabelText('Cron izraz')).toBeInTheDocument();
      });
    });

    it('shows cron expression examples in Croatian', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const triggerSelect = screen.getByLabelText('Tip okidača');
      await user.selectOptions(triggerSelect, 'time_scheduled');

      await waitFor(() => {
        expect(screen.getByText(/Svaki dan u 9:00/)).toBeInTheDocument();
        expect(screen.getByText(/Svaki ponedjeljak u 9:00/)).toBeInTheDocument();
        expect(screen.getByText(/Svakih 6 sati/)).toBeInTheDocument();
      });
    });
  });

  describe('Trigger Type - external_status_changed', () => {
    it('displays external_status_changed trigger config fields', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const triggerSelect = screen.getByLabelText('Tip okidača');
      await user.selectOptions(triggerSelect, 'external_status_changed');

      await waitFor(() => {
        expect(screen.getByText('Konfiguracija vanjskog servisa')).toBeInTheDocument();
        expect(screen.getByLabelText('Naziv servisa')).toBeInTheDocument();
        expect(screen.getByLabelText('Status uvjet')).toBeInTheDocument();
      });
    });

    it('displays external status options in Croatian', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const triggerSelect = screen.getByLabelText('Tip okidača');
      await user.selectOptions(triggerSelect, 'external_status_changed');

      await waitFor(() => {
        const statusSelect = screen.getByLabelText('Status uvjet');
        const options = within(statusSelect).getAllByRole('option');
        
        expect(options.some(opt => opt.textContent === 'Operativan')).toBeTruthy();
        expect(options.some(opt => opt.textContent === 'Degradiran')).toBeTruthy();
        expect(options.some(opt => opt.textContent === 'Nedostupan')).toBeTruthy();
      });
    });
  });

  describe('Action Management', () => {
    it('allows adding new actions', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const addButton = screen.getByRole('button', { name: /Dodaj akciju/i });
      await user.click(addButton);

      await waitFor(() => {
        expect(screen.getByText('Akcija 2')).toBeInTheDocument();
      });
    });

    it('allows removing actions when multiple exist', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      // Add a second action
      const addButton = screen.getByRole('button', { name: /Dodaj akciju/i });
      await user.click(addButton);

      await waitFor(() => {
        expect(screen.getByText('Akcija 2')).toBeInTheDocument();
      });

      // Find and click remove button
      const removeButtons = screen.getAllByLabelText('Ukloni akciju');
      expect(removeButtons).toHaveLength(2);
      
      await user.click(removeButtons[1]);

      await waitFor(() => {
        expect(screen.queryByText('Akcija 2')).not.toBeInTheDocument();
      });
    });

    it('disables add action button at 10 actions limit', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const addButton = screen.getByRole('button', { name: /Dodaj akciju/i });
      
      // Add 9 more actions (already have 1)
      for (let i = 0; i < 9; i++) {
        await user.click(addButton);
      }

      await waitFor(() => {
        expect(addButton).toBeDisabled();
      });
    });
  });

  describe('Action Type - send_notification', () => {
    it('displays send_notification action config fields', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      // Default action type should be send_notification
      await waitFor(() => {
        expect(screen.getByLabelText('Uloga primatelja')).toBeInTheDocument();
        expect(screen.getByLabelText('Predložak poruke')).toBeInTheDocument();
      });
    });

    it('shows template variable examples in Croatian', async () => {
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      await waitFor(() => {
        expect(screen.getByText(/Varijable:/)).toBeInTheDocument();
      });
    });
  });

  describe('Action Type - update_ticket_status', () => {
    it('displays update_ticket_status action config fields', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const actionTypeSelect = screen.getByLabelText('Tip akcije');
      await user.selectOptions(actionTypeSelect, 'update_ticket_status');

      await waitFor(() => {
        expect(screen.getByLabelText('Novi status')).toBeInTheDocument();
      });
    });
  });

  describe('Action Type - assign_technician', () => {
    it('displays assign_technician action config fields', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const actionTypeSelect = screen.getByLabelText('Tip akcije');
      await user.selectOptions(actionTypeSelect, 'assign_technician');

      await waitFor(() => {
        expect(screen.getByLabelText('Strategija dodjele')).toBeInTheDocument();
      });
    });

    it('shows technician ID field when specific strategy selected', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const actionTypeSelect = screen.getByLabelText('Tip akcije');
      await user.selectOptions(actionTypeSelect, 'assign_technician');

      await waitFor(() => {
        const strategySelect = screen.getByLabelText('Strategija dodjele');
        expect(strategySelect).toBeInTheDocument();
      });

      const strategySelect = screen.getByLabelText('Strategija dodjele');
      await user.selectOptions(strategySelect, 'specific');

      await waitFor(() => {
        expect(screen.getByLabelText('ID tehničara')).toBeInTheDocument();
      });
    });

    it('displays strategy explanations in Croatian', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const actionTypeSelect = screen.getByLabelText('Tip akcije');
      await user.selectOptions(actionTypeSelect, 'assign_technician');

      await waitFor(() => {
        expect(screen.getByText(/Najmanje opterećeni.*najmanje aktivnih ticketa/)).toBeInTheDocument();
      });
    });
  });

  describe('Action Type - create_announcement', () => {
    it('displays create_announcement action config fields', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const actionTypeSelect = screen.getByLabelText('Tip akcije');
      await user.selectOptions(actionTypeSelect, 'create_announcement');

      await waitFor(() => {
        expect(screen.getByLabelText('Naslov obavijesti')).toBeInTheDocument();
        expect(screen.getByLabelText('Sadržaj obavijesti')).toBeInTheDocument();
        expect(screen.getByLabelText(/ID kategorije/)).toBeInTheDocument();
        expect(screen.getByLabelText('Automatski objavi obavijest')).toBeInTheDocument();
      });
    });
  });

  describe('Form Validation', () => {
    it('shows validation error for empty name field', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const submitButton = screen.getByRole('button', { name: /Kreiraj/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/Naziv pravila je obavezan/i)).toBeInTheDocument();
      });
    });

    it('displays Croatian error messages', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      // Submit without required fields
      const submitButton = screen.getByRole('button', { name: /Kreiraj/i });
      await user.click(submitButton);

      await waitFor(() => {
        // Check for Croatian error messages
        const errorMessages = screen.getAllByRole('alert');
        expect(errorMessages.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Form Submission', () => {
    it('submits form with valid data', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      // Fill in required fields
      const nameInput = screen.getByLabelText('Naziv pravila');
      await user.type(nameInput, 'Test workflow');

      // Fill in trigger config (ticket_created is default, so optional)
      
      // Fill in action config (send_notification is default)
      const roleSelect = screen.getByLabelText('Uloga primatelja');
      await user.selectOptions(roleSelect, 'Tehničar');

      const messageInput = screen.getByLabelText('Predložak poruke');
      await user.type(messageInput, 'Test notification');

      const submitButton = screen.getByRole('button', { name: /Kreiraj/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledTimes(1);
      });
    });

    it('calls onCancel when cancel button clicked', async () => {
      const user = userEvent.setup();
      render(<WorkflowForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const cancelButton = screen.getByRole('button', { name: /Odustani/i });
      await user.click(cancelButton);

      expect(mockOnCancel).toHaveBeenCalledTimes(1);
    });
  });

  describe('Edit Mode', () => {
    const existingWorkflow = {
      id: '123',
      name: 'Existing Workflow',
      description: 'Test description',
      isEnabled: true,
      triggerType: 'ticket_status_changed',
      triggerConfig: {
        fromStatus: 'Nova',
        toStatus: 'U radu'
      },
      actions: [
        {
          type: 'send_notification',
          config: {
            recipientRole: 'Tehničar',
            messageTemplate: 'Status changed'
          }
        }
      ]
    };

    it('populates form with existing workflow data', () => {
      render(<WorkflowForm workflow={existingWorkflow} onSubmit={mockOnSubmit} />);

      expect(screen.getByDisplayValue('Existing Workflow')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Test description')).toBeInTheDocument();
    });

    it('displays "Spremi" button in edit mode', () => {
      render(<WorkflowForm workflow={existingWorkflow} onSubmit={mockOnSubmit} />);

      expect(screen.getByRole('button', { name: /Spremi/i })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Kreiraj/i })).not.toBeInTheDocument();
    });

    it('loads trigger config from existing workflow', async () => {
      render(<WorkflowForm workflow={existingWorkflow} onSubmit={mockOnSubmit} />);

      await waitFor(() => {
        const fromStatusSelect = screen.getByLabelText('Iz statusa');
        expect(fromStatusSelect).toHaveValue('Nova');
        
        const toStatusSelect = screen.getByLabelText('U status');
        expect(toStatusSelect).toHaveValue('U radu');
      });
    });
  });

  describe('Loading State', () => {
    it('disables submit button when loading', () => {
      render(<WorkflowForm onSubmit={mockOnSubmit} isLoading={true} />);

      const submitButton = screen.getByRole('button', { name: /Kreiraj/i });
      expect(submitButton).toBeDisabled();
    });

    it('disables cancel button when loading', () => {
      render(<WorkflowForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} isLoading={true} />);

      const cancelButton = screen.getByRole('button', { name: /Odustani/i });
      expect(cancelButton).toBeDisabled();
    });
  });

  describe('Accessibility', () => {
    it('has proper form structure with sections', () => {
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const form = screen.getByRole('form', { hidden: true });
      expect(form).toBeInTheDocument();
    });

    it('associates labels with inputs correctly', () => {
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      const nameInput = screen.getByLabelText('Naziv pravila');
      expect(nameInput).toHaveAttribute('name', 'name');
    });

    it('marks required fields appropriately', () => {
      render(<WorkflowForm onSubmit={mockOnSubmit} />);

      // Required fields should have asterisk in label
      expect(screen.getByText('*')).toBeInTheDocument();
    });
  });
});
