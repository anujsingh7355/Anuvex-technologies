'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Download,
  Eye,
  Loader2,
  MessageCircle,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import { INQUIRY_STATUSES, InquiryStatus } from '@/models/Inquiry';
import { buildWhatsAppUrl, formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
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

interface InquiryRecord {
  _id: string;
  inquiryId: string;
  name: string;
  email: string;
  phone?: string;
  service: string;
  budgetRange: string;
  description: string;
  deadline?: string;
  source: string;
  status: InquiryStatus;
  internalNotes: Array<{ _id?: string; text: string; author: string; createdAt: string }>;
  createdAt: string;
}

const STATUS_BADGE_VARIANT: Record<
  InquiryStatus,
  'default' | 'secondary' | 'violet' | 'warning' | 'success' | 'outline'
> = {
  New: 'default',
  Contacted: 'secondary',
  'In Discussion': 'violet',
  Quoted: 'warning',
  Converted: 'success',
  Closed: 'outline',
};

export default function AdminInquiriesPage() {
  const { notify } = useToast();
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [services, setServices] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [activeInquiry, setActiveInquiry] = useState<InquiryRecord | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<InquiryRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (serviceFilter !== 'All') params.set('service', serviceFilter);

      const res = await fetch(`/api/admin/inquiries?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load inquiries.');

      setInquiries(data.inquiries || []);
      setTotal(data.total || 0);
      setServices(data.services || []);
    } catch (err) {
      notify({
        title: 'Error loading inquiries',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, serviceFilter, notify]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchInquiries();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchInquiries]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === inquiries.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(inquiries.map((i) => i._id));
    }
  };

  const handleStatusChange = async (inquiryId: string, status: InquiryStatus) => {
    try {
      const res = await fetch(`/api/admin/inquiries/${inquiryId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status.');

      setInquiries((prev) =>
        prev.map((item) => (item._id === inquiryId ? data.inquiry : item))
      );
      if (activeInquiry?._id === inquiryId) {
        setActiveInquiry(data.inquiry);
      }
      notify({ title: 'Status updated', description: `Marked as ${status}.`, variant: 'success' });
    } catch (err) {
      notify({
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Could not update status.',
        variant: 'error',
      });
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeInquiry || !noteInput.trim()) return;
    setSavingNote(true);
    try {
      const res = await fetch(`/api/admin/inquiries/${activeInquiry._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ noteText: noteInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add note.');

      setActiveInquiry(data.inquiry);
      setInquiries((prev) =>
        prev.map((item) => (item._id === activeInquiry._id ? data.inquiry : item))
      );
      setNoteInput('');
      notify({ title: 'Note saved', variant: 'success' });
    } catch (err) {
      notify({
        title: 'Failed to save note',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setSavingNote(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/inquiries/${deleteTarget._id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed.');

      setInquiries((prev) => prev.filter((i) => i._id !== deleteTarget._id));
      setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget._id));
      if (activeInquiry?._id === deleteTarget._id) setActiveInquiry(null);
      setDeleteTarget(null);
      notify({ title: 'Inquiry deleted', variant: 'success' });
    } catch (err) {
      notify({
        title: 'Delete failed',
        description: err instanceof Error ? err.message : 'Could not delete inquiry.',
        variant: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    const params = new URLSearchParams();
    if (selectedIds.length > 0) {
      params.set('ids', selectedIds.join(','));
    } else {
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (serviceFilter !== 'All') params.set('service', serviceFilter);
    }
    window.location.href = `/api/admin/inquiries/export?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
            Manage Inquiries
          </h1>
          <p className="text-sm text-muted-foreground">
            {total} total matching inquiry record(s).
          </p>
        </div>

        <Button type="button" variant="outline" onClick={handleExportCsv}>
          <Download className="h-4 w-4" aria-hidden="true" />
          {selectedIds.length > 0
            ? `Export Selected (${selectedIds.length}) CSV`
            : 'Export Filtered CSV'}
        </Button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or inquiry ID..."
            className="pl-9"
          />
        </div>

        <div className="md:col-span-3">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger aria-label="Filter by status">
              <SelectValue placeholder="Filter status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Statuses</SelectItem>
              {INQUIRY_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="md:col-span-4">
          <Select value={serviceFilter} onValueChange={setServiceFilter}>
            <SelectTrigger aria-label="Filter by service">
              <SelectValue placeholder="Filter service" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Services</SelectItem>
              {services.map((svc) => (
                <SelectItem key={svc} value={svc}>
                  {svc}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
          </div>
        ) : inquiries.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            No inquiries match your current search or filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-secondary/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="p-4 w-10">
                    <input
                      type="checkbox"
                      aria-label="Select all inquiries"
                      checked={inquiries.length > 0 && selectedIds.length === inquiries.length}
                      onChange={toggleSelectAll}
                      className="h-4 w-4 rounded border-border"
                    />
                  </th>
                  <th className="p-4">Inquiry ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Service &amp; Budget</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Submitted</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {inquiries.map((inq) => {
                  const waUrl = inq.phone
                    ? buildWhatsAppUrl(
                        inq.phone,
                        `Hello ${inq.name}, regarding your Anuvex Technologies inquiry (${inq.inquiryId}) for ${inq.service}...`
                      )
                    : null;

                  return (
                    <tr key={inq._id} className="hover:bg-secondary/20 transition-colors">
                      <td className="p-4">
                        <input
                          type="checkbox"
                          aria-label={`Select inquiry ${inq.inquiryId}`}
                          checked={selectedIds.includes(inq._id)}
                          onChange={() => toggleSelect(inq._id)}
                          className="h-4 w-4 rounded border-border"
                        />
                      </td>
                      <td className="p-4 font-mono text-xs font-semibold text-blue-400 whitespace-nowrap">
                        {inq.inquiryId}
                      </td>
                      <td className="p-4">
                        <p className="font-medium text-foreground">{inq.name}</p>
                        <p className="text-xs text-muted-foreground">{inq.email}</p>
                        {inq.phone && <p className="text-xs text-muted-foreground">{inq.phone}</p>}
                      </td>
                      <td className="p-4">
                        <p className="font-medium text-foreground">{inq.service}</p>
                        <p className="text-xs text-muted-foreground">{inq.budgetRange}</p>
                      </td>
                      <td className="p-4">
                        <Select
                          value={inq.status}
                          onValueChange={(val) =>
                            handleStatusChange(inq._id, val as InquiryStatus)
                          }
                        >
                          <SelectTrigger className="h-8 w-[145px] text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {INQUIRY_STATUSES.map((s) => (
                              <SelectItem key={s} value={s}>
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="p-4 text-xs text-muted-foreground whitespace-nowrap">
                        {formatDate(inq.createdAt)}
                      </td>
                      <td className="p-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            aria-label="View inquiry details"
                            onClick={() => setActiveInquiry(inq)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {waUrl && (
                            <Button asChild size="icon" variant="ghost">
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`WhatsApp ${inq.name}`}
                                title="Open WhatsApp chat"
                                className="text-emerald-400 hover:text-emerald-300"
                              >
                                <MessageCircle className="h-4 w-4" />
                              </a>
                            </Button>
                          )}
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            aria-label="Delete inquiry"
                            onClick={() => setDeleteTarget(inq)}
                            className="text-red-400 hover:bg-red-500/10 hover:text-red-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inquiry Detail Dialog */}
      <Dialog open={Boolean(activeInquiry)} onOpenChange={(open) => !open && setActiveInquiry(null)}>
        <DialogContent className="max-w-2xl">
          {activeInquiry && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-blue-400">
                    {activeInquiry.inquiryId}
                  </span>
                  <Badge variant={STATUS_BADGE_VARIANT[activeInquiry.status]}>
                    {activeInquiry.status}
                  </Badge>
                </div>
                <DialogTitle className="pt-1">{activeInquiry.name}</DialogTitle>
                <DialogDescription>
                  Submitted on {formatDate(activeInquiry.createdAt)} via {activeInquiry.source}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-sm">
                <div className="grid gap-3 rounded-xl border border-border bg-secondary/25 p-4 sm:grid-cols-2">
                  <div>
                    <span className="text-xs text-muted-foreground">Email</span>
                    <p className="font-medium break-all">{activeInquiry.email}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Phone</span>
                    <p className="font-medium">{activeInquiry.phone || 'Not provided'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Requested Service</span>
                    <p className="font-medium">{activeInquiry.service}</p>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Budget Range</span>
                    <p className="font-medium">{activeInquiry.budgetRange}</p>
                  </div>
                  {activeInquiry.deadline && (
                    <div className="sm:col-span-2">
                      <span className="text-xs text-muted-foreground">Target Deadline</span>
                      <p className="font-medium">{activeInquiry.deadline}</p>
                    </div>
                  )}
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Project Description</Label>
                  <p className="mt-1.5 whitespace-pre-line rounded-xl border border-border bg-secondary/20 p-4 leading-relaxed">
                    {activeInquiry.description}
                  </p>
                </div>

                <div className="space-y-3 border-t border-border pt-4">
                  <Label>Internal Notes ({activeInquiry.internalNotes?.length || 0})</Label>
                  {activeInquiry.internalNotes && activeInquiry.internalNotes.length > 0 && (
                    <div className="max-h-40 space-y-2 overflow-y-auto pr-1">
                      {activeInquiry.internalNotes.map((note, idx) => (
                        <div
                          key={note._id || idx}
                          className="rounded-lg border border-border/70 bg-secondary/30 p-3 text-xs"
                        >
                          <p className="text-foreground">{note.text}</p>
                          <p className="mt-1 text-[11px] text-muted-foreground">
                            {note.author} &middot; {formatDate(note.createdAt)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleAddNote} className="space-y-2">
                    <Textarea
                      rows={2}
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Add an internal note (e.g., quote sent, follow-up scheduled)..."
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {activeInquiry.phone &&
                        buildWhatsAppUrl(
                          activeInquiry.phone,
                          `Hello ${activeInquiry.name}, regarding your Anuvex Technologies inquiry (${activeInquiry.inquiryId})...`
                        ) && (
                          <Button asChild size="sm" variant="outline">
                            <a
                              href={
                                buildWhatsAppUrl(
                                  activeInquiry.phone,
                                  `Hello ${activeInquiry.name}, regarding your Anuvex Technologies inquiry (${activeInquiry.inquiryId})...`
                                )!
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <MessageCircle className="h-4 w-4 text-emerald-400" />
                              Message on WhatsApp
                            </a>
                          </Button>
                        )}

                      <Button type="submit" size="sm" disabled={savingNote || !noteInput.trim()}>
                        {savingNote ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        Save Note
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Inquiry?</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete inquiry{' '}
              <strong>{deleteTarget?.inquiryId}</strong> from {deleteTarget?.name}? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete Permanently'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
