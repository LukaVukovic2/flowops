/**
 * WorkflowForm Component
 * Form for creating and editing workflow automation rules
 * Requirements: 4.1, 4.2, 4.3, 12.1
 */

import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from '../../context/TranslationContext';
import Input from '../common/Input';
import Textarea from '../common/Textarea';
import Select from '../common/Select';
import Button from '../common/Button';
import { workflowSchema } from '../../schemas/workflowSchemas';
import { Plus, Trash2 } from 'lucide-react';

const WorkflowForm = ({ workflow = null, onSubmit, onCancel, isLoading = false }) => {
  const { t } = useTranslation();
  const isEditing = !!workflow;
  const [selectedTriggerType, setSelectedTriggerType] = useState(workflow?.triggerType || 'ticket_created');

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(workflowSchema),
    defaultValues: {
      name: workflow?.name || '',
      description: workflow?.description || '',
      isEnabled: workflow?.isEnabled ?? true,
      triggerType: workflow?.triggerType || 'ticket_created',
      triggerConfig: workflow?.triggerConfig || {},
      actions: workflow?.actions || [{ type: 'send_notification', config: {} }]
    }
  });

  const { fields: actionFields, append, remove } = useFieldArray({
    control,
    name: 'actions'
  });

  const watchedTriggerType = watch('triggerType');
  const watchedActions = watch('actions');

  // Update selected trigger type when form value changes
  useEffect(() => {
    setSelectedTriggerType(watchedTriggerType);
  }, [watchedTriggerType]);

  const handleFormSubmit = (data) => {
    // Clean up trigger config and action configs
    const cleanedData = {
      ...data,
      description: data.description || null,
      triggerConfig: cleanTriggerConfig(data.triggerType, data.triggerConfig),
      actions: data.actions.map(action => ({
        type: action.type,
        config: cleanActionConfig(action.type, action.config)
      }))
    };
    onSubmit(cleanedData);
  };

  // Clean trigger config based on type
  const cleanTriggerConfig = (triggerType, config) => {
    const cleaned = {};
    switch (triggerType) {
      case 'ticket_created':
        if (config.priority) cleaned.priority = config.priority;
        if (config.status) cleaned.status = config.status;
        if (config.titleKeywords) cleaned.titleKeywords = config.titleKeywords;
        break;
      case 'ticket_status_changed':
        cleaned.fromStatus = config.fromStatus;
        cleaned.toStatus = config.toStatus;
        break;
      case 'time_scheduled':
        cleaned.cronExpression = config.cronExpression;
        break;
      case 'external_status_changed':
        cleaned.serviceName = config.serviceName;
        cleaned.statusCondition = config.statusCondition;
        break;
    }
    return cleaned;
  };

  // Clean action config based on type
  const cleanActionConfig = (actionType, config) => {
    const cleaned = {};
    switch (actionType) {
      case 'send_notification':
        cleaned.recipientRole = config.recipientRole;
        cleaned.messageTemplate = config.messageTemplate;
        break;
      case 'update_ticket_status':
        cleaned.newStatus = config.newStatus;
        break;
      case 'assign_technician':
        cleaned.assignmentStrategy = config.assignmentStrategy;
        if (config.assignmentStrategy === 'specific' && config.technicianId) {
          cleaned.technicianId = config.technicianId;
        }
        break;
      case 'create_announcement':
        cleaned.announcementTitle = config.announcementTitle;
        cleaned.announcementContent = config.announcementContent;
        if (config.categoryId) cleaned.categoryId = config.categoryId;
        cleaned.autoPublish = config.autoPublish || false;
        break;
    }
    return cleaned;
  };

  const triggerTypeOptions = [
    { value: 'ticket_created', label: 'Kreiran ticket' },
    { value: 'ticket_status_changed', label: 'Promijenjen status ticketa' },
    { value: 'time_scheduled', label: 'Vremenski zakazano' },
    { value: 'external_status_changed', label: 'Promijenjen status vanjskog servisa' }
  ];

  const actionTypeOptions = [
    { value: 'send_notification', label: t('workflows.actionTypes.send_notification') },
    { value: 'update_ticket_status', label: t('workflows.actionTypes.update_ticket_status') },
    { value: 'assign_technician', label: t('workflows.actionTypes.assign_technician') },
    { value: 'create_announcement', label: t('workflows.actionTypes.create_announcement') }
  ];

  const priorityOptions = [
    { value: '', label: 'Svi prioriteti' },
    { value: 'Niska', label: 'Niska' },
    { value: 'Srednja', label: 'Srednja' },
    { value: 'Visoka', label: 'Visoka' },
    { value: 'Hitna', label: 'Hitna' }
  ];

  const statusOptions = [
    { value: '', label: 'Svi statusi' },
    { value: 'Nova', label: 'Nova' },
    { value: 'U radu', label: 'U radu' },
    { value: 'Na čekanju', label: 'Na čekanju' },
    { value: 'Riješena', label: 'Riješena' },
    { value: 'Zatvorena', label: 'Zatvorena' }
  ];

  const requiredStatusOptions = statusOptions.filter(opt => opt.value !== '');

  const roleOptions = [
    { value: 'Registrirani_Korisnik', label: 'Registrirani korisnik' },
    { value: 'Tehničar', label: 'Tehničar' },
    { value: 'Administrator', label: 'Administrator' }
  ];

  const assignmentStrategyOptions = [
    { value: 'least_loaded', label: 'Najmanje opterećeni' },
    { value: 'round_robin', label: 'Kružno' },
    { value: 'specific', label: 'Specifični tehničar' }
  ];

  const externalStatusOptions = [
    { value: 'operational', label: 'Operativan' },
    { value: 'degraded', label: 'Degradiran' },
    { value: 'down', label: 'Nedostupan' }
  ];

  const renderTriggerConfig = () => {
    switch (selectedTriggerType) {
      case 'ticket_created':
        return (
          <div className="space-y-4 p-4 bg-gray-800 rounded-lg">
            <h4 className="text-sm font-medium text-gray-300">Filtri okidača (opcionalno)</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Prioritet"
                name="triggerConfig.priority"
                options={priorityOptions}
                error={errors.triggerConfig?.priority?.message}
                {...register('triggerConfig.priority')}
              />
              <Select
                label="Status"
                name="triggerConfig.status"
                options={statusOptions}
                error={errors.triggerConfig?.status?.message}
                {...register('triggerConfig.status')}
              />
            </div>
            <Input
              label="Ključne riječi u naslovu (opcionalno)"
              name="triggerConfig.titleKeywords"
              placeholder="npr: server, baza, mreža (odvojeno zarezom)"
              error={errors.triggerConfig?.titleKeywords?.message}
              {...register('triggerConfig.titleKeywords')}
            />
            <p className="text-xs text-gray-400">
              Workflow će se pokrenuti ako naslov ticketa sadrži bilo koju od navedenih riječi.
              Pretraga je case-insensitive i koristi substring matching (npr. "laptop" će uhvatiti "laptopa", "laptopu").
              Možete koristiti * kao wildcard (npr. "lap*" će uhvatiti "laptop", "lapač", itd.).
              Ostavljanje praznog ili ne specificiranje filtera će okidač aktivirati za sve tickete.
            </p>
          </div>
        );

      case 'ticket_status_changed':
        return (
          <div className="space-y-4 p-4 bg-gray-800 rounded-lg">
            <h4 className="text-sm font-medium text-gray-300">Konfiguracija prijelaza statusa</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Iz statusa"
                name="triggerConfig.fromStatus"
                options={requiredStatusOptions}
                required
                error={errors.triggerConfig?.fromStatus?.message}
                {...register('triggerConfig.fromStatus')}
              />
              <Select
                label="U status"
                name="triggerConfig.toStatus"
                options={requiredStatusOptions}
                required
                error={errors.triggerConfig?.toStatus?.message}
                {...register('triggerConfig.toStatus')}
              />
            </div>
          </div>
        );

      case 'time_scheduled':
        return (
          <div className="space-y-4 p-4 bg-gray-800 rounded-lg">
            <h4 className="text-sm font-medium text-gray-300">Vremensko zakazivanje</h4>
            <Input
              label="Cron izraz"
              name="triggerConfig.cronExpression"
              placeholder="0 9 * * 1"
              required
              error={errors.triggerConfig?.cronExpression?.message}
              {...register('triggerConfig.cronExpression')}
            />
            <div className="text-xs text-gray-400 space-y-1">
              <p>Format: minuta sat dan mjesec dan-u-tjednu</p>
              <p>Primjeri:</p>
              <ul className="list-disc list-inside ml-2">
                <li>0 9 * * * - Svaki dan u 9:00</li>
                <li>0 9 * * 1 - Svaki ponedjeljak u 9:00</li>
                <li>0 */6 * * * - Svakih 6 sati</li>
              </ul>
            </div>
          </div>
        );

      case 'external_status_changed':
        return (
          <div className="space-y-4 p-4 bg-gray-800 rounded-lg">
            <h4 className="text-sm font-medium text-gray-300">Konfiguracija vanjskog servisa</h4>
            <Input
              label="Naziv servisa"
              name="triggerConfig.serviceName"
              placeholder="GitHub"
              required
              error={errors.triggerConfig?.serviceName?.message}
              {...register('triggerConfig.serviceName')}
            />
            <Select
              label="Status uvjet"
              name="triggerConfig.statusCondition"
              options={externalStatusOptions}
              required
              error={errors.triggerConfig?.statusCondition?.message}
              {...register('triggerConfig.statusCondition')}
            />
          </div>
        );

      default:
        return null;
    }
  };

  const renderActionConfig = (index, actionType) => {
    const actionConfig = watchedActions[index]?.config || {};
    
    switch (actionType) {
      case 'send_notification':
        return (
          <div className="space-y-4 mt-4">
            <Select
              label="Uloga primatelja"
              name={`actions.${index}.config.recipientRole`}
              options={roleOptions}
              required
              error={errors.actions?.[index]?.config?.recipientRole?.message}
              {...register(`actions.${index}.config.recipientRole`)}
            />
            <Textarea
              label="Predložak poruke"
              name={`actions.${index}.config.messageTemplate`}
              placeholder="Npr: Novi ticket: {{ticket.title}}"
              rows={3}
              required
              error={errors.actions?.[index]?.config?.messageTemplate?.message}
              {...register(`actions.${index}.config.messageTemplate`)}
            />
            <p className="text-xs text-gray-400">
              Varijable: {'{'}{'{'} ticket.title {'}'}{'}'}, {'{'}{'{'} ticket.id {'}'}{'}'}, {'{'}{'{'} ticket.priority {'}'}{'}'}
            </p>
          </div>
        );

      case 'update_ticket_status':
        return (
          <div className="space-y-4 mt-4">
            <Select
              label="Novi status"
              name={`actions.${index}.config.newStatus`}
              options={requiredStatusOptions}
              required
              error={errors.actions?.[index]?.config?.newStatus?.message}
              {...register(`actions.${index}.config.newStatus`)}
            />
          </div>
        );

      case 'assign_technician':
        return (
          <div className="space-y-4 mt-4">
            <Select
              label="Strategija dodjele"
              name={`actions.${index}.config.assignmentStrategy`}
              options={assignmentStrategyOptions}
              required
              error={errors.actions?.[index]?.config?.assignmentStrategy?.message}
              {...register(`actions.${index}.config.assignmentStrategy`)}
            />
            {actionConfig.assignmentStrategy === 'specific' && (
              <Input
                label="ID tehničara"
                name={`actions.${index}.config.technicianId`}
                placeholder="UUID tehničara"
                error={errors.actions?.[index]?.config?.technicianId?.message}
                {...register(`actions.${index}.config.technicianId`)}
              />
            )}
            <div className="text-xs text-gray-400">
              <p>Strategije:</p>
              <ul className="list-disc list-inside ml-2">
                <li>Najmanje opterećeni - dodijeli tehničaru s najmanje aktivnih ticketa</li>
                <li>Kružno - dodijeli po redu svim tehničarima</li>
                <li>Specifični - dodijeli određenom tehničaru</li>
              </ul>
            </div>
          </div>
        );

      case 'create_announcement':
        return (
          <div className="space-y-4 mt-4">
            <Input
              label="Naslov obavijesti"
              name={`actions.${index}.config.announcementTitle`}
              placeholder="Npr: Sistemski problem"
              required
              error={errors.actions?.[index]?.config?.announcementTitle?.message}
              {...register(`actions.${index}.config.announcementTitle`)}
            />
            <Textarea
              label="Sadržaj obavijesti"
              name={`actions.${index}.config.announcementContent`}
              placeholder="Detaljni opis..."
              rows={4}
              required
              error={errors.actions?.[index]?.config?.announcementContent?.message}
              {...register(`actions.${index}.config.announcementContent`)}
            />
            <Input
              label="ID kategorije (opcionalno)"
              name={`actions.${index}.config.categoryId`}
              placeholder="UUID kategorije"
              error={errors.actions?.[index]?.config?.categoryId?.message}
              {...register(`actions.${index}.config.categoryId`)}
            />
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id={`actions.${index}.config.autoPublish`}
                className="rounded border-gray-600 bg-gray-700 text-blue-600 focus:ring-blue-500"
                {...register(`actions.${index}.config.autoPublish`)}
              />
              <label
                htmlFor={`actions.${index}.config.autoPublish`}
                className="text-sm text-gray-300"
              >
                Automatski objavi obavijest
              </label>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Basic Information Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-white border-b border-gray-700 pb-2">
          Osnovne informacije
        </h3>

        <Input
          label="Naziv pravila"
          name="name"
          placeholder="Unesite naziv pravila"
          required
          error={errors.name?.message}
          {...register('name')}
        />

        <Textarea
          label="Opis"
          name="description"
          placeholder="Unesite opis pravila (opcionalno)"
          rows={3}
          error={errors.description?.message}
          {...register('description')}
        />

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isEnabled"
            className="rounded border-gray-600 bg-gray-700 text-blue-600 focus:ring-blue-500"
            {...register('isEnabled')}
          />
          <label htmlFor="isEnabled" className="text-sm text-gray-300">
            Omogući pravilo
          </label>
        </div>
      </div>

      {/* Trigger Configuration Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-white border-b border-gray-700 pb-2">
          Konfiguracija okidača
        </h3>

        <Select
          label="Tip okidača"
          name="triggerType"
          options={triggerTypeOptions}
          required
          error={errors.triggerType?.message}
          {...register('triggerType')}
        />

        {renderTriggerConfig()}
      </div>

      {/* Actions Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-gray-700 pb-2">
          <h3 className="text-lg font-medium text-white">Akcije</h3>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => append({ type: 'send_notification', config: {} })}
            disabled={actionFields.length >= 10}
          >
            <Plus className="w-4 h-4 mr-1" />
            Dodaj akciju
          </Button>
        </div>

        {errors.actions?.root && (
          <p className="text-sm text-red-400">{errors.actions.root.message}</p>
        )}

        <div className="space-y-4">
          {actionFields.map((field, index) => (
            <div key={field.id} className="p-4 bg-gray-800 rounded-lg space-y-4 border border-gray-700">
              <div className="flex items-start justify-between">
                <h4 className="text-sm font-medium text-gray-300">Akcija {index + 1}</h4>
                {actionFields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="text-red-400 hover:text-red-300 transition-colors"
                    aria-label="Ukloni akciju"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <Select
                label="Tip akcije"
                name={`actions.${index}.type`}
                options={actionTypeOptions}
                required
                error={errors.actions?.[index]?.type?.message}
                {...register(`actions.${index}.type`)}
              />

              {renderActionConfig(index, watchedActions[index]?.type)}
            </div>
          ))}
        </div>

        {actionFields.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-4">
            Dodajte barem jednu akciju
          </p>
        )}
      </div>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-700">
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isLoading}
          >
            {t('common.cancel')}
          </Button>
        )}
        <Button
          type="submit"
          variant="primary"
          loading={isLoading}
          disabled={isLoading}
        >
          {isEditing ? t('common.save') : t('common.create')}
        </Button>
      </div>
    </form>
  );
};

export default WorkflowForm;
