'use client'

import { useState } from 'react'

import { ActionButton, Checks, Controls, DetailList, MarkIcon, Note, PanelLabel } from '../showcase/primitives'
import { Showcase } from '../showcase/showcase'
import type { Row, Selection, ShowcaseConfig } from '../showcase/types'
import { documents, property, tasks, type Doc, type Status } from './data'

type DocState = { status: Status; resolved: boolean; drafted: boolean; costApproved: boolean }
type State = { docs: Record<string, DocState>; done: string[] }

const initialState: State = {
  docs: Object.fromEntries(
    documents.map((doc) => [doc.id, { status: doc.status, resolved: false, drafted: false, costApproved: false }]),
  ),
  done: [],
}

const statusLook = {
  open: { label: 'Open', tone: 'muted', mark: 'open' },
  requested: { label: 'Requested', tone: 'accent', mark: 'running' },
  overdue: { label: 'Overdue', tone: 'danger', mark: 'failed' },
  review: { label: 'Needs review', tone: 'warning', mark: 'review' },
  received: { label: 'Received', tone: 'positive', mark: 'done' },
} as const

type Actions = {
  change: (selection: Selection, next: Partial<DocState>) => void
  finish: (selection: Selection, taskId: string) => void
}

const docOf = (selection: Selection) => documents.find((doc) => doc.id === selection.thread) ?? documents[0]

function buildConfig(state: State, { change, finish }: Actions): ShowcaseConfig {
  const required = documents.filter((doc) => doc.required)
  const received = required.filter((doc) => state.docs[doc.id].status === 'received').length
  const complete = received === required.length

  const rows: Row[] = documents.map((doc) => {
    const look = statusLook[state.docs[doc.id].status]
    return {
      id: doc.id,
      thread: doc.id,
      title: doc.name,
      subtitle: `${doc.source} · ${doc.required ? 'required' : 'if available'}`,
      meta: look.label,
      metaTone: look.tone,
      mark: look.mark,
    }
  })

  return {
    description:
      'An interactive illustration of property document procurement with fictional sample records: a checklist for one property, a person reviewing what was read from a document, follow-ups a person sends, and tasks raised for each team once the work before them is done.',
    window: {
      title: 'alba.hub',
      context: { label: 'Property', value: property },
      status: complete
        ? { label: 'Required documents in', tone: 'positive' }
        : { label: `${received} of ${required.length} required in`, tone: 'warning' },
    },
    theme: { accent: 'light-dark(#8a3f5c, #e29ab5)' },
    intro:
      'One property, its documents and the work waiting on them. Choose a document and move it along until the other teams can start.',
    stages: [
      {
        id: 'checklist',
        command: 'doc.checklist',
        summary: 'Built per property type',
        detail:
          'Each property gets the documents its type needs. Some are required, others only if they exist, and only the required ones hold up the next team.',
        icon: 'file',
      },
      {
        id: 'review',
        command: 'doc.review',
        summary: 'AI reads, a person confirms',
        detail: 'What was read from a document is checked against the property record. A person resolves anything found.',
        icon: 'sparkle',
      },
      {
        id: 'request',
        command: 'request.chase',
        summary: 'Drafted, sent by a person',
        detail:
          'An overdue request gets a drafted follow-up. Nothing leaves until a person sends it, and a paid request needs approval first.',
        icon: 'mail',
      },
      {
        id: 'tasks',
        command: 'task.rules',
        summary: 'Next team starts',
        detail: 'Rules raise each task when the work it depends on is done. The brokerage can change the rules.',
        icon: 'check',
      },
    ],
    initialFocus: 'register',
    panels: [
      { stage: 'checklist', title: 'Checklist', rows },
      {
        stage: 'review',
        title: 'Review',
        count: '',
        view: (selection) => {
          const doc = docOf(selection)
          return <Review doc={doc} state={state.docs[doc.id]} change={(next) => change(selection, next)} />
        },
      },
      {
        stage: 'request',
        title: 'Request',
        count: '',
        view: (selection) => {
          const doc = docOf(selection)
          return <Request doc={doc} state={state.docs[doc.id]} change={(next) => change(selection, next)} />
        },
      },
      {
        stage: 'tasks',
        title: 'Team tasks',
        count: '',
        view: (selection) => (
          <Tasks complete={complete} done={state.done} finish={(taskId) => finish(selection, taskId)} />
        ),
      },
    ],
    trace: (selection) => {
      const doc = docOf(selection)
      const { status } = state.docs[doc.id]
      const arrived = status === 'review' || status === 'received'
      return {
        title: `Trace · ${doc.name}`,
        events: [
          { name: 'document.listed', note: doc.required ? 'required' : 'if available', done: true },
          {
            name: 'request.sent',
            note: status === 'open' ? 'not yet' : status === 'overdue' ? 'no answer' : `to ${doc.source.toLowerCase()}`,
            done: status !== 'open',
            tone: status === 'overdue' ? 'danger' : undefined,
          },
          { name: 'document.read', note: arrived ? 'checked' : 'waiting', done: arrived },
          {
            name: 'document.confirmed',
            note: status === 'received' ? 'by a person' : 'waiting',
            done: status === 'received',
          },
        ],
      }
    },
  }
}

