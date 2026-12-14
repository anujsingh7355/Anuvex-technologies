'use client';

import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2, Send, AlertCircle } from 'lucide-react';
import {
  BUDGET_RANGES,
  STUDENT_BUDGET_RANGES,
  inquiryFormSchema,
  type InquiryFormValues,
} from '@/lib/validations';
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

interface InquiryFormProps {
  services: string[];
  defaultService?: string;
  lockService?: boolean;
  source?: 'contact' | 'service' | 'student-service';
  showDeadline?: boolean;
  budgetVariant?: 'business' | 'student';
  submitLabel?: string;
  descriptionPlaceholder?: string;
}

export function InquiryForm({
  services,
  defaultService,
  lockService = false,
  source = 'contact',
  showDeadline = false,
  budgetVariant = 'business',
  submitLabel = 'Submit Inquiry',
  descriptionPlaceholder = 'Tell us about your project goals, key features, timeline, and any references...',
}: InquiryFormProps) {
  const [renderedAt, setRenderedAt] = useState<number>(0);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const budgets = budgetVariant === 'student' ? STUDENT_BUDGET_RANGES : BUDGET_RANGES;

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryFormValues>({
    resolver: zodResolver(inquiryFormSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      service: defaultService || services[0] || '',
      budgetRange: '',
      description: '',
      deadline: '',
      source,
      website: '',
    },
  });

  useEffect(() => {
    setRenderedAt(Date.now());
  }, []);

  const onSubmit = async (values: InquiryFormValues) => {
    setServerError(null);
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          source,
          formRenderedAt: renderedAt || Date.now() - 5000,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setServerError(data.error || 'Could not submit inquiry. Please verify your inputs.');
        return;
      }

      setSubmittedId(data.inquiryId);
      reset({
        name: '',
        email: '',
        phone: '',
        service: defaultService || services[0] || '',
        budgetRange: '',
        description: '',
        deadline: '',
        source,
        website: '',
      });
    } catch {
      setServerError('Network error while submitting your inquiry. Please try again.');
    }
  };

  if (submittedId) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-3"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="font-display text-lg font-semibold text-foreground">
          Inquiry Received Successfully
        </h3>
        <p className="text-sm text-muted-foreground">
          Thank you for reaching out to Anuvex Technologies. Your reference ID is{' '}
          <span className="font-mono font-semibold text-foreground">{submittedId}</span>. We will
          review your requirements and reply within 1 business day.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setSubmittedId(null);
            setRenderedAt(Date.now());
          }}
        >
          Submit Another Inquiry
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-sm text-red-500 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Honeypot field hidden from human users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`website-${source}-${defaultService || 'gen'}`}>Leave empty</label>
        <input
          id={`website-${source}-${defaultService || 'gen'}`}
          tabIndex={-1}
          autoComplete="off"
          {...register('website')}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`name-${defaultService || source}`}>Full Name *</Label>
          <Input
            id={`name-${defaultService || source}`}
            placeholder="Your full name"
            {...register('name')}
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && <p className="text-xs text-red-400">{errors.name.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`email-${defaultService || source}`}>Email Address *</Label>
          <Input
            id={`email-${defaultService || source}`}
            type="email"
            placeholder="you@example.com"
            {...register('email')}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`phone-${defaultService || source}`}>
            Phone / WhatsApp <span className="text-muted-foreground font-normal">(Optional)</span>
          </Label>
          <Input
            id={`phone-${defaultService || source}`}
            type="tel"
            placeholder="+91 ..."
            {...register('phone')}
            aria-invalid={Boolean(errors.phone)}
          />
          {errors.phone && <p className="text-xs text-red-400">{errors.phone.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label>Service Required *</Label>
          {lockService && defaultService ? (
            <Input value={defaultService} readOnly className="bg-secondary/50 font-medium" />
          ) : (
            <Controller
              name="service"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger aria-label="Service required">
                    <SelectValue placeholder="Select a service" />
                  </SelectTrigger>
                  <SelectContent>
                    {services.map((svc) => (
                      <SelectItem key={svc} value={svc}>
                        {svc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          )}
          {errors.service && <p className="text-xs text-red-400">{errors.service.message}</p>}
        </div>
      </div>

      <div className={showDeadline ? 'grid gap-4 sm:grid-cols-2' : ''}>
        <div className="space-y-1.5">
          <Label>Budget Range *</Label>
          <Controller
            name="budgetRange"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger aria-label="Budget range">
                  <SelectValue placeholder="Select estimated budget" />
                </SelectTrigger>
                <SelectContent>
                  {budgets.map((b) => (
                    <SelectItem key={b} value={b}>
                      {b}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.budgetRange && (
            <p className="text-xs text-red-400">{errors.budgetRange.message}</p>
          )}
        </div>

        {showDeadline && (
          <div className="space-y-1.5">
            <Label htmlFor={`deadline-${defaultService || source}`}>
              Target Deadline <span className="text-muted-foreground font-normal">(Optional)</span>
            </Label>
            <Input
              id={`deadline-${defaultService || source}`}
              placeholder="e.g., 10 days / Next Friday"
              {...register('deadline')}
            />
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`desc-${defaultService || source}`}>
          {showDeadline ? 'Requirements & Details *' : 'Project Description *'}
        </Label>
        <Textarea
          id={`desc-${defaultService || source}`}
          rows={4}
          placeholder={descriptionPlaceholder}
          {...register('description')}
          aria-invalid={Boolean(errors.description)}
        />
        {errors.description && (
          <p className="text-xs text-red-400">{errors.description.message}</p>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Submitting...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            {submitLabel}
          </>
        )}
      </Button>
    </form>
  );
}
