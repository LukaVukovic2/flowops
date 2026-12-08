/**
 * Audit Logs Page
 * Administrator interface for viewing audit logs
 * Requirements: 16.7, 16.8, 16.9
 */

import React, { useState, useEffect } from 'react';
import { FileText, Filter, RefreshCw, X } from 'lucide-react';
import * as auditService from '../../services/auditService.js';
import { useNotification } from '../../context/NotificationContext.jsx';
import Button from '../../components/common/Button.jsx';
import Badge from '../../components/common/Badge.jsx';
import Select from '../../components/common/Select.jsx';
import Input from '../../components/common/Input.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import LoadingSkeleton from '../../components/common/LoadingSkeleton.jsx';
import { formatDateTime } from '../../utils/dateFormatter.js';

const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0
  });

  // Filters
  const [filters, setFilters] = useState({
    userId: '',
    actionType: '',
    resourceType: '',
    fromDate: '',
    toDate: ''
  });

  const [showFilters, setShowFilters] = useState(false);
  const { showError } = useNotification();

  // Action types for filtering
  const actionTypes = [
    { value: '', label: 'Sve akcije' },
    { value: 'auth.login_attempt', label: 'Pokušaj prijave' },
    { value: 'auth.login_success', label: 'Uspješna prijava' },
    { value: 'auth.login_failed', label: 'Neuspješna prijava' },
    { value: 'auth.user_registered', label: 'Registracija korisnika' },
    { value: 'user.role_changed', label: 'Promjena uloge' },
    { value: 'user.deactivated', label: 'Deaktivacija korisnika' },
    { value: 'user.activated', label: 'Aktivacija korisnika' },
    { value: 'user.password_reset', label: 'Resetiranje lozinke' },
    { value: 'ticket.created', label: 'Kreiranje tiketa' },
    { value: 'ticket.updated', label: 'Ažuriranje tiketa' },
    { value: 'ticket.status_changed', label: 'Promjena statusa tiketa' },
    { value: 'ticket.assigned', label: 'Dodjeljivanje tiketa' },
    { value: 'announcement.created', label: 'Kreiranje objave' },
    { value: 'announcement.published', label: 'Objava objave' },
    { value: 'asset.created', label: 'Kreiranje imovine' },
    { value: 'asset.updated', label: 'Ažuriranje imovine' },
    { value: 'asset.deleted', label: 'Brisanje imovine' },
    { value: 'workflow.created', label: 'Kreiranje workflow pravila' },
    { value: 'workflow.updated', label: 'Ažuriranje workflow pravila' },
    { value: 'workflow.toggled', label: 'Promjena statusa workflow pravila' },
    { value: 'workflow.deleted', label: 'Brisanje workflow pravila' },
    { value: 'workflow.execution_success', label: 'Uspješno izvršavanje workflow pravila' },
    { value: 'workflow.execution_failed', label: 'Neuspješno izvršavanje workflow pravila' }
  ];

  // Resource types for filtering
  const resourceTypes = [
    { value: '', label: 'Svi resursi' },
    { value: 'user', label: 'Korisnik' },
    { value: 'ticket', label: 'Tiket' },
    { value: 'announcement', label: 'Objava' },
    { value: 'asset', label: 'Imovina' },
    { value: 'workflow_rule', label: 'Workflow pravilo' }
  ];

  // Load audit logs on mount and when filters or pagination change
  useEffect(() => {
    loadAuditLogs();
  }, [pagination.page, pagination.limit]);

  // Load users for filter dropdown
  useEffect(() => {
    loadUsers();
  }, []);

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await auditService.getAuditLogs({
        ...filters,
        page: pagination.page,
        limit: pagination.limit
      });
      
      setLogs(result.logs || []);
      setPagination(prev => ({
        ...prev,
        total: result.pagination?.total || 0,
        totalPages: result.pagination?.totalPages || 0
      }));
    } catch (err) {
      console.error('Error loading audit logs:', err);
      setError('Greška pri učitavanju logova aktivnosti');
      showError('Greška pri učitavanju logova aktivnosti');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const result = await auditService.getUsers();
      setUsers(result || []);
    } catch (err) {
      console.error('Error loading users:', err);
      // Don't show error notification for this, it's not critical
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleApplyFilters = () => {
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
    loadAuditLogs();
  };

  const handleClearFilters = () => {
    setFilters({
      userId: '',
      actionType: '',
      resourceType: '',
      fromDate: '',
      toDate: ''
    });
    setPagination(prev => ({ ...prev, page: 1 }));
    // Will trigger reload via useEffect
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const getActionBadgeVariant = (actionType) => {
    if (actionType.includes('success') || actionType.includes('login_attempt')) {
      return 'success';
    }
    if (actionType.includes('failed') || actionType.includes('deleted')) {
      return 'danger';
    }
    if (actionType.includes('changed') || actionType.includes('updated')) {
      return 'warning';
    }
    if (actionType.includes('created') || actionType.includes('activated')) {
      return 'info';
    }
    return 'default';
  };

  const getActionLabel = (actionType) => {
    const action = actionTypes.find(a => a.value === actionType);
    return action ? action.label : actionType;
  };

  const getResourceLabel = (resourceType) => {
    const resource = resourceTypes.find(r => r.value === resourceType);
    return resource ? resource.label : resourceType;
  };

  const getUserEmail = (userId) => {
    if (!userId) return 'Sustav';
    const user = users.find(u => u.id === userId);
    return user ? user.email : userId;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileText className="h-8 w-8 text-primary-500" />
          <h1 className="text-3xl font-bold text-white">Zapisnik aktivnosti</h1>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            icon={Filter}
          >
            {showFilters ? 'Sakrij filtre' : 'Prikaži filtre'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={loadAuditLogs}
            icon={RefreshCw}
            disabled={loading}
          >
            Osvježi
          </Button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-neutral-800 border border-neutral-700 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Filteri</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Select
              label="Korisnik"
              value={filters.userId}
              onChange={(e) => handleFilterChange('userId', e.target.value)}
            >
              <option value="">Svi korisnici</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.email}
                </option>
              ))}
            </Select>

            <Select
              label="Akcija"
              value={filters.actionType}
              onChange={(e) => handleFilterChange('actionType', e.target.value)}
            >
              {actionTypes.map(action => (
                <option key={action.value} value={action.value}>
                  {action.label}
                </option>
              ))}
            </Select>

            <Select
              label="Resurs"
              value={filters.resourceType}
              onChange={(e) => handleFilterChange('resourceType', e.target.value)}
            >
              {resourceTypes.map(resource => (
                <option key={resource.value} value={resource.value}>
                  {resource.label}
                </option>
              ))}
            </Select>

            <Input
              type="date"
              label="Od datuma"
              value={filters.fromDate}
              onChange={(e) => handleFilterChange('fromDate', e.target.value)}
            />

            <Input
              type="date"
              label="Do datuma"
              value={filters.toDate}
              onChange={(e) => handleFilterChange('toDate', e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearFilters}
              icon={X}
            >
              Očisti filtre
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleApplyFilters}
              icon={Filter}
            >
              Primijeni filtre
            </Button>
          </div>
        </div>
      )}

      {/* Audit Logs Table */}
      <div className="bg-neutral-800 border border-neutral-700 rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-4">
            {[...Array(10)].map((_, i) => (
              <LoadingSkeleton key={i} height="h-16" />
            ))}
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-red-400">{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={loadAuditLogs}
              className="mt-4"
            >
              Pokušaj ponovno
            </Button>
          </div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center">
            <FileText className="h-16 w-16 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">Nema logova aktivnosti</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-neutral-900 border-b border-neutral-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Vrijeme
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Korisnik
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Akcija
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Resurs
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      IP Adresa
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-700">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-neutral-750">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {formatDateTime(log.created_at)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {getUserEmail(log.user_id)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={getActionBadgeVariant(log.action_type)}>
                          {getActionLabel(log.action_type)}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {log.resource_type ? (
                          <span>
                            {getResourceLabel(log.resource_type)}
                            {log.resource_id && (
                              <span className="text-gray-500 text-xs ml-1">
                                ({log.resource_id.substring(0, 8)})
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="text-gray-500">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                        {log.ip_address || '—'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {log.details?.success !== undefined ? (
                          <Badge variant={log.details.success ? 'success' : 'danger'}>
                            {log.details.success ? 'Uspjeh' : 'Greška'}
                          </Badge>
                        ) : (
                          <span className="text-gray-500">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="px-6 py-4 border-t border-neutral-700">
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            )}

            {/* Summary */}
            <div className="px-6 py-3 bg-neutral-900 border-t border-neutral-700 text-sm text-gray-400">
              Prikazano {logs.length} od {pagination.total} ukupno logova
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AuditLogsPage;