type PanelProps = { doc: Doc; state: DocState; change: (next: Partial<DocState>) => void }

const body = 'swap flex flex-1 flex-col gap-3 px-4 py-3.5 @xl:px-5'

function Review({ doc, state, change }: PanelProps) {
  const arrived = state.status === 'review' || state.status === 'received'
  const open = state.status === 'review' && doc.finding && !state.resolved

  return (
    <div key={doc.id} className={body}>
      {open ? (
        <Note lead={`${doc.finding!.headline}.`} tone="warning">
          {doc.finding!.detail}
        </Note>
      ) : null}
      {arrived ? (
        <div>
          <PanelLabel>Read from the document</PanelLabel>
          <DetailList items={doc.values.map((item) => ({ ...item, mono: true }))} />
        </div>
      ) : (
        <Note>Waiting for the document. It is read and checked when it arrives.</Note>
      )}
      <div>
        <PanelLabel>Checks</PanelLabel>
        <Checks
          items={[
            { label: 'Right kind of document', pass: arrived ? true : null },
            { label: 'Still valid', pass: arrived ? true : null },
            { label: 'Matches property record', pass: arrived ? !open : null },
            { label: 'No pages missing', pass: arrived ? true : null },
          ]}
        />
      </div>
      <div>
        <PanelLabel>Filed under</PanelLabel>
        <DetailList
          items={[
            { label: 'Property', value: property },
            { label: 'Document', value: doc.name },
          ]}
        />
      </div>
      <div className="mt-auto">
        {state.status === 'received' ? (
          <Note>Confirmed by a person.</Note>
        ) : open ? (
          <ActionButton onClick={() => change({ resolved: true })}>Mark resolved</ActionButton>
        ) : arrived ? (
          <ActionButton onClick={() => change({ status: 'received' })}>Mark as reviewed</ActionButton>
        ) : null}
      </div>
    </div>
  )
}

