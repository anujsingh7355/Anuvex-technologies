'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { slugify } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ServiceIcon } from '@/components/shared/ServiceIcon';
import { useToast } from '@/components/ui/toast';

interface ServiceRecord {
  _id: string;
  title: string;
  slug: string;
  category: 'Business' | 'Student';
  shortDescription: string;
  fullDescription: string;
  deliverables: string[];
  startingPrice?: string;
  iconName: string;
  isEnabled: boolean;
  isFeatured: boolean;
  displayOrder: number;
}

const ICON_OPTIONS = [
  'Globe',
  'ShoppingCart',
  'Palette',
  'Zap',
  'Layers',
  'ShieldCheck',
  'GraduationCap',
  'FileText',
  'Presentation',
  'FileUser',
  'Code2',
];

const EMPTY_SERVICE = {
  title: '',
  slug: '',
  category: 'Business' as 'Business' | 'Student',
  shortDescription: '',
  fullDescription: '',
  deliverablesText: '',
  startingPrice: '',
  iconName: 'Code2',
  isEnabled: true,
  isFeatured: false,
  displayOrder: 0,
};

export default function AdminServicesPage() {
  const { notify } = useToast();
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ServiceRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadServices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/services');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load services.');
      setServices(data.services || []);
    } catch (err) {
      notify({
        title: 'Error loading services',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_SERVICE, displayOrder: services.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (s: ServiceRecord) => {
    setEditingId(s._id);
    setForm({
      title: s.title,
      slug: s.slug,
      category: s.category,
      shortDescription: s.shortDescription,
      fullDescription: s.fullDescription,
      deliverablesText: s.deliverables.join('\n'),
      startingPrice: s.startingPrice || '',
      iconName: s.iconName || 'Code2',
      isEnabled: s.isEnabled,
      isFeatured: s.isFeatured,
      displayOrder: s.displayOrder,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim() || slugify(form.title),
        category: form.category,
        shortDescription: form.shortDescription.trim(),
        fullDescription: form.fullDescription.trim(),
        deliverables: form.deliverablesText
          .split('\n')
          .map((d) => d.trim())
          .filter(Boolean),
        startingPrice: form.startingPrice.trim(),
        iconName: form.iconName,
        isEnabled: form.isEnabled,
        isFeatured: form.isFeatured,
        displayOrder: Number(form.displayOrder) || 0,
      };

      const url = editingId ? `/api/admin/services/${editingId}` : '/api/admin/services';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save service.');

      setModalOpen(false);
      await loadServices();
      notify({ title: editingId ? 'Service updated' : 'Service created', variant: 'success' });
    } catch (err) {
      notify({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Check your inputs.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const quickPatch = async (s: ServiceRecord, patch: Partial<ServiceRecord>) => {
    try {
      const res = await fetch(`/api/admin/services/${s._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed.');
      setServices((prev) => prev.map((item) => (item._id === s._id ? data.service : item)));
      notify({ title: 'Service updated', variant: 'success' });
    } catch (err) {
      notify({
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Try again.',
        variant: 'error',
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/services/${deleteTarget._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed.');
      setServices((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      setDeleteTarget(null);
      notify({ title: 'Service deleted', variant: 'success' });
    } catch (err) {
      notify({
        title: 'Delete failed',
        description: err instanceof Error ? err.message : 'Try again.',
        variant: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
            Manage Services
          </h1>
          <p className="text-sm text-muted-foreground">
            Control service listings, pricing labels, enabled status, and homepage featured slots.
          </p>
        </div>
        <Button type="button" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Service
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
        </div>
      ) : (
        <div className="space-y-3">
          {services.map((s) => (
            <div
              key={s._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 lg:flex-row lg:items-center"
            >
              <div className="flex items-start gap-4 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                  <ServiceIcon name={s.iconName} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-semibold text-foreground">{s.title}</h2>
                    <Badge variant={s.category === 'Student' ? 'violet' : 'default'}>
                      {s.category}
                    </Badge>
                    {s.startingPrice && <Badge variant="outline">{s.startingPrice}</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                    {s.shortDescription}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 shrink-0">
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Switch
                    checked={s.isEnabled}
                    onCheckedChange={(val) => quickPatch(s, { isEnabled: val })}
                  />
                  Enabled
                </label>

                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Switch
                    checked={s.isFeatured}
                    onCheckedChange={(val) => quickPatch(s, { isFeatured: val })}
                  />
                  Featured
                </label>

                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={`Edit ${s.title}`}
                    onClick={() => openEdit(s)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={`Delete ${s.title}`}
                    onClick={() => setDeleteTarget(s)}
                    className="text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Service Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Service' : 'Add Service'}</DialogTitle>
            <DialogDescription>
              Update service description, deliverables, starting price, and visibility.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="svc-title">Service Title *</Label>
                <Input
                  id="svc-title"
                  required
                  value={form.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      title,
                      slug: editingId ? prev.slug : slugify(title),
                    }));
                  }}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="svc-slug">Slug *</Label>
                <Input
                  id="svc-slug"
                  required
                  value={form.slug}
                  onChange={(e) => setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(val) =>
                    setForm((prev) => ({ ...prev, category: val as 'Business' | 'Student' }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Business">Business</SelectItem>
                    <SelectItem value="Student">Student</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Icon</Label>
                <Select
                  value={form.iconName}
                  onValueChange={(val) => setForm((prev) => ({ ...prev, iconName: val }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ICON_OPTIONS.map((icon) => (
                      <SelectItem key={icon} value={icon}>
                        {icon}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="svc-order">Order</Label>
                <Input
                  id="svc-order"
                  type="number"
                  min={0}
                  value={form.displayOrder}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, displayOrder: Number(e.target.value) }))
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="svc-price">Starting Price Label (Optional)</Label>
              <Input
                id="svc-price"
                value={form.startingPrice}
                onChange={(e) => setForm((prev) => ({ ...prev, startingPrice: e.target.value }))}
                placeholder="e.g., Starting ₹12,000 or Custom Quote"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="svc-short">Short Description *</Label>
              <Input
                id="svc-short"
                required
                value={form.shortDescription}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, shortDescription: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="svc-full">Full Description *</Label>
              <Textarea
                id="svc-full"
                rows={4}
                required
                value={form.fullDescription}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, fullDescription: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="svc-deliv">Deliverables (one per line) *</Label>
              <Textarea
                id="svc-deliv"
                rows={4}
                required
                value={form.deliverablesText}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, deliverablesText: e.target.value }))
                }
              />
            </div>

            <div className="flex flex-wrap gap-6 rounded-xl border border-border bg-secondary/25 p-4">
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={form.isEnabled}
                  onCheckedChange={(v) => setForm((prev) => ({ ...prev, isEnabled: v }))}
                />
                Enabled on Public Website
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={form.isFeatured}
                  onCheckedChange={(v) => setForm((prev) => ({ ...prev, isFeatured: v }))}
                />
                Featured on Homepage
              </label>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Service'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Service?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{deleteTarget?.title}</strong>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete Service'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
