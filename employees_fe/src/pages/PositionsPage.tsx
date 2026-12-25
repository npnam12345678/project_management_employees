import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, Briefcase } from 'lucide-react';
import { positionService } from '../services/positionService';
import { Position, PositionCreate, ToastNotification } from '../types';
import { Modal } from '../components/Common/Modal';
import { ConfirmDialog } from '../components/Common/ConfirmDialog';
import { Toast } from '../components/Common/Toast';

export const PositionsPage: React.FC = () => {
  const [positions, setPositions] = useState<Position[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Form Modal
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingPos, setEditingPos] = useState<Position | null>(null);
  const [formData, setFormData] = useState<PositionCreate>({
    position_code: '',
    position_name: '',
    level: 'Specialist',
    description: '',
  });
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [posToDelete, setPosToDelete] = useState<Position | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const addToast = (type: ToastNotification['type'], message: string, title?: string) => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, type, message, title }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const fetchPositions = async () => {
    setIsLoading(true);
    try {
      const data = await positionService.getPositions();
      setPositions(data);
    } catch {
      addToast('error', 'Failed to load positions list.', 'Error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPositions();
  }, []);

  const handleOpenCreateModal = () => {
    setEditingPos(null);
    setFormData({
      position_code: '',
      position_name: '',
      level: 'Specialist',
      description: '',
    });
    setFormErrors({});
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (pos: Position) => {
    setEditingPos(pos);
    setFormData({
      position_code: pos.position_code,
      position_name: pos.position_name,
      level: pos.level,
      description: pos.description || '',
    });
    setFormErrors({});
    setIsFormModalOpen(true);
  };

  const validateForm = () => {
    const errors: { [key: string]: string } = {};
    if (!formData.position_code.trim()) errors.position_code = 'Position code is required.';
    if (!formData.position_name.trim()) errors.position_name = 'Position title is required.';
    if (!formData.level.trim()) errors.level = 'Position level is required.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      if (editingPos) {
        await positionService.updatePosition(editingPos.id, formData);
        addToast('success', `Position "${formData.position_name}" updated successfully.`);
      } else {
        await positionService.createPosition(formData);
        addToast('success', `Position "${formData.position_name}" created successfully.`);
      }
      setIsFormModalOpen(false);
      fetchPositions();
    } catch (err: any) {
      addToast('error', err.response?.data?.detail || 'An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!posToDelete) return;
    setIsDeleting(true);
    try {
      await positionService.deletePosition(posToDelete.id);
      addToast('success', `Position "${posToDelete.position_name}" deleted.`);
      setIsDeleteDialogOpen(false);
      fetchPositions();
    } catch (err: any) {
      addToast('error', err.response?.data?.detail || 'Could not delete this position.');
    } finally {
      setIsDeleting(false);
      setPosToDelete(null);
    }
  };

  const filteredPositions = positions.filter((p) => {
    const query = searchQuery.toLowerCase();
    return (
      p.position_name.toLowerCase().includes(query) ||
      p.position_code.toLowerCase().includes(query) ||
      p.level.toLowerCase().includes(query)
    );
  });

  return (
    <div>
      <Toast toasts={toasts} onClose={removeToast} />

      {/* Main Container Card */}
      <div className="card table-card">
        {/* Top Header Bar */}
        <div style={{ padding: '1.5rem 1.75rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 className="text-2xl font-bold" style={{ letterSpacing: '-0.02em' }}>Positions & Job Roles</h2>
            <p className="text-xs text-muted" style={{ marginTop: '2px' }}>Hierarchical roles and seniority levels ({filteredPositions.length} total)</p>
          </div>

          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} />
            <span>Add Position</span>
          </button>
        </div>

        {/* Dashed Separator Line */}
        <div style={{ borderBottom: '1px dashed var(--border-color)', margin: '0 1.75rem' }} />

        {/* Search Bar Row */}
        <div style={{ padding: '1.25rem 1.75rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <div style={{ position: 'relative', width: '100%', maxWidth: '420px' }}>
            <input
              type="text"
              className="form-input"
              style={{ paddingRight: '2.5rem' }}
              placeholder="Search by title, code, or level..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search
              size={18}
              style={{
                position: 'absolute',
                right: '0.875rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
              }}
            />
          </div>
        </div>

        <div className="table-responsive">
          {isLoading ? (
            <div style={{ padding: '3rem', textAlign: 'center' }}>
              <div className="spinner" style={{ margin: '0 auto 0.75rem', borderColor: 'var(--primary)' }} />
              <p className="text-xs text-muted">Loading positions...</p>
            </div>
          ) : filteredPositions.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Briefcase size={36} style={{ margin: '0 auto 0.5rem', opacity: 0.4 }} />
              <p>No job positions found.</p>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Position Code</th>
                  <th>Position Title</th>
                  <th>Seniority / Level</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPositions.map((pos) => (
                  <tr key={pos.id}>
                    <td>
                      <span className="badge badge-warning">{pos.position_code}</span>
                    </td>
                    <td>
                      <div className="font-semibold">{pos.position_name}</div>
                    </td>
                    <td>
                      <span className="badge badge-primary">{pos.level}</span>
                    </td>
                    <td>
                      <div className="text-sm text-secondary" style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
                        {pos.description || <span className="text-muted">-</span>}
                      </div>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="btn-icon btn-outline"
                          title="Edit position"
                          onClick={() => handleOpenEditModal(pos)}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          className="btn-icon btn-outline"
                          title="Delete position"
                          style={{ color: 'var(--danger)' }}
                          onClick={() => {
                            setPosToDelete(pos);
                            setIsDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal Create/Edit */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingPos ? 'Edit Position' : 'Add New Position'}
      >
        <form onSubmit={handleFormSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="pos-code">
              Position Code <span className="required">*</span>
            </label>
            <input
              id="pos-code"
              type="text"
              className={`form-input ${formErrors.position_code ? 'is-invalid' : ''}`}
              placeholder="e.g. DEV_LEAD, HR_MGR"
              value={formData.position_code}
              onChange={(e) => setFormData({ ...formData, position_code: e.target.value })}
            />
            {formErrors.position_code && <div className="form-error">{formErrors.position_code}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pos-name">
              Position Title <span className="required">*</span>
            </label>
            <input
              id="pos-name"
              type="text"
              className={`form-input ${formErrors.position_name ? 'is-invalid' : ''}`}
              placeholder="e.g. Engineering Team Lead"
              value={formData.position_name}
              onChange={(e) => setFormData({ ...formData, position_name: e.target.value })}
            />
            {formErrors.position_name && <div className="form-error">{formErrors.position_name}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pos-level">
              Level / Seniority <span className="required">*</span>
            </label>
            <input
              id="pos-level"
              type="text"
              className={`form-input ${formErrors.level ? 'is-invalid' : ''}`}
              placeholder="e.g. Junior, Mid-level, Senior, Lead, Director..."
              value={formData.level}
              onChange={(e) => setFormData({ ...formData, level: e.target.value })}
            />
            {formErrors.level && <div className="form-error">{formErrors.level}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pos-desc">
              Description
            </label>
            <textarea
              id="pos-desc"
              rows={3}
              className="form-textarea"
              placeholder="Describe position responsibilities and expectations..."
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsFormModalOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? <div className="spinner" /> : editingPos ? 'Save Changes' : 'Create Position'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Confirm Delete Position"
        message={`Are you sure you want to permanently delete position "${posToDelete?.position_name}"?`}
        confirmText="Delete Position"
        isLoading={isDeleting}
      />
    </div>
  );
};
