'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  ExternalLink,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { PORTFOLIO_CATEGORIES, PortfolioCategory } from '@/models/PortfolioProject';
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
import { useToast } from '@/components/ui/toast';

interface ProjectRecord {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  category: PortfolioCategory;
  techStack: string[];
  imageUrl: string;
  liveUrl?: string;
  githubUrl?: string;
  deliverables: string[];
  isPublished: boolean;
  isFeatured: boolean;
  isDemo: boolean;
  displayOrder: number;
}

const PRESET_IMAGES = [
  { label: 'Corporate Showcase', url: '/images/portfolio/demo-corporate.svg' },
  { label: 'E-Commerce Showcase', url: '/images/portfolio/demo-ecommerce.svg' },
  { label: 'Web App Dashboard', url: '/images/portfolio/demo-webapp.svg' },
  { label: 'Student Project', url: '/images/portfolio/demo-student.svg' },
];

const EMPTY_FORM = {
  title: '',
  slug: '',
  shortDescription: '',
  fullDescription: '',
  category: 'Business Website' as PortfolioCategory,
  techStackText: 'Next.js, TypeScript, Tailwind CSS',
  imageUrl: '/images/portfolio/demo-corporate.svg',
  liveUrl: '',
  githubUrl: '',
  deliverablesText: '',
  isPublished: true,
  isFeatured: false,
  isDemo: false,
  displayOrder: 0,
};

