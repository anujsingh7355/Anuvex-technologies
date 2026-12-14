'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { WebsiteSettingsDTO } from '@/lib/defaults';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';

interface FaqRecord {
  _id: string;
  question: string;
  answer: string;
  category: 'General' | 'Business Services' | 'Student Services' | 'Pricing & Process';
  isPublished: boolean;
  displayOrder: number;
}

export default function AdminContentPage() {
  const { notify } = useToast();
  const [settings, setSettings] = useState<WebsiteSettingsDTO | null>(null);
  const [faqs, setFaqs] = useState<FaqRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqForm, setFaqForm] = useState({
    question: '',
    answer: '',
    category: 'General' as FaqRecord['category'],
    isPublished: true,
    displayOrder: 0,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [settingsRes, faqsRes] = await Promise.all([
        fetch('/api/admin/settings'),
        fetch('/api/admin/faqs'),
      ]);
      const settingsJson = await settingsRes.json();
      const faqsJson = await faqsRes.json();
      if (!settingsRes.ok) throw new Error(settingsJson.error || 'Failed to load settings.');
      if (!faqsRes.ok) throw new Error(faqsJson.error || 'Failed to load FAQs.');

      setSettings(settingsJson.settings);
      setFaqs(faqsJson.faqs || []);
    } catch (err) {
      notify({
        title: 'Error loading content',
        description: err instanceof Error ? err.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveSection = async (partial: Partial<WebsiteSettingsDTO>, label: string) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(partial),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save changes.');
      setSettings(data.settings);
      notify({ title: `${label} saved`, variant: 'success' });
    } catch (err) {
      notify({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Try again.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const openCreateFaq = () => {
    setEditingFaqId(null);
    setFaqForm({
      question: '',
      answer: '',
      category: 'General',
      isPublished: true,
      displayOrder: faqs.length + 1,
    });
    setFaqModalOpen(true);
  };

  const openEditFaq = (faq: FaqRecord) => {
    setEditingFaqId(faq._id);
    setFaqForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      isPublished: faq.isPublished,
      displayOrder: faq.displayOrder,
    });
    setFaqModalOpen(true);
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingFaqId ? `/api/admin/faqs/${editingFaqId}` : '/api/admin/faqs';
      const method = editingFaqId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(faqForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save FAQ.');
      setFaqModalOpen(false);
      await loadData();
      notify({ title: editingFaqId ? 'FAQ updated' : 'FAQ added', variant: 'success' });
    } catch (err) {
      notify({
        title: 'Failed to save FAQ',
        description: err instanceof Error ? err.message : 'Check inputs.',
        variant: 'error',
      });
    }
  };

  const handleDeleteFaq = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/faqs/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete FAQ.');
      setFaqs((prev) => prev.filter((f) => f._id !== id));
      notify({ title: 'FAQ deleted', variant: 'success' });
    } catch (err) {
      notify({
        title: 'Delete failed',
        description: err instanceof Error ? err.message : 'Try again.',
        variant: 'error',
      });
    }
  };

  if (loading || !settings) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
          Manage Website Content
        </h1>
        <p className="text-sm text-muted-foreground">
          Edit homepage copy, About Us details, FAQs, footer content, social links, and SEO tags.
        </p>
      </div>

      <Tabs defaultValue="homepage">
        <TabsList>
          <TabsTrigger value="homepage">Homepage</TabsTrigger>
          <TabsTrigger value="about">About Us</TabsTrigger>
          <TabsTrigger value="faqs">FAQs ({faqs.length})</TabsTrigger>
          <TabsTrigger value="footer">Footer &amp; Social</TabsTrigger>
          <TabsTrigger value="seo">SEO Metadata</TabsTrigger>
        </TabsList>

        {/* HOMEPAGE TAB */}
        <TabsContent value="homepage">
          <div className="rounded-2xl border border-border bg-card p-6 space-y-6">
            <div className="space-y-4">
              <h2 className="font-display text-lg font-semibold">Hero Section</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Hero Badge</Label>
                  <Input
                    value={settings.hero.badge}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        hero: { ...settings.hero, badge: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Primary &amp; Secondary CTA Labels</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      value={settings.hero.primaryCtaText}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          hero: { ...settings.hero, primaryCtaText: e.target.value },
                        })
                      }
                    />
                    <Input
                      value={settings.hero.secondaryCtaText}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          hero: { ...settings.hero, secondaryCtaText: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Hero Heading</Label>
                <Input
                  value={settings.hero.heading}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, heading: e.target.value },
                    })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label>Hero Subheading</Label>
                <Textarea
                  rows={3}
                  value={settings.hero.subheading}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      hero: { ...settings.hero, subheading: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="border-t border-border pt-6 space-y-4">
              <h2 className="font-display text-lg font-semibold">Homepage Section Headings</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Services Section Heading</Label>
                  <Input
                    value={settings.homepageSections.servicesHeading}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        homepageSections: {
                          ...settings.homepageSections,
                          servicesHeading: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Portfolio Section Heading</Label>
                  <Input
                    value={settings.homepageSections.portfolioHeading}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        homepageSections: {
                          ...settings.homepageSections,
                          portfolioHeading: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Process Section Heading</Label>
                  <Input
                    value={settings.homepageSections.processHeading}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        homepageSections: {
                          ...settings.homepageSections,
                          processHeading: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Why Choose Us Heading</Label>
                  <Input
                    value={settings.homepageSections.whyChooseHeading}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        homepageSections: {
                          ...settings.homepageSections,
                          whyChooseHeading: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Student Services Heading</Label>
                  <Input
                    value={settings.homepageSections.studentHeading}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        homepageSections: {
                          ...settings.homepageSections,
                          studentHeading: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Final CTA Heading</Label>
                  <Input
                    value={settings.homepageSections.ctaHeading}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        homepageSections: {
                          ...settings.homepageSections,
                          ctaHeading: e.target.value,
                        },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <Button
              type="button"
              disabled={saving}
              onClick={() =>
                saveSection(
                  { hero: settings.hero, homepageSections: settings.homepageSections },
                  'Homepage content'
                )
              }
            >
              <Save className="h-4 w-4" />
              Save Homepage Content
            </Button>
          </div>
        </TabsContent>

        {/* ABOUT TAB */}
        <TabsContent value="about">
          <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
            <div className="space-y-1.5">
              <Label>Company Introduction</Label>
              <Textarea
                rows={3}
                value={settings.about.intro}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    about: { ...settings.about, intro: e.target.value },
                  })
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Mission Statement</Label>
                <Textarea
                  rows={3}
                  value={settings.about.mission}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      about: { ...settings.about, mission: e.target.value },
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Vision Statement</Label>
                <Textarea
                  rows={3}
                  value={settings.about.vision}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      about: { ...settings.about, vision: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Founder Name</Label>
                <Input
                  value={settings.founderName}
                  onChange={(e) => setSettings({ ...settings, founderName: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Founder Role Title</Label>
                <Input
                  value={settings.about.founderTitle}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      about: { ...settings.about, founderTitle: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Founder Bio</Label>
              <Textarea
                rows={3}
                value={settings.about.founderBio}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    about: { ...settings.about, founderBio: e.target.value },
                  })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label>Development Approach Title</Label>
              <Input
                value={settings.about.approachTitle}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    about: { ...settings.about, approachTitle: e.target.value },
                  })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label>Development Approach Description</Label>
              <Textarea
                rows={3}
                value={settings.about.approachDescription}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    about: { ...settings.about, approachDescription: e.target.value },
                  })
                }
              />
            </div>

            <Button
              type="button"
              disabled={saving}
              onClick={() =>
                saveSection(
                  { founderName: settings.founderName, about: settings.about },
                  'About Us content'
                )
              }
            >
              <Save className="h-4 w-4" />
              Save About Content
            </Button>
          </div>
        </TabsContent>

        {/* FAQS TAB */}
        <TabsContent value="faqs">
          <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Manage FAQs</h2>
              <Button type="button" size="sm" onClick={openCreateFaq}>
                <Plus className="h-4 w-4" />
                Add FAQ
              </Button>
            </div>

            <div className="space-y-3">
              {faqs.map((faq) => (
                <div
                  key={faq._id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-secondary/20 p-4 sm:flex-row sm:items-start"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{faq.category}</Badge>
                      {!faq.isPublished && <Badge variant="warning">Hidden</Badge>}
                    </div>
                    <p className="font-semibold text-sm text-foreground">{faq.question}</p>
                    <p className="text-xs text-muted-foreground">{faq.answer}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label="Edit FAQ"
                      onClick={() => openEditFaq(faq)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label="Delete FAQ"
                      onClick={() => handleDeleteFaq(faq._id)}
                      className="text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* FOOTER & SOCIAL TAB */}
        <TabsContent value="footer">
          <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
            <div className="space-y-1.5">
              <Label>Footer Brand Description</Label>
              <Textarea
                rows={2}
                value={settings.footer.description}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    footer: { ...settings.footer, description: e.target.value },
                  })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label>Copyright Line</Label>
              <Input
                value={settings.footer.copyrightText}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    footer: { ...settings.footer, copyrightText: e.target.value },
                  })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label>Student &amp; Outcome Disclaimer</Label>
              <Textarea
                rows={2}
                value={settings.footer.disclaimerText}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    footer: { ...settings.footer, disclaimerText: e.target.value },
                  })
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>GitHub URL</Label>
                <Input
                  value={settings.socialLinks.github}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      socialLinks: { ...settings.socialLinks, github: e.target.value },
                    })
                  }
                  placeholder="https://github.com/..."
                />
              </div>
              <div className="space-y-1.5">
                <Label>LinkedIn URL</Label>
                <Input
                  value={settings.socialLinks.linkedin}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      socialLinks: { ...settings.socialLinks, linkedin: e.target.value },
                    })
                  }
                  placeholder="https://linkedin.com/in/..."
                />
              </div>
              <div className="space-y-1.5">
                <Label>Instagram URL</Label>
                <Input
                  value={settings.socialLinks.instagram}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      socialLinks: { ...settings.socialLinks, instagram: e.target.value },
                    })
                  }
                  placeholder="https://instagram.com/..."
                />
              </div>
              <div className="space-y-1.5">
                <Label>Twitter / X URL</Label>
                <Input
                  value={settings.socialLinks.twitter}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      socialLinks: { ...settings.socialLinks, twitter: e.target.value },
                    })
                  }
                  placeholder="https://x.com/..."
                />
              </div>
            </div>

            <Button
              type="button"
              disabled={saving}
              onClick={() =>
                saveSection(
                  { footer: settings.footer, socialLinks: settings.socialLinks },
                  'Footer & social links'
                )
              }
            >
              <Save className="h-4 w-4" />
              Save Footer &amp; Socials
            </Button>
          </div>
        </TabsContent>

        {/* SEO TAB */}
        <TabsContent value="seo">
          <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Home Page Title</Label>
                <Input
                  value={settings.seo.homeTitle}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      seo: { ...settings.seo, homeTitle: e.target.value },
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>About Page Title</Label>
                <Input
                  value={settings.seo.aboutTitle}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      seo: { ...settings.seo, aboutTitle: e.target.value },
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Services Page Title</Label>
                <Input
                  value={settings.seo.servicesTitle}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      seo: { ...settings.seo, servicesTitle: e.target.value },
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Portfolio Page Title</Label>
                <Input
                  value={settings.seo.portfolioTitle}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      seo: { ...settings.seo, portfolioTitle: e.target.value },
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Student Services Title</Label>
                <Input
                  value={settings.seo.studentTitle}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      seo: { ...settings.seo, studentTitle: e.target.value },
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Contact Page Title</Label>
                <Input
                  value={settings.seo.contactTitle}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      seo: { ...settings.seo, contactTitle: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Home Meta Description</Label>
              <Textarea
                rows={2}
                value={settings.seo.homeDescription}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    seo: { ...settings.seo, homeDescription: e.target.value },
                  })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label>Services Meta Description</Label>
              <Textarea
                rows={2}
                value={settings.seo.servicesDescription}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    seo: { ...settings.seo, servicesDescription: e.target.value },
                  })
                }
              />
            </div>

            <Button
              type="button"
              disabled={saving}
              onClick={() => saveSection({ seo: settings.seo }, 'SEO settings')}
            >
              <Save className="h-4 w-4" />
              Save SEO Settings
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {/* FAQ Add/Edit Modal */}
      <Dialog open={faqModalOpen} onOpenChange={setFaqModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingFaqId ? 'Edit FAQ' : 'Add FAQ'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveFaq} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select
                value={faqForm.category}
                onValueChange={(val) =>
                  setFaqForm((prev) => ({ ...prev, category: val as FaqRecord['category'] }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="General">General</SelectItem>
                  <SelectItem value="Business Services">Business Services</SelectItem>
                  <SelectItem value="Student Services">Student Services</SelectItem>
                  <SelectItem value="Pricing & Process">Pricing &amp; Process</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Question *</Label>
              <Input
                required
                value={faqForm.question}
                onChange={(e) => setFaqForm((prev) => ({ ...prev, question: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Answer *</Label>
              <Textarea
                rows={4}
                required
                value={faqForm.answer}
                onChange={(e) => setFaqForm((prev) => ({ ...prev, answer: e.target.value }))}
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <Switch
                checked={faqForm.isPublished}
                onCheckedChange={(v) => setFaqForm((prev) => ({ ...prev, isPublished: v }))}
              />
              Published
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFaqModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save FAQ</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
