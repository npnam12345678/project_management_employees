import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, Users, Mail, Phone, Calendar, MapPin, CreditCard, Filter } from 'lucide-react';
import { employeeService } from '../services/employeeService';
import { departmentService } from '../services/departmentService';
import { positionService } from '../services/positionService';
import { Department, Employee, EmployeeCreate, Position, ToastNotification } from '../types';
import { Modal } from '../components/Common/Modal';
import { ConfirmDialog } from '../components/Common/ConfirmDialog';
import { Toast } from '../components/Common/Toast';

export const EmployeesPage: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Form Modal
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState<EmployeeCreate>({
    full_name: '',
    day_of_birth: '',
    sex: 'Male',
    departments_id: '',
    position: '',
    phone: '',
    email: '',
    citizen_identification_number: '',
    address: '',
  });
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast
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

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [empData, deptData, posData] = await Promise.all([
        employeeService.getEmployees(),
        departmentService.getDepartments(),
        positionService.getPositions().catch(() => []),
      ]);
      setEmployees(empData);
      setDepartments(deptData);
      setPositions(posData);
    } catch {
      addToast('error', 'Failed to load employee records.', 'Error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenCreateModal = () => {
    setEditingEmployee(null);
    setFormData({
      full_name: '',
      day_of_birth: '',
      sex: 'Male',
      departments_id: departments.length > 0 ? departments[0].id : '',
      position: positions.length > 0 ? positions[0].position_name : 'Staff',
      phone: '',
      email: '',
      citizen_identification_number: '',
      address: '',
    });
    setFormErrors({});
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (emp: Employee) => {
    setEditingEmployee(emp);
    setFormData({
      full_name: emp.full_name,
      day_of_birth: emp.day_of_birth || '',
      sex: emp.sex || 'Male',
      departments_id: emp.departments_id,
      position: emp.position,
      phone: emp.phone || '',
      email: emp.email || '',
      citizen_identification_number: emp.citizen_identification_number,
      address: emp.address || '',
    });
    setFormErrors({});
    setIsFormModalOpen(true);
  };

  const validateForm = () => {
    const errors: { [key: string]: string } = {};
    if (!formData.full_name.trim()) errors.full_name = 'Full name is required.';
    if (!formData.day_of_birth) errors.day_of_birth = 'Date of birth is required.';
    if (!formData.departments_id) errors.departments_id = 'Please select a department.';
    if (!formData.position) errors.position = 'Please specify or select a position.';
    if (!formData.citizen_identification_number.trim()) {
      errors.citizen_identification_number = 'National ID / Citizen ID is required.';
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email format.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      if (editingEmployee) {
        await employeeService.updateEmployee(editingEmployee.id, formData);
        addToast('success', `Employee "${formData.full_name}" updated successfully.`);
      } else {
        await employeeService.createEmployee(formData);
        addToast('success', `Employee "${formData.full_name}" added successfully.`);
      }
      setIsFormModalOpen(false);
      fetchData();
    } catch (err: any) {
      if (err.response?.data?.detail) {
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
        addToast('error', 'An error occurred. Please try again.', 'Error');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!employeeToDelete) return;
    setIsDeleting(true);
    try {
      await employeeService.deleteEmployee(employeeToDelete.id);
      addToast('success', `Deleted employee "${employeeToDelete.full_name}".`);
      setIsDeleteDialogOpen(false);
      fetchData();
    } catch (err: any) {
      addToast('error', err.response?.data?.detail || 'Could not delete this employee.', 'Error');
    } finally {
      setIsDeleting(false);
      setEmployeeToDelete(null);
    }
  };

  const getDeptName = (deptId: string) => {
    const dept = departments.find((d) => d.id === deptId);
    return dept ? dept.name : 'Unassigned';
  };

  // Filtered employees
  const filteredEmployees = employees.filter((emp) => {
    const query = searchQuery.toLowerCase();
    const matchesQuery =
      emp.full_name.toLowerCase().includes(query) ||
      (emp.email && emp.email.toLowerCase().includes(query)) ||
      emp.citizen_identification_number.toLowerCase().includes(query) ||
      emp.position.toLowerCase().includes(query);

    const matchesDept = selectedDeptFilter ? emp.departments_id === selectedDeptFilter : true;
    return matchesQuery && matchesDept;
  });

  return (
    <div>
      <Toast toasts={toasts} onClose={removeToast} />

      {/* Main Container Card */}
      <div className="card table-card">
        {/* Top Header Bar */}
        <div style={{ padding: '1.5rem 1.75rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 className="text-2xl font-bold" style={{ letterSpacing: '-0.02em' }}>Employee Directory</h2>
            <p className="text-xs text-muted" style={{ marginTop: '2px' }}>All active staff and personnel profiles ({filteredEmployees.length} total)</p>
          </div>

          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} />
            <span>Add Employee</span>
          </button>
        </div>

        {/* Dashed Separator Line */}
        <div style={{ borderBottom: '1px dashed var(--border-color)', margin: '0 1.75rem' }} />

        {/* Search & Filter Row */}
        <div style={{ padding: '1.25rem 1.75rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: '280px', maxWidth: '650px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <input
                type="text"
                className="form-input"
                style={{ paddingRight: '2.5rem' }}
                placeholder="Search by name, email, national ID, position..."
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

            <div style={{ minWidth: '180px' }}>
              <select
                className="form-select"
                value={selectedDeptFilter}
                onChange={(e) => setSelectedDeptFilter(e.target.value)}
              >
                <option value="">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="table-responsive">
          {isLoading ? (
            <div style={{ padding: '3rem', textAlign: 'center' }}>
              <div className="spinner" style={{ margin: '0 auto 0.75rem', borderColor: 'var(--primary)' }} />
              <p className="text-xs text-muted">Loading employee profiles...</p>
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Users size={36} style={{ margin: '0 auto 0.5rem', opacity: 0.4 }} />
              <p>No matching employee profiles found.</p>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Department</th>
                  <th>Position</th>
                  <th>Gender / DOB</th>
                  <th>National ID / Address</th>
                  <th>Contact</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id}>
                    <td>
                      <div className="font-semibold">{emp.full_name}</div>
                      {emp.email && <div className="text-xs text-muted">{emp.email}</div>}
                    </td>
                    <td>
                      <span className="badge badge-primary">{getDeptName(emp.departments_id)}</span>
                    </td>
                    <td>
                      <span className="badge badge-info">{emp.position}</span>
                    </td>
                    <td>
                      <div className="text-sm">
                        <span className="badge badge-neutral" style={{ marginRight: '4px' }}>
                          {emp.sex || 'Other'}
                        </span>
                        <span className="text-xs text-muted">{emp.day_of_birth}</span>
                      </div>
                    </td>
                    <td>
                      <div className="text-xs font-medium">{emp.citizen_identification_number}</div>
                      {emp.address && (
                        <div className="text-xs text-muted" style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
                          {emp.address}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        {emp.phone && (
                          <div className="text-xs text-secondary" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Phone size={12} className="text-muted" /> {emp.phone}
                          </div>
                        )}
                        {emp.email && (
                          <div className="text-xs text-secondary" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Mail size={12} className="text-muted" /> {emp.email}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="btn-icon btn-outline"
                          title="Edit employee"
                          onClick={() => handleOpenEditModal(emp)}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          className="btn-icon btn-outline"
                          title="Delete employee"
                          style={{ color: 'var(--danger)' }}
                          onClick={() => {
                            setEmployeeToDelete(emp);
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

      {/* Create / Edit Employee Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingEmployee ? 'Edit Employee Profile' : 'Add New Employee'}
        maxWidth="680px"
      >
        <form onSubmit={handleFormSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
            {/* Full Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="emp-name">
                Full Name <span className="required">*</span>
              </label>
              <input
                id="emp-name"
                type="text"
                className={`form-input ${formErrors.full_name ? 'is-invalid' : ''}`}
                placeholder="e.g. John Doe"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              />
              {formErrors.full_name && <div className="form-error">{formErrors.full_name}</div>}
            </div>

            {/* Date of Birth */}
            <div className="form-group">
              <label className="form-label" htmlFor="emp-dob">
                Date of Birth <span className="required">*</span>
              </label>
              <input
                id="emp-dob"
                type="date"
                className={`form-input ${formErrors.day_of_birth ? 'is-invalid' : ''}`}
                value={formData.day_of_birth}
                onChange={(e) => setFormData({ ...formData, day_of_birth: e.target.value })}
              />
              {formErrors.day_of_birth && <div className="form-error">{formErrors.day_of_birth}</div>}
            </div>

            {/* Sex */}
            <div className="form-group">
              <label className="form-label" htmlFor="emp-sex">
                Gender
              </label>
              <select
                id="emp-sex"
                className="form-select"
                value={formData.sex || 'Male'}
                onChange={(e) => setFormData({ ...formData, sex: e.target.value })}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Department */}
            <div className="form-group">
              <label className="form-label" htmlFor="emp-dept">
                Department <span className="required">*</span>
              </label>
              <select
                id="emp-dept"
                className={`form-select ${formErrors.departments_id ? 'is-invalid' : ''}`}
                value={formData.departments_id}
                onChange={(e) => setFormData({ ...formData, departments_id: e.target.value })}
              >
                <option value="">-- Select Department --</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </select>
              {formErrors.departments_id && <div className="form-error">{formErrors.departments_id}</div>}
            </div>

            {/* Position */}
            <div className="form-group">
              <label className="form-label" htmlFor="emp-pos">
                Position <span className="required">*</span>
              </label>
              <input
                id="emp-pos"
                type="text"
                className={`form-input ${formErrors.position ? 'is-invalid' : ''}`}
                placeholder="e.g. Software Engineer, Team Lead..."
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
              />
              {formErrors.position && <div className="form-error">{formErrors.position}</div>}
            </div>

            {/* Citizen ID */}
            <div className="form-group">
              <label className="form-label" htmlFor="emp-cccd">
                National ID / Citizen ID <span className="required">*</span>
              </label>
              <input
                id="emp-cccd"
                type="text"
                className={`form-input ${formErrors.citizen_identification_number ? 'is-invalid' : ''}`}
                placeholder="012345678910"
                value={formData.citizen_identification_number}
                onChange={(e) => setFormData({ ...formData, citizen_identification_number: e.target.value })}
              />
              {formErrors.citizen_identification_number && (
                <div className="form-error">{formErrors.citizen_identification_number}</div>
              )}
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="emp-email">
                Email Address
              </label>
              <input
                id="emp-email"
                type="email"
                className={`form-input ${formErrors.email ? 'is-invalid' : ''}`}
                placeholder="Enter your email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              {formErrors.email && <div className="form-error">{formErrors.email}</div>}
            </div>

            {/* Phone */}
            <div className="form-group">
              <label className="form-label" htmlFor="emp-phone">
                Phone Number
              </label>
              <input
                id="emp-phone"
                type="text"
                className="form-input"
                placeholder="0912345678"
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
          </div>

          {/* Address */}
          <div className="form-group">
            <label className="form-label" htmlFor="emp-address">
              Residential Address
            </label>
            <input
              id="emp-address"
              type="text"
              className="form-input"
              placeholder="e.g. 123 Main St, Springfield"
              value={formData.address || ''}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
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
              {isSubmitting ? <div className="spinner" /> : editingEmployee ? 'Save Changes' : 'Add Employee'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Confirm Delete Employee"
        message={`Are you sure you want to permanently delete employee "${employeeToDelete?.full_name}"?`}
        confirmText="Delete Employee"
        isLoading={isDeleting}
      />
    </div>
  );
};