export default function AdminPortfolioPage() {
  const { notify } = useToast();
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/portfolio');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load portfolio.');
      setProjects(data.projects || []);
    } catch (err) {
      notify({
        title: 'Error loading portfolio',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, displayOrder: projects.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (p: ProjectRecord) => {
    setEditingId(p._id);
    setForm({
      title: p.title,
      slug: p.slug,
      shortDescription: p.shortDescription,
      fullDescription: p.fullDescription,
      category: p.category,
      techStackText: p.techStack.join(', '),
      imageUrl: p.imageUrl,
      liveUrl: p.liveUrl || '',
      githubUrl: p.githubUrl || '',
      deliverablesText: (p.deliverables || []).join('\n'),
      isPublished: p.isPublished,
      isFeatured: p.isFeatured,
      isDemo: p.isDemo,
      displayOrder: p.displayOrder,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const res = await fetch('/api/admin/media', { method: 'POST', body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      setForm((prev) => ({ ...prev, imageUrl: data.asset.url }));
      notify({ title: 'Image uploaded', description: data.asset.filename, variant: 'success' });
    } catch (err) {
      notify({
        title: 'Upload failed',
        description: err instanceof Error ? err.message : 'Could not upload image.',
        variant: 'error',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim() || slugify(form.title),
        shortDescription: form.shortDescription.trim(),
        fullDescription: form.fullDescription.trim(),
        category: form.category,
        techStack: form.techStackText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        imageUrl: form.imageUrl.trim(),
        liveUrl: form.liveUrl.trim(),
        githubUrl: form.githubUrl.trim(),
        deliverables: form.deliverablesText
          .split('\n')
          .map((d) => d.trim())
          .filter(Boolean),
        isPublished: form.isPublished,
        isFeatured: form.isFeatured,
        isDemo: form.isDemo,
        displayOrder: Number(form.displayOrder) || 0,
      };

      const url = editingId ? `/api/admin/portfolio/${editingId}` : '/api/admin/portfolio';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save project.');

      setModalOpen(false);
      await loadProjects();
      notify({
        title: editingId ? 'Project updated' : 'Project created',
        variant: 'success',
      });
    } catch (err) {
      notify({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Check form inputs.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (p: ProjectRecord) => {
    try {
      const res = await fetch(`/api/admin/portfolio/${p._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !p.isPublished }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed.');

      setProjects((prev) => prev.map((item) => (item._id === p._id ? data.project : item)));
      notify({
        title: data.project.isPublished ? 'Project published' : 'Project unpublished',
        variant: 'success',
      });
    } catch (err) {
      notify({
        title: 'Failed to update status',
        description: err instanceof Error ? err.message : 'Try again.',
        variant: 'error',
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/portfolio/${deleteTarget._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed.');
      setProjects((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      setDeleteTarget(null);
      notify({ title: 'Project deleted', variant: 'success' });
    } catch (err) {
      notify({
        title: 'Delete failed',
        description: err instanceof Error ? err.message : 'Could not delete project.',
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
            Manage Portfolio
          </h1>
          <p className="text-sm text-muted-foreground">
            Add, edit, publish/unpublish, or remove portfolio projects.
          </p>
        </div>
        <Button type="button" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Project
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <div
              key={p._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
            >
              <div className="relative aspect-[16/9] bg-slate-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.imageUrl} alt={p.title} className="h-full w-full object-cover" />
                <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                  <Badge>{p.category}</Badge>
                  {p.isDemo && <Badge variant="violet">Demo</Badge>}
                  {p.isFeatured && <Badge variant="success">Featured</Badge>}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5 space-y-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-foreground">{p.title}</h2>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                    {p.shortDescription}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1">
                  {p.techStack.map((t) => (
                    <span
                      key={t}
                      className="rounded border border-border bg-secondary/50 px-2 py-0.5 text-[11px] text-muted-foreground"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-3">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={p.isPublished}
                      onCheckedChange={() => togglePublish(p)}
                      aria-label={`Publish ${p.title}`}
                    />
                    <span className="text-xs text-muted-foreground">
                      {p.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {p.liveUrl && (
                      <Button asChild size="icon" variant="ghost">
                        <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" aria-label="Live URL">
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label={`Edit ${p.title}`}
                      onClick={() => openEdit(p)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label={`Delete ${p.title}`}
                      onClick={() => setDeleteTarget(p)}
                      className="text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Portfolio Project' : 'Add Portfolio Project'}</DialogTitle>
            <DialogDescription>
              Configure project details, image asset, tech stack, and visibility.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="proj-title">Project Title *</Label>
                <Input
                  id="proj-title"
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
                <Label htmlFor="proj-slug">URL Slug *</Label>
                <Input
                  id="proj-slug"
                  required
                  value={form.slug}
                  onChange={(e) => setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Category *</Label>
                <Select
                  value={form.category}
                  onValueChange={(val) =>
                    setForm((prev) => ({ ...prev, category: val as PortfolioCategory }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PORTFOLIO_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="proj-order">Display Order</Label>
                <Input
                  id="proj-order"
                  type="number"
                  min={0}
                  value={form.displayOrder}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, displayOrder: Number(e.target.value) }))
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="proj-image">Project Image *</Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  id="proj-image"
                  required
                  value={form.imageUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
                  placeholder="/images/portfolio/... or https://..."
                />
                <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-secondary px-4 py-2 text-xs font-medium hover:bg-secondary/80 shrink-0">
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  Upload Image
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </label>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {PRESET_IMAGES.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, imageUrl: preset.url }))}
                    className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary/40 px-2.5 py-1 text-[11px] text-muted-foreground hover:text-foreground"
                  >
                    <ImagePlus className="h-3 w-3" />
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-short">Short Description *</Label>
              <Input
                id="proj-short"
                required
                value={form.shortDescription}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, shortDescription: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-full">Full Description *</Label>
              <Textarea
                id="proj-full"
                rows={4}
                required
                value={form.fullDescription}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, fullDescription: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-tech">Technology Stack (comma-separated) *</Label>
              <Input
                id="proj-tech"
                required
                value={form.techStackText}
                onChange={(e) => setForm((prev) => ({ ...prev, techStackText: e.target.value }))}
                placeholder="Next.js, TypeScript, Tailwind CSS, MongoDB"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-deliv">Deliverables (one per line)</Label>
              <Textarea
                id="proj-deliv"
                rows={3}
                value={form.deliverablesText}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, deliverablesText: e.target.value }))
                }
                placeholder="Responsive UI&#10;REST API Integration"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="proj-live">Live Website URL (Optional)</Label>
                <Input
                  id="proj-live"
                  type="url"
                  value={form.liveUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, liveUrl: e.target.value }))}
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="proj-github">GitHub URL (Optional)</Label>
                <Input
                  id="proj-github"
                  type="url"
                  value={form.githubUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, githubUrl: e.target.value }))}
                  placeholder="https://github.com/..."
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 rounded-xl border border-border bg-secondary/25 p-4">
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={form.isPublished}
                  onCheckedChange={(v) => setForm((prev) => ({ ...prev, isPublished: v }))}
                />
                Published
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={form.isFeatured}
                  onCheckedChange={(v) => setForm((prev) => ({ ...prev, isFeatured: v }))}
                />
                Featured on Home
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={form.isDemo}
                  onCheckedChange={(v) => setForm((prev) => ({ ...prev, isDemo: v }))}
                />
                Label as Demo Project
              </label>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Project'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Project?</DialogTitle>
            <DialogDescription>
              Delete <strong>{deleteTarget?.title}</strong> permanently from your portfolio?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete Project'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
