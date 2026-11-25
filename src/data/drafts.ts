// Pre-filled follow-up drafts. Nothing is ever sent — the modal only offers Copy.

import { DROP_DEADLINE, contacts, enrolledNow, student } from './alex'
import type { Contact, RequirementItem, TransferRequest } from './types'
import { daysBetween, formatDate } from '../state/selectors'

export interface Draft {
  to: Contact
  subject: string
  body: string
}

const contactByName = (name: string) => contacts.find((c) => c.name === name) ?? contacts[0]

export function requestFollowUp(r: TransferRequest): Draft {
  const days = daysBetween(r.dates.submitted)
  const lines = [
    'Hello,',
    '',
    `I submitted a transfer credit request on ${formatDate(r.dates.submitted)} for ${r.from.institution} ${r.from.code} (${r.from.title}) to count as ${r.to.join(' & ')}. ` +
      `It has been ${days} days (the typical wait is ${r.context.typicalWait}), so I wanted to check on its status.`,
  ]
  if (r.syllabusTopics) {
    lines.push(
      '',
      r.context.action.needed
        ? `I've attached the syllabus, which covers ${r.syllabusTopics}.`
        : `I can send the syllabus, which covers ${r.syllabusTopics}, if that would help.`,
    )
  }
  if (r.to.some((c) => enrolledNow.includes(c))) {
    lines.push('', `I'm enrolled in ${r.to.join(' & ')} this quarter as a backup, so a decision before the drop deadline (${DROP_DEADLINE}) would help me plan.`)
  }
  lines.push('', 'Thank you,', student.name)
  return {
    to: contactByName(r.context.handledBy),
    subject: `Transfer credit request: ${r.from.short} ${r.from.code} → ${r.to.join(' & ')} (submitted ${formatDate(r.dates.submitted)})`,
    body: lines.join('\n'),
  }
}

/** Follow-up for a department confirmation that isn't a transfer request (e.g. COMP_SCI 214 → Stats). */
export function itemFollowUp(item: RequirementItem, areaSingular: string, plannedLabel?: string): Draft {
  const ctx = item.pending!
  const lines = [
    'Hello,',
    '',
    `On ${formatDate(ctx.since)} I asked whether ${item.courseCode} can count toward my Statistics major as a ${areaSingular}. ` +
      (plannedLabel ? `I plan to take it in ${plannedLabel}, so knowing before I register would help.` : 'Knowing soon would help me plan.'),
    '',
    'Is there anything else you need from me?',
    '',
    'Thank you,',
    student.name,
  ]
  return {
    to: contactByName(ctx.handledBy),
    subject: `Question: ${item.courseCode} as a ${areaSingular}`,
    body: lines.join('\n'),
  }
}

/** Ask the department about a course Alex is enrolled in but already has transfer credit for. */
export function duplicateFollowUp(r: TransferRequest, code: string): Draft {
  return {
    to: contactByName(r.context.handledBy),
    subject: `Possible duplicate credit: ${code} (${r.from.short} ${r.from.code} approved)`,
    body: [
      'Hello,',
      '',
      `My transfer credit for ${r.from.institution} ${r.from.code} (${r.from.title}) was approved on ${formatDate(r.dates.decided!)} as ${code}. ` +
        `I'm also enrolled in ${code} this quarter.`,
      '',
      `Would taking it again duplicate credit? If so, I'll drop it before the drop deadline (${DROP_DEADLINE}).`,
      '',
      'Thank you,',
      student.name,
    ].join('\n'),
  }
}
