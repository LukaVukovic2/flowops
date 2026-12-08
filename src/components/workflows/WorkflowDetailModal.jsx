/**
 * WorkflowDetailModal component for displaying workflow details and testing
 * Requirements: 4.9, 4.10, 12.1
 */

import React, { useState, useEffect } from 'react';
import { X, Play, Activity, Clock, Zap, CheckCircle, XCircle, AlertCircle, Edit2, Trash2 } from 'lucide-react';
import { useTranslation } from '../../context/TranslationContext';
import Button from '../common/Button';
import Badge from '../common/Badge';
import Modal from '../common/Modal';
import { formatDateTime } from '../../utils/dateFormatter';
import * as workflowService from '../../services/workflowService';
import { useNotification } from '../../context/NotificationContext';
import { getUserById } from '../../services/userService';

const WorkflowDetailModal = ({ workflow, isOpen, onClose, onEdit, onDelete }) => {
  const { t } = useTranslation();
  const [testResults, setTestResults] = useState(null);
  const [testing, setTesting] = useState(false);
  const [executions, setExecutions] = useState([]);
  const [loadingExecutions, setLoadingExecutions] = useState(false);
  const { showSuccess, showError } = useNotification();
  const [technicianNames, setTechnicianNames] = useState({});

  // Load execution history when modal opens
  useEffect(() => {
    if (isOpen && workflow) {
      loadExecutionHistory();
      loadTechnicianNames();
    } else {
      // Reset state when modal closes
      setTestResults(null);
      setExecutions([]);
      setTechnicianNames({});
    }
  }, [isOpen, workflow]);

  const loadTechnicianNames = async () => {
    if (!workflow || !workflow.actions) return;
    
    // Find all assign_technician actions with technicianId
    const technicianIds = workflow.actions
      .filter(action => action.type === 'assign_technician' && action.config?.technicianId)
      .map(action => action.config.technicianId);
    
    if (technicianIds.length === 0) return;
    
    // Fetch names for each technician
    const names = {};
    for (const techId of technicianIds) {
      try {
        const user = await getUserById(techId);
        if (user) {
          names[techId] = `${user.firstName} ${user.lastName}`;
        }
      } catch (error) {
        console.error(`Error fetching technician ${techId}:`, error);
      }
    }
    setTechnicianNames(names);
  };

  const loadExecutionHistory = async () => {
    if (!workflow) return;
    
    try {
      setLoadingExecutions(true);
      const data = await workflowService.getWorkflowExecutions(workflow.id, { page: 1, limit: 5 });
      setExecutions(data.executions || []);
    } catch (error) {
      console.error('Error loading execution history:', error);
      // Don't show error notification for execution history load failure
    } finally {
      setLoadingExecutions(false);
    }
  };

  const handleTestWorkflow = async () => {
    try {
      setTesting(true);
      setTestResults(null);
      
      const results = await workflowService.testWorkflow(workflow.id, {});
      setTestResults(results);
      
      if (results.result === 'success') {
        showSuccess('Testiranje workflow pravila uspješno završeno');
      } else {
        showError('Testiranje workflow pravila nije uspjelo');
      }
    } catch (error) {
      console.error('Error testing workflow:', error);
      const message = error.response?.data?.error?.message || 'Greška pri testiranju workflow pravila';
      showError(message);
      setTestResults({
        result: 'failure',
        actionsExecuted: 0,
        logs: [`Greška: ${message}`]
      });
    } finally {
      setTesting(false);
    }
  };

  if (!workflow) return null;

  // Get Croatian label for trigger type
  const getTriggerLabel = (type) => {
    const labels = {
      'ticket_created': 'Tiket kreiran',
      'ticket_status_changed': 'Status tiketa promijenjen',
      'time_scheduled': 'Vremenski raspored',
      'external_status_changed': 'Vanjski status promijenjen'
    };
    return labels[type] || type;
  };

  // Get icon for trigger type
  const getTriggerIcon = (type) => {
    const icons = {
      'ticket_created': Zap,
      'ticket_status_changed': Activity,
      'time_scheduled': Clock,
      'external_status_changed': Activity
    };
    return icons[type] || Activity;
  };

  // Get action label
  const getActionLabel = (type) => {
    const labels = {
      'update_ticket_status': 'Ažuriraj status tiketa',
      'assign_technician': 'Dodijeli tehničara',
      'create_announcement': 'Kreiraj objavu'
    };
    return labels[type] || type;
  };

  // Render action configuration in user-friendly format
  const renderActionConfig = (action) => {
    if (!action.config || Object.keys(action.config).length === 0) {
      return null;
    }

    switch (action.type) {
      case 'update_ticket_status':
        return (
          <div className="ml-6 space-y-2">
            {action.config.newStatus && (
              <div className="text-sm">
                <span className="text-gray-400">Novi status:</span>{' '}
                <Badge variant="info">{action.config.newStatus}</Badge>
              </div>
            )}
            {action.config.ticketId && (
              <div className="text-sm">
                <span className="text-gray-400">ID tiketa:</span>{' '}
                <span className="text-white font-mono text-xs">{action.config.ticketId}</span>
              </div>
            )}
          </div>
        );

      case 'assign_technician':
        return (
          <div className="ml-6 space-y-2">
            {action.config.assignmentStrategy && (
              <div className="text-sm">
                <span className="text-gray-400">Strategija dodjele:</span>{' '}
                <span className="text-white">
                  {action.config.assignmentStrategy === 'least_loaded' && 'Najmanje opterećeni'}
                  {action.config.assignmentStrategy === 'round_robin' && 'Kružno'}
                  {action.config.assignmentStrategy === 'specific' && 'Specifični tehničar'}
                </span>
              </div>
            )}
            {action.config.technicianId && (
              <div className="text-sm">
                <span className="text-gray-400">Tehničar:</span>{' '}
                <span className="text-white font-medium">
                  {technicianNames[action.config.technicianId] || 'Učitavanje...'}
                </span>
              </div>
            )}
          </div>
        );

      case 'create_announcement':
        return (
          <div className="ml-6 space-y-2">
            {action.config.title && (
              <div className="text-sm">
                <span className="text-gray-400">Naslov:</span>{' '}
                <span className="text-white font-medium">{action.config.title}</span>
              </div>
            )}
            {action.config.content && (
              <div className="text-sm">
                <span className="text-gray-400">Sadržaj:</span>
                <div className="mt-1 bg-gray-900 rounded p-2 text-white text-xs">
                  {action.config.content}
                </div>
              </div>
            )}
            {action.config.category && (
              <div className="text-sm">
                <span className="text-gray-400">Kategorija:</span>{' '}
                <Badge variant="secondary">{action.config.category}</Badge>
              </div>
            )}
            {action.config.priority && (
              <div className="text-sm">
                <span className="text-gray-400">Prioritet:</span>{' '}
                <Badge variant="warning">{action.config.priority}</Badge>
              </div>
            )}
          </div>
        );

      default:
        // Fallback to JSON for unknown action types
        return (
          <div className="ml-6">
            <p className="text-xs text-gray-400 mb-1">Konfiguracija:</p>
            <pre className="bg-gray-900 rounded p-2 text-xs text-gray-300 overflow-x-auto">
              {JSON.stringify(action.config, null, 2)}
            </pre>
          </div>
        );
    }
  };

  // Get status badge for test result
  const getResultBadge = (result) => {
    if (result === 'success') {
      return (
        <Badge variant="success" className="flex items-center gap-1.5">
          <CheckCircle size={16} />
          <span>{t('success.completed')}</span>
        </Badge>
      );
    } else if (result === 'failure') {
      return (
        <Badge variant="danger" className="flex items-center gap-1.5">
          <XCircle size={16} />
          <span>Neuspješno</span>
        </Badge>
      );
    } else {
      return (
        <Badge variant="warning" className="flex items-center gap-1.5">
          <AlertCircle size={16} />
          <span>Djelomično</span>
        </Badge>
      );
    }
  };

  const TriggerIcon = getTriggerIcon(workflow.triggerType);

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <div className="bg-gray-800 rounded-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gray-800 border-b border-gray-700 px-6 py-4 flex items-start justify-between z-10">
          <div className="flex-1 mr-4">
            <h2 className="text-2xl font-bold text-white mb-2">{workflow.name}</h2>
            {workflow.description && (
              <p className="text-gray-400">{workflow.description}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
            aria-label="Zatvori"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-4 space-y-6">
          {/* Status and Metadata */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-400 mb-1">Status</p>
              <Badge variant={workflow.isEnabled ? 'success' : 'default'}>
                {workflow.isEnabled ? 'Aktivno' : 'Pauzirano'}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-gray-400 mb-1">Kreirano</p>
              <p className="text-white">{formatDateTime(workflow.createdAt)}</p>
            </div>
          </div>

          {/* Okidač Configuration */}
          <div className="bg-gray-900 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <TriggerIcon size={20} className="text-blue-400" />
              Okidač
            </h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-400">Tip:</span>
                <Badge variant="info">{getTriggerLabel(workflow.triggerType)}</Badge>
              </div>
              {workflow.triggerConfig && Object.keys(workflow.triggerConfig).length > 0 && (
                <div>
                  <p className="text-sm text-gray-400 mb-2">Filtri:</p>
                  <div className="bg-gray-800 rounded p-3 space-y-2">
                    {workflow.triggerConfig.priority && (
                      <div className="text-sm">
                        <span className="text-gray-400">Prioritet:</span>{' '}
                        <span className="text-white">{workflow.triggerConfig.priority}</span>
                      </div>
                    )}
                    {workflow.triggerConfig.status && (
                      <div className="text-sm">
                        <span className="text-gray-400">Status:</span>{' '}
                        <span className="text-white">{workflow.triggerConfig.status}</span>
                      </div>
                    )}
                    {workflow.triggerConfig.titleKeywords && (
                      <div className="text-sm">
                        <span className="text-gray-400">Ključne riječi u naslovu:</span>{' '}
                        <span className="text-white">{workflow.triggerConfig.titleKeywords}</span>
                      </div>
                    )}
                    {workflow.triggerConfig.fromStatus && (
                      <div className="text-sm">
                        <span className="text-gray-400">Iz statusa:</span>{' '}
                        <span className="text-white">{workflow.triggerConfig.fromStatus}</span>
                      </div>
                    )}
                    {workflow.triggerConfig.toStatus && (
                      <div className="text-sm">
                        <span className="text-gray-400">U status:</span>{' '}
                        <span className="text-white">{workflow.triggerConfig.toStatus}</span>
                      </div>
                    )}
                    {workflow.triggerConfig.cronExpression && (
                      <div className="text-sm">
                        <span className="text-gray-400">Cron izraz:</span>{' '}
                        <span className="text-white font-mono">{workflow.triggerConfig.cronExpression}</span>
                      </div>
                    )}
                    {workflow.triggerConfig.serviceName && (
                      <div className="text-sm">
                        <span className="text-gray-400">Servis:</span>{' '}
                        <span className="text-white">{workflow.triggerConfig.serviceName}</span>
                      </div>
                    )}
                    {workflow.triggerConfig.statusCondition && (
                      <div className="text-sm">
                        <span className="text-gray-400">Status uvjet:</span>{' '}
                        <span className="text-white">{workflow.triggerConfig.statusCondition}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="bg-gray-900 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <Activity size={20} className="text-purple-400" />
              Akcije ({workflow.actions?.length || 0})
            </h3>
            <div className="space-y-3">
              {workflow.actions?.map((action, index) => (
                <div key={index} className="bg-gray-800 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-white font-medium">{index + 1}.</span>
                    <Badge variant="secondary">{getActionLabel(action.type)}</Badge>
                  </div>
                  {renderActionConfig(action)}
                </div>
              ))}
            </div>
          </div>

          {/* Test Workflow Button */}
          <div className="border-t border-gray-700 pt-4">
            <Button
              onClick={handleTestWorkflow}
              disabled={testing}
              variant="primary"
              className="w-full"
            >
              {testing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                  Testiranje...
                </>
              ) : (
                <>
                  <Play size={20} className="mr-2" />
                  Testiraj Workflow
                </>
              )}
            </Button>
            <p className="text-xs text-gray-400 mt-2 text-center">
              Testiranje izvršava workflow bez stvarnih promjena (dry-run)
            </p>
          </div>

          {/* Test Results */}
          {testResults && (
            <div className="bg-gray-900 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-white">Rezultati testiranja</h3>
                {getResultBadge(testResults.result)}
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-4 text-sm">
                  <div>
                    <span className="text-gray-400">Izvršene akcije: </span>
                    <span className="text-white font-medium">{testResults.actionsExecuted}</span>
                  </div>
                </div>

                {testResults.logs && testResults.logs.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-400 mb-2">Log izvršavanja:</p>
                    <div className="bg-gray-800 rounded-lg p-3 max-h-64 overflow-y-auto">
                      <div className="space-y-1 font-mono text-xs">
                        {testResults.logs.map((log, index) => (
                          <div
                            key={index}
                            className={`
                              ${log.toLowerCase().includes('error') || log.toLowerCase().includes('greška') 
                                ? 'text-red-400' 
                                : log.toLowerCase().includes('warning') || log.toLowerCase().includes('upozorenje')
                                ? 'text-yellow-400'
                                : log.toLowerCase().includes('success') || log.toLowerCase().includes('completed')
                                ? 'text-green-400'
                                : 'text-gray-300'
                              }
                            `}
                          >
                            {log}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Recent Executions */}
          {!loadingExecutions && executions.length > 0 && (
            <div className="bg-gray-900 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-white mb-3">Povijest izvršavanja (zadnjih 5)</h3>
              <div className="space-y-2">
                {executions.map((execution) => (
                  <div key={execution.id} className="bg-gray-800 rounded-lg p-3 flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {getResultBadge(execution.status)}
                        <span className="text-xs text-gray-400">{formatDateTime(execution.executed_at)}</span>
                      </div>
                      {execution.error_message && (
                        <p className="text-xs text-red-400 mt-1">{execution.error_message}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-800 border-t border-gray-700 px-6 py-4">
          <div className="flex items-center gap-3">
            {onEdit && (
              <Button 
                onClick={() => {
                  onEdit(workflow);
                  onClose();
                }} 
                variant="primary" 
                className="flex-1"
              >
                <Edit2 size={16} className="mr-2" />
                Uredi
              </Button>
            )}
            {onDelete && (
              <Button 
                onClick={() => {
                  onDelete(workflow);
                  onClose();
                }} 
                variant="danger" 
                className="flex-1"
              >
                <Trash2 size={16} className="mr-2" />
                Obriši
              </Button>
            )}
            <Button onClick={onClose} variant="secondary" className="flex-1">
              Zatvori
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default WorkflowDetailModal;
