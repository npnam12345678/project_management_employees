import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, UserCog, Mail, Phone, Shield, Eye, EyeOff } from 'lucide-react';
import { accountService } from '../services/accountService';
import { Account, AccountCreate, AccountUpdate, ToastNotification } from '../types';
import { Modal } from '../components/Common/Modal';
import { ConfirmDialog } from '../components/Common/ConfirmDialog';
import { Toast } from '../components/Common/Toast';
import { useAuth } from '../context/AuthContext';

export const AccountsPage: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const { user: currentUser } = useAuth();

  // Form Modal
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState<AccountCreate>({
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    phone: '',
    role_name: 'Admin',
  });
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [accountToDelete, setAccountToDelete] = useState<Account | null>(null);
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

  const fetchAccounts = async () => {
    setIsLoading(true);
    try {
      const data = await accountService.getAccounts();
      setAccounts(data);
    } catch {
      addToast('error', 'Failed to load user accounts.', 'Error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleOpenCreateModal = () => {
    setEditingAccount(null);
    setShowPassword(false);
    setFormData({
      email: '',
      first_name: '',
      last_name: '',
      password: '',
      phone: '',
      role_name: 'Admin',
    });
    setFormErrors({});
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (acc: Account) => {
    setEditingAccount(acc);
    setShowPassword(false);
    setFormData({
      email: acc.email,
      first_name: acc.first_name,
      last_name: acc.last_name,
      password: '',
      phone: acc.phone || '',
      role_name: acc.role_name || 'Admin',
    });
    setFormErrors({});
    setIsFormModalOpen(true);
  };

  const validateForm = () => {
    const errors: { [key: string]: string } = {};
    if (!formData.first_name.trim()) errors.first_name = 'First name is required.';
    if (!formData.last_name.trim()) errors.last_name = 'Last name is required.';
    if (!formData.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email address format.';
    }
    if (!editingAccount && !formData.password.trim()) {
      errors.password = 'Password is required when creating a new account.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      if (editingAccount) {
        const updatePayload: AccountUpdate = {
          email: formData.email,
          first_name: formData.first_name,
          last_name: formData.last_name,
          phone: formData.phone || undefined,
        };
        if (formData.password.trim()) {
          updatePayload.password = formData.password.trim();
        }
        await accountService.updateAccount(editingAccount.id, updatePayload);
        addToast('success', `Account "${formData.email}" updated successfully.`);
      } else {
        await accountService.createAccount(formData);
        addToast('success', `Account "${formData.email}" created successfully.`);
      }
      setIsFormModalOpen(false);
      fetchAccounts();
    } catch (err: any) {
      addToast('error', err.response?.data?.detail || 'An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!accountToDelete) return;
    if (currentUser && currentUser.id === accountToDelete.id) {
      addToast('warning', 'You cannot delete your own active account.');
      setIsDeleteDialogOpen(false);
      return;
    }

    setIsDeleting(true);
    try {
      await accountService.deleteAccount(accountToDelete.id);
      addToast('success', `Account "${accountToDelete.email}" deleted.`);
      setIsDeleteDialogOpen(false);
      fetchAccounts();
    } catch (err: any) {
      addToast('error', err.response?.data?.detail || 'Could not delete this account.');
    } finally {
      setIsDeleting(false);
      setAccountToDelete(null);
    }
  };

  const filteredAccounts = accounts.filter((acc) => {
    const query = searchQuery.toLowerCase();
    return (
      acc.email.toLowerCase().includes(query) ||
      acc.first_name.toLowerCase().includes(query) ||
      acc.last_name.toLowerCase().includes(query) ||
      (acc.phone && acc.phone.toLowerCase().includes(query))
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
            <h2 className="text-2xl font-bold" style={{ letterSpacing: '-0.02em' }}>Accounts Management</h2>
            <p className="text-xs text-muted" style={{ marginTop: '2px' }}>Users with administrative system credentials ({filteredAccounts.length} total)</p>
          </div>

          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} />
            <span>Create Admin Account</span>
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
              placeholder="Search by email, name, phone..."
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

        {/* Table */}
        <div className="table-responsive">
          {isLoading ? (
            <div style={{ padding: '3rem', textAlign: 'center' }}>
              <div className="spinner" style={{ margin: '0 auto 0.75rem', borderColor: 'var(--primary)' }} />
              <p className="text-xs text-muted">Loading accounts...</p>
            </div>
          ) : filteredAccounts.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <UserCog size={36} style={{ margin: '0 auto 0.5rem', opacity: 0.4 }} />
              <p>No user accounts found.</p>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Phone Number</th>
                  <th>Role</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAccounts.map((acc) => (
                  <tr key={acc.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div
                          style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: 'var(--primary-light)',
                            color: 'var(--primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.85rem',
                            flexShrink: 0,
                          }}
                        >
                          {acc.first_name ? acc.first_name[0].toUpperCase() : 'U'}
                        </div>
                        <div style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
                          <div className="font-semibold text-sm">
                            {acc.first_name} {acc.last_name}
                          </div>
                          {currentUser?.id === acc.id && (
                            <span className="badge badge-success text-xs" style={{ marginTop: '2px' }}>You (Current)</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
                      <div className="text-sm font-medium" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <Mail size={14} className="text-muted" style={{ flexShrink: 0 }} />
                        <span>{acc.email}</span>
                      </div>
                    </td>
                    <td style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
                      <div className="text-sm text-secondary">
                        {acc.phone ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <Phone size={14} className="text-muted" style={{ flexShrink: 0 }} /> {acc.phone}
                          </span>
                        ) : (
                          '-'
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-primary">
                        <Shield size={12} /> {acc.role_name || 'Admin'}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                        <button
                          className="btn-icon btn-outline"
                          title="Edit account"
                          onClick={() => handleOpenEditModal(acc)}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          className="btn-icon btn-outline"
                          title="Delete account"
                          style={{ color: 'var(--danger)' }}
                          disabled={currentUser?.id === acc.id}
                          onClick={() => {
                            setAccountToDelete(acc);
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

      {/* Form Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingAccount ? 'Edit Account' : 'Create New Account'}
      >
        <form onSubmit={handleFormSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="first-name">
                First Name <span className="required">*</span>
              </label>
              <input
                id="first-name"
                type="text"
                className={`form-input ${formErrors.first_name ? 'is-invalid' : ''}`}
                placeholder="e.g. John"
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              />
              {formErrors.first_name && <div className="form-error">{formErrors.first_name}</div>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="last-name">
                Last Name <span className="required">*</span>
              </label>
              <input
                id="last-name"
                type="text"
                className={`form-input ${formErrors.last_name ? 'is-invalid' : ''}`}
                placeholder="e.g. Doe"
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              />
              {formErrors.last_name && <div className="form-error">{formErrors.last_name}</div>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="acc-email">
              Email Address <span className="required">*</span>
            </label>
            <input
              id="acc-email"
              type="email"
              className={`form-input ${formErrors.email ? 'is-invalid' : ''}`}
              placeholder="Enter your email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            {formErrors.email && <div className="form-error">{formErrors.email}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="acc-phone">
              Phone Number
            </label>
            <input
              id="acc-phone"
              type="text"
              className="form-input"
              placeholder="0912345678"
              value={formData.phone || ''}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="acc-pwd">
              Password {editingAccount ? '(Leave blank to keep current)' : <span className="required">*</span>}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="acc-pwd"
                type={showPassword ? 'text' : 'password'}
                className={`form-input ${formErrors.password ? 'is-invalid' : ''}`}
                style={{ paddingRight: '2.5rem' }}
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setShowPassword(!showPassword);
                }}
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>
            {formErrors.password && <div className="form-error">{formErrors.password}</div>}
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
              {isSubmitting ? <div className="spinner" /> : editingAccount ? 'Save Changes' : 'Create Account'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Confirm Delete Account"
        message={`Are you sure you want to delete account "${accountToDelete?.email}"?`}
        confirmText="Delete Account"
        isLoading={isDeleting}
      />
    </div>
  );
};
