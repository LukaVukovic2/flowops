/**
 * Workflow Validation Schemas
 * Zod schemas for workflow rule forms
 * Requirements: 4.1, 4.2, 4.3, 12.1
 */

import { z } from 'zod';

/**
 * Trigger config schema for ticket_created
 */
const ticketCreatedConfigSchema = z.object({
  priority: z.enum(['Niska', 'Srednja', 'Visoka', 'Hitna']).optional().nullable(),
  status: z.enum(['Nova', 'U radu', 'Na čekanju', 'Riješena', 'Zatvorena']).optional().nullable()
});

/**
 * Trigger config schema for ticket_status_changed
 */
const ticketStatusChangedConfigSchema = z.object({
  fromStatus: z.enum(['Nova', 'U radu', 'Na čekanju', 'Riješena', 'Zatvorena'], {
    errorMap: () => ({ message: 'Odaberite početni status' })
  }),
  toStatus: z.enum(['Nova', 'U radu', 'Na čekanju', 'Riješena', 'Zatvorena'], {
    errorMap: () => ({ message: 'Odaberite završni status' })
  })
});

/**
 * Trigger config schema for time_scheduled
 */
const timeScheduledConfigSchema = z.object({
  cronExpression: z
    .string()
    .min(1, 'Cron izraz je obavezan')
    .regex(/^(\S+\s+){4}\S+$/, 'Neispravan cron izraz (format: * * * * *)')
});

/**
 * Trigger config schema for external_status_changed
 */
const externalStatusChangedConfigSchema = z.object({
  serviceName: z
    .string()
    .min(1, 'Naziv servisa je obavezan'),
  statusCondition: z
    .enum(['operational', 'degraded', 'down'], {
      errorMap: () => ({ message: 'Odaberite status uvjet' })
    })
});

/**
 * Action config schema for send_notification
 */
const sendNotificationConfigSchema = z.object({
  recipientRole: z
    .enum(['Registrirani_Korisnik', 'Tehničar', 'Administrator'], {
      errorMap: () => ({ message: 'Odaberite ulogu primatelja' })
    }),
  messageTemplate: z
    .string()
    .min(1, 'Predložak poruke je obavezan')
    .max(500, 'Predložak može imati najviše 500 znakova')
});

/**
 * Action config schema for update_ticket_status
 */
const updateTicketStatusConfigSchema = z.object({
  newStatus: z
    .enum(['Nova', 'U radu', 'Na čekanju', 'Riješena', 'Zatvorena'], {
      errorMap: () => ({ message: 'Odaberite novi status' })
    })
});

/**
 * Action config schema for assign_technician
 */
const assignTechnicianConfigSchema = z.object({
  assignmentStrategy: z
    .enum(['least_loaded', 'round_robin', 'specific'], {
      errorMap: () => ({ message: 'Odaberite strategiju dodjele' })
    }),
  technicianId: z
    .string()
    .uuid('Neispravan ID tehničara')
    .optional()
    .nullable()
});

/**
 * Action config schema for create_announcement
 */
const createAnnouncementConfigSchema = z.object({
  announcementTitle: z
    .string()
    .min(1, 'Naslov obavijesti je obavezan')
    .max(255, 'Naslov može imati najviše 255 znakova'),
  announcementContent: z
    .string()
    .min(1, 'Sadržaj obavijesti je obavezan')
    .max(5000, 'Sadržaj može imati najviše 5000 znakova'),
  categoryId: z
    .string()
    .uuid('Neispravan ID kategorije')
    .optional()
    .nullable(),
  autoPublish: z
    .boolean()
    .default(false)
});

/**
 * Workflow action schema
 */
const workflowActionSchema = z.object({
  type: z.enum(['send_notification', 'update_ticket_status', 'assign_technician', 'create_announcement'], {
    errorMap: () => ({ message: 'Odaberite tip akcije' })
  }),
  config: z.record(z.any()) // Will be validated based on action type
});

/**
 * Main workflow rule schema
 */
export const workflowSchema = z.object({
  name: z
    .string()
    .min(1, 'Naziv pravila je obavezan')
    .max(255, 'Naziv može imati najviše 255 znakova'),
  description: z
    .string()
    .max(1000, 'Opis može imati najviše 1000 znakova')
    .optional()
    .nullable(),
  isEnabled: z
    .boolean()
    .default(true),
  triggerType: z
    .enum(['ticket_created', 'ticket_status_changed', 'time_scheduled', 'external_status_changed'], {
      errorMap: () => ({ message: 'Odaberite tip okidača' })
    }),
  triggerConfig: z.record(z.any()), // Will be validated based on trigger type
  actions: z
    .array(workflowActionSchema)
    .min(1, 'Barem jedna akcija je obavezna')
    .max(10, 'Najviše 10 akcija je dopušteno')
});

/**
 * Validate trigger config based on trigger type
 */
export const validateTriggerConfig = (triggerType, triggerConfig) => {
  switch (triggerType) {
    case 'ticket_created':
      return ticketCreatedConfigSchema.parse(triggerConfig);
    case 'ticket_status_changed':
      return ticketStatusChangedConfigSchema.parse(triggerConfig);
    case 'time_scheduled':
      return timeScheduledConfigSchema.parse(triggerConfig);
    case 'external_status_changed':
      return externalStatusChangedConfigSchema.parse(triggerConfig);
    default:
      throw new Error('Nepoznat tip okidača');
  }
};

/**
 * Validate action config based on action type
 */
export const validateActionConfig = (actionType, actionConfig) => {
  switch (actionType) {
    case 'send_notification':
      return sendNotificationConfigSchema.parse(actionConfig);
    case 'update_ticket_status':
      return updateTicketStatusConfigSchema.parse(actionConfig);
    case 'assign_technician':
      return assignTechnicianConfigSchema.parse(actionConfig);
    case 'create_announcement':
      return createAnnouncementConfigSchema.parse(actionConfig);
    default:
      throw new Error('Nepoznat tip akcije');
  }
};

/**
 * Get trigger config schema for a specific trigger type
 */
export const getTriggerConfigSchema = (triggerType) => {
  switch (triggerType) {
    case 'ticket_created':
      return ticketCreatedConfigSchema;
    case 'ticket_status_changed':
      return ticketStatusChangedConfigSchema;
    case 'time_scheduled':
      return timeScheduledConfigSchema;
    case 'external_status_changed':
      return externalStatusChangedConfigSchema;
    default:
      return z.object({});
  }
};

/**
 * Get action config schema for a specific action type
 */
export const getActionConfigSchema = (actionType) => {
  switch (actionType) {
    case 'send_notification':
      return sendNotificationConfigSchema;
    case 'update_ticket_status':
      return updateTicketStatusConfigSchema;
    case 'assign_technician':
      return assignTechnicianConfigSchema;
    case 'create_announcement':
      return createAnnouncementConfigSchema;
    default:
      return z.object({});
  }
};

export default {
  workflowSchema,
  validateTriggerConfig,
  validateActionConfig,
  getTriggerConfigSchema,
  getActionConfigSchema
};
