'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Field, SelectField, Sheet, TextArea, TextInput } from '@/components/ui/sheet';

/** Workbook CRM flow: Request → Opportunity without losing the trail. */
export function ConvertRequestActions({
  requestTitle,
  orgName,
}: {
  requestTitle: string;
  orgName: string;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(requestTitle);
  const [value, setValue] = useState('');
  const [stage, setStage] = useState('Discover');
  const [notes, setNotes] = useState('');
  const [done, setDone] = useState(false);
  const router = useRouter();

  function convert() {
    setDone(true);
    setTimeout(() => {
      setOpen(false);
      setDone(false);
      router.push('/opportunities');
    }, 700);
  }

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Convert to opportunity
      </Button>
      <Button>Assign</Button>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Convert to opportunity"
        description={`Keeps the trail from “${requestTitle}” at ${orgName}.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={convert} disabled={!name.trim() || done}>
              {done ? 'Converted…' : 'Create opportunity'}
            </Button>
          </>
        }
      >
        <Field id="conv-name" label="Opportunity name">
          <TextInput id="conv-name" value={name} onChange={setName} />
        </Field>
        <Field
          id="conv-org"
          label="Organization"
          hint="Linked from the request — read only in preview."
        >
          <input
            id="conv-org"
            readOnly
            value={orgName}
            className="h-control-md w-full rounded-chip border border-line-2 bg-paper-2 px-3 text-label text-ink-2 outline-none"
          />
        </Field>
        <Field id="conv-stage" label="Stage">
          <SelectField
            id="conv-stage"
            value={stage}
            onChange={setStage}
            options={['Discover', 'Qualify', 'Proposal'].map((s) => ({ id: s, label: s }))}
          />
        </Field>
        <Field id="conv-value" label="Estimated value">
          <TextInput id="conv-value" value={value} onChange={setValue} placeholder="e.g. €48k" />
        </Field>
        <Field id="conv-notes" label="Qualification notes to carry forward">
          <TextArea
            id="conv-notes"
            value={notes}
            onChange={setNotes}
            placeholder="Need, urgency, buying role…"
          />
        </Field>
        <p className="rounded-control bg-accent-tint px-3 py-2 text-micro text-ink-2">
          Preview UI — when the API is connected, this creates an Opportunity and marks the Request
          Converted (workbook CRM flow).
        </p>
      </Sheet>
    </>
  );
}
