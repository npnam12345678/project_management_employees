import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, Users, Building2, AlertCircle } from 'lucide-react';
import { departmentService } from '../services/departmentService';
import { Department, DepartmentCreate, DepartmentUpdate, Employee, ToastNotification } from '../types';
import { Modal } from '../components/Common/Modal';
import { ConfirmDialog } from '../components/Common/ConfirmDialog';
import { Toast } from '../components/Common/Toast';

export const DepartmentsPage: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [formData, setFormData] = useState<DepartmentCreate>({ name: '', code: '', description: '' });
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // View employees modal state
  const [isViewEmployeesOpen, setIsViewEmployeesOpen] = useState(false);
  const [currentDeptForEmployees, setCurrentDeptForEmployees] = useState<Department | null>(null);
  const [deptEmployees, setDeptEmployees] = useState<Employee[]>([]);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(false);

  // Delete confirm dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deptToDelete, setDeptToDelete] = useState<Department | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast notifications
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

  const fetchDepartments = async () => {
    setIsLoading(true);
    try {
      const data = await departmentService.getDepartments();
      setDepartments(data);
    } catch (err: any) {
      addToast('error', 'Failed to load department records.', 'Error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleOpenCreateModal = () => {
    setEditingDept(null);
    setFormData({ name: '', code: '', description: '' });
    setFormErrors({});
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (dept: Department) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name,
      code: dept.code,
      description: dept.description || '',
    });
    setFormErrors({});
    setIsFormModalOpen(true);
  };

  const handleOpenViewEmployees = async (dept: Department) => {
    setCurrentDeptForEmployees(dept);
    setIsViewEmployeesOpen(true);
    setIsLoadingEmployees(true);
    try {
      const employees = await departmentService.getDepartmentEmployees(dept.id);
      setDeptEmployees(employees);
    } catch {
      addToast('error', 'Failed to load employees for this department.');
    } finally {
      setIsLoadingEmployees(false);
    }
  };

  const validateForm = () => {
    const errors: { [key: string]: string } = {};
    if (!formData.name.trim()) errors.name = 'Department name cannot be blank.';
    if (!formData.code.trim()) errors.code = 'Department code cannot be blank.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      if (editingDept) {
        await departmentService.updateDepartment(editingDept.id, formData);
        addToast('success', `Department "${formData.name}" updated successfully.`);
      } else {
        await departmentService.createDepartment(formData);
        addToast('success', `Department "${formData.name}" created successfully.`);
      }
      setIsFormModalOpen(false);
      fetchDepartments();
    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.detail) {
        const detail = err.response.data.detail;
        if (Array.isArray(detail)) {
          const newErrors: { [key: string]: string } = {};
          detail.forEach((item: any) => {
            if (item.loc && item.loc.length > 1) {
              newErrors[item.loc[1]] = item.msg;
            }
          });
          setFormErrors(newErrors);
        } else if (typeof detail === 'string') {
          addToast('error', detail, 'Error');
        }
      } else {
        addToast('error', 'An error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deptToDelete) return;

    setIsDeleting(true);
    try {
      await departmentService.deleteDepartment(deptToDelete.id);
      addToast('success', `Department "${deptToDelete.name}" deleted successfully.`);
      setIsDeleteDialogOpen(false);
      fetchDepartments();
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.detail ||
        'Cannot delete this department because it still has assigned employees.';
      addToast('error', errorMsg, 'Cannot Delete');
    } finally {
      setIsDeleting(false);
      setDeptToDelete(null);
    }
  };

  // Filtered list
  const filteredDepartments = departments.filter((d) => {
    const query = searchQuery.toLowerCase();
    return d.name.toLowerCase().includes(query) || d.code.toLowerCase().includes(query);
  });

  return (
    <div>
      <Toast toasts={toasts} onClose={removeToast} />

      {/* Main Container Card */}
      <div className="card table-card">
        {/* Top Header Bar */}
        <div style={{ padding: '1.5rem 1.75rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 className="text-2xl font-bold" style={{ letterSpacing: '-0.02em' }}>Departments</h2>
            <p className="text-xs text-muted" style={{ marginTop: '2px' }}>All organizational units and department structures ({filteredDepartments.length} total)</p>
          </div>

          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} />
            <span>Add Department</span>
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
              placeholder="Search by department name or code..."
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
              <p className="text-xs text-muted">Loading departments...</p>
            </div>
          ) : filteredDepartments.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Building2 size={36} style={{ margin: '0 auto 0.5rem', opacity: 0.4 }} />
              <p>No matching departments found.</p>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Dept Code</th>
                  <th>Department Name</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDepartments.map((dept) => (
                  <tr key={dept.id}>
                    <td>
                      <span className="badge badge-primary">{dept.code}</span>
                    </td>
                    <td>
                      <div className="font-semibold">{dept.name}</div>
                    </td>
                    <td>
                      <div className="text-sm text-secondary" style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
                        {dept.description || <span className="text-muted">No description provided</span>}
                      </div>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="btn-icon btn-outline"
                          title="View assigned employees"
                          onClick={() => handleOpenViewEmployees(dept)}
                        >
                          <Users size={16} />
                        </button>
                        <button
                          className="btn-icon btn-outline"
                          title="Edit department"
                          onClick={() => handleOpenEditModal(dept)}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          className="btn-icon btn-outline"
                          title="Delete department"
                          style={{ color: 'var(--danger)' }}
                          onClick={() => {
                            setDeptToDelete(dept);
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

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingDept ? 'Edit Department' : 'Add New Department'}
      >
        <form onSubmit={handleFormSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="dept-name">
              Department Name <span className="required">*</span>
            </label>
            <input
              id="dept-name"
              type="text"
              className={`form-input ${formErrors.name ? 'is-invalid' : ''}`}
              placeholder="e.g. Technology & Engineering"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            {formErrors.name && <div className="form-error">{formErrors.name}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="dept-code">
              Department Code <span className="required">*</span>
            </label>
            <input
              id="dept-code"
              type="text"
              className={`form-input ${formErrors.code ? 'is-invalid' : ''}`}
              placeholder="e.g. TECH_01"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            />
            {formErrors.code && <div className="form-error">{formErrors.code}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="dept-desc">
              Department Description
            </label>
            <textarea
              id="dept-desc"
              rows={3}
              className="form-textarea"
              placeholder="Describe department roles and key responsibilities..."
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
              {isSubmitting ? <div className="spinner" /> : editingDept ? 'Save Changes' : 'Create Department'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Employees in Department Modal */}
      <Modal
        isOpen={isViewEmployeesOpen}
        onClose={() => setIsViewEmployeesOpen(false)}
        title={`Staff in: ${currentDeptForEmployees?.name || ''}`}
        maxWidth="680px"
      >
        <div>
          {isLoadingEmployees ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <div className="spinner" style={{ margin: '0 auto 0.5rem', borderColor: 'var(--primary)' }} />
              <p className="text-xs text-muted">Loading assigned employees...</p>
            </div>
          ) : deptEmployees.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No employees assigned to this department yet.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Full Name</th>
                    <th>Position</th>
                    <th>Email</th>
                    <th>Phone</th>
                  </tr>
                </thead>
                <tbody>
                  {deptEmployees.map((emp) => (
                    <tr key={emp.id}>
                      <td className="font-semibold">{emp.full_name}</td>
                      <td>
                        <span className="badge badge-info">{emp.position}</span>
                      </td>
                      <td className="text-secondary">{emp.email || '-'}</td>
                      <td className="text-secondary">{emp.phone || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
            <button className="btn btn-secondary" onClick={() => setIsViewEmployeesOpen(false)}>
              Close
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Confirm Delete Department"
        message={`Are you sure you want to delete department "${deptToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete Department"
        isLoading={isDeleting}
      />
    </div>
  );
};
