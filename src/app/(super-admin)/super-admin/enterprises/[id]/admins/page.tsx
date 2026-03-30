'use client';

import React, { useState } from 'react';
import { use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Trash2, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { useEnterprise } from '@/hooks/useEnterprises';
import { useDispatch } from '@/hooks/useSelector';
import { actions } from '@/lib/store/actions';
import { generateId, hashPassword } from '@/lib/utils';
import { validateAdminUsername, validateAdminPassword } from '@/lib/validators';
import { toast } from 'sonner';

export default function EnterpriseAdminsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const enterprise = useEnterprise(id);
  const dispatch = useDispatch();

  const [deleteAdminId, setDeleteAdminId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  if (!enterprise) return <p className="text-slate-500">Enterprise not found</p>;

  const handleAddAdmin = () => {
    const uErr = validateAdminUsername(newUsername);
    const pErr = validateAdminPassword(newPassword);
    setUsernameError(uErr);
    setPasswordError(pErr);
    if (uErr || pErr) return;

    // Check duplicate
    const duplicate = enterprise.enterpriseAdmins.some((a) => a.username === newUsername.trim());
    if (duplicate) {
      setUsernameError('Username already exists in this enterprise');
      return;
    }

    dispatch(
      actions.addEnterpriseAdmin(enterprise.id, {
        id: generateId(),
        username: newUsername.trim(),
        passwordHash: hashPassword(newPassword),
      })
    );
    toast.success('Admin added');
    setNewUsername('');
    setNewPassword('');
    setShowAddForm(false);
  };

  const handleRemoveAdmin = () => {
    if (!deleteAdminId) return;
    dispatch(actions.removeEnterpriseAdmin(enterprise.id, deleteAdminId));
    toast.success('Admin removed');
    setDeleteAdminId(null);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <PageHeader
        title="Manage Admins"
        description={`Admin accounts for ${enterprise.name}`}
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href={`/super-admin/enterprises/${enterprise.id}`} className="gap-2 flex items-center">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-6 pb-6 space-y-4">
          {enterprise.enterpriseAdmins.length === 0 && !showAddForm ? (
            <EmptyState
              icon={<UserPlus className="h-6 w-6" />}
              title="No admins yet"
              description="Add an admin account to allow enterprise management"
              action={{ label: 'Add Admin', onClick: () => setShowAddForm(true) }}
              className="py-6"
            />
          ) : (
            <div className="space-y-2">
              {enterprise.enterpriseAdmins.map((admin) => (
                <div key={admin.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm font-semibold text-slate-600">
                      {admin.username[0]?.toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-slate-700">{admin.username}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteAdminId(admin.id)}
                    className="h-8 w-8 p-0 text-slate-400 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {showAddForm && (
            <div className="border rounded-lg p-4 space-y-3 mt-4 bg-slate-50">
              <p className="text-sm font-medium text-slate-700">New Admin</p>
              <div className="space-y-1">
                <Label className="text-xs">Username</Label>
                <Input
                  placeholder="admin@company.com"
                  value={newUsername}
                  onChange={(e) => { setNewUsername(e.target.value); setUsernameError(null); }}
                  className={`h-8 text-sm ${usernameError ? 'border-red-400' : ''}`}
                />
                {usernameError && <p className="text-xs text-red-500">{usernameError}</p>}
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Password</Label>
                <Input
                  type="password"
                  placeholder="Min 6 characters"
                  value={newPassword}
                  onChange={(e) => { setNewPassword(e.target.value); setPasswordError(null); }}
                  className={`h-8 text-sm ${passwordError ? 'border-red-400' : ''}`}
                />
                {passwordError && <p className="text-xs text-red-500">{passwordError}</p>}
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleAddAdmin} className="bg-indigo-600 hover:bg-indigo-700">
                  Add Admin
                </Button>
                <Button size="sm" variant="outline" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {!showAddForm && enterprise.enterpriseAdmins.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAddForm(true)}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Admin
            </Button>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(deleteAdminId)}
        onOpenChange={(open) => !open && setDeleteAdminId(null)}
        title="Remove Admin"
        description="This admin will no longer be able to access this enterprise."
        confirmLabel="Remove"
        onConfirm={handleRemoveAdmin}
        variant="destructive"
      />
    </div>
  );
}