function Request({ doc, state, change }: PanelProps) {
  const arrived = state.status === 'review' || state.status === 'received'
  const chasing = state.status === 'overdue'
  const sent = state.status === 'requested' || arrived
  const needsApproval = Boolean(doc.fee) && !state.costApproved && !sent
  const recipient = doc.source === 'Owner' ? 'Property owner' : 'Local authority'

  return (
    <div key={doc.id} className={body}>
      {chasing ? (
        <Note lead="No answer yet." tone="danger">
          The request is overdue.
        </Note>
      ) : null}
      <DetailList
        items={[
          { label: 'To', value: recipient },
          { label: 'Fee', value: doc.fee ?? 'None', mono: Boolean(doc.fee) },
          ...(doc.fee
            ? [
                {
                  label: 'Approval',
                  value: needsApproval ? 'Needed first' : 'Approved',
                  tone: needsApproval ? ('warning' as const) : ('positive' as const),
                },
              ]
            : []),
        ]}
      />
      <div>
        <PanelLabel>{sent ? 'Sent letter' : state.drafted ? 'Draft' : 'Letter'}</PanelLabel>
        {sent || state.drafted ? (
          <div className="space-y-2 rounded-[3px] border border-line bg-paper px-2.5 py-2 text-caption text-ink-muted">
            <p className="text-ink">
              {chasing ? 'Reminder: ' : ''}
              {doc.name}, {property}
            </p>
            <p>Dear Sir or Madam,</p>
            <p>
              {chasing
                ? 'We asked for this document and have not heard back. Could you send it?'
                : 'Please send us this document for the property above.'}
            </p>
            <p>Kind regards</p>
          </div>
        ) : (
          <p className="rounded-[3px] border border-dashed border-line-strong px-2.5 py-6 text-center text-caption text-ink-muted">
            No letter drafted yet
          </p>
        )}
      </div>
      <div className="mt-auto">
        {arrived ? (
          <Note>The document is in.</Note>
        ) : state.status === 'requested' ? (
          <ActionButton onClick={() => change({ status: 'review' })}>Simulate the reply</ActionButton>
        ) : needsApproval ? (
          <ActionButton onClick={() => change({ costApproved: true })}>Approve cost</ActionButton>
        ) : state.drafted ? (
          <ActionButton onClick={() => change({ status: 'requested', drafted: false })}>Send letter</ActionButton>
        ) : (
          <ActionButton onClick={() => change({ drafted: true })}>
            {chasing ? 'Draft follow-up' : 'Draft request'}
          </ActionButton>
        )}
      </div>
    </div>
  )
}

function Tasks({ complete, done, finish }: { complete: boolean; done: string[]; finish: (taskId: string) => void }) {
  return (
    <ul className="swap divide-y divide-line px-4 py-1.5 @xl:px-5">
      {tasks.map((task) => {
        const raised = task.after ? done.includes(task.after) : complete
        const finished = done.includes(task.id)
        const waitsFor = tasks.find((other) => other.id === task.after)?.title ?? 'Required documents'
        return (
          <li key={task.id} className="flex items-center gap-2.5 py-1.5 text-caption">
            <MarkIcon mark={finished ? 'done' : raised ? 'running' : 'open'} />
            <span className="min-w-0 flex-1">
              <span className={`block ${raised ? 'text-ink' : 'text-ink-muted'}`}>{task.title}</span>
              <span className="block text-ink-muted">{raised ? task.team : `After: ${waitsFor}`}</span>
            </span>
            {raised && !finished ? (
              <Controls>
                <button
                  type="button"
                  onClick={() => finish(task.id)}
                  aria-label={`Mark done: ${task.title}`}
                  className="min-h-9 rounded-[3px] border border-(--sc-accent)/50 px-2.5 text-(--sc-accent) hover:bg-paper"
                >
                  Done
                </button>
              </Controls>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}

export function AlbaHomesShowcase() {
  const [state, setState] = useState(initialState)

  // Selecting stops the autoplay, so the window never moves off a document being worked on.
  const actions: Actions = {
    change: (selection, next) => {
      const { id } = docOf(selection)
      selection.select(id)
      setState((current) => ({ ...current, docs: { ...current.docs, [id]: { ...current.docs[id], ...next } } }))
    },
    finish: (selection, taskId) => {
      selection.select(docOf(selection).id)
      setState((current) => ({ ...current, done: [...current.done, taskId] }))
    },
  }

  return <Showcase config={buildConfig(state, actions)} />
}
