import { area, card, contact, date, daysSince, guide, number, select, text } from './suite-phase1/kit.js';
import { PHASE1_CONFIGS } from './suite-phase1.js';

/**
 * Flagship apps for the 27 workspace.
 *
 * These are not collection boards with a nicer empty state: each one carries
 * its own KPIs, attention signals and working playbook, and every record is
 * persisted through the shared suite API so it survives a reload and is shared
 * with the rest of the workspace.
 */

const OPEN_STATES = new Set(['Met', 'Active', 'Hired', 'Shipped', 'Healthy']);

/** Days until an ISO date, or null. Negative means it already passed. */
const daysUntil = (value) => {
  const days = daysSince(value);
  return days === null ? null : -days;
};

export const PHASE2_CONFIGS = {
  'cc:contracts': {
    app: 'cc:contracts',
    collection: 'contracts',
    title: 'Contracts',
    subtitle: 'Every agreement, its value and the date it renews — one shared record.',
    icon: 'fa-solid fa-file-signature',
    noun: 'contract',
    accent: 'customers',
    category: 'Customers',
    description: 'Agreements, signatures, renewal dates and contract value in one place.',
    fields: [
      text('title', 'Agreement', 'Master services agreement — Northwind', true),
      text('counterparty', 'Counterparty', 'Northwind Logistics'),
      number('value', 'Annual value', 0),
      contact('owner', 'Internal owner'),
      date('start', 'Start date'),
      date('renewal', 'Renewal date'),
      select('term', 'Term', ['Monthly', 'Annual', 'Multi-year', 'Evergreen']),
      select('signature', 'Signature', ['Unsigned', 'Partially signed', 'Fully signed']),
      select('status', 'Status', ['Draft', 'In review', 'Awaiting signature', 'Active', 'Renewing', 'Expired', 'Terminated']),
      area('notes', 'What matters at renewal', 'Price changes, opt-outs, notice period, obligations')
    ],
    starter: {
      title: 'Master services agreement — Northwind',
      counterparty: 'Northwind Logistics',
      term: 'Annual',
      signature: 'Unsigned',
      status: 'Draft'
    },
    related: [{ label: 'Open CRM', route: 'cc:crm' }, { label: 'Customer success', route: 'cc:success' }],
    card: (item) => {
      const termLabel =
        { Monthly: '/ month', Annual: '/ year', 'Multi-year': 'multi-year', Evergreen: 'evergreen' }[item.term] || '/ year';
      return card(
        `${item.status || 'Draft'} · ${item.signature || 'Unsigned'}`,
        item.title || 'Untitled contract',
        `${Number(item.value || 0).toLocaleString()} ${termLabel}${item.renewal ? ` · renews ${item.renewal}` : ''}`,
        [item.counterparty, item.owner && `Owner: ${item.owner}`].filter(Boolean).join(' · ') || 'No counterparty'
      );
    },
    signal: (item) => {
      const left = daysUntil(item.renewal);
      if (left === null) return null;
      if (left < 0) return { tone: 'bad', icon: 'fa-solid fa-circle-exclamation', label: 'Renewal date passed' };
      if (left <= 60) return { tone: 'warn', icon: 'fa-regular fa-clock', label: `Renews in ${left} days` };
      return null;
    },
    kpis: (rows) => {
      const live = rows.filter((row) => ['Active', 'Renewing'].includes((row.data || {}).status));
      const value = live.reduce((sum, row) => sum + Number((row.data || {}).value || 0), 0);
      return [
        ['Active', live.length, 'Agreements currently in force'],
        ['Awaiting signature', rows.filter((row) => (row.data || {}).signature === 'Awaiting signature' || (row.data || {}).status === 'Awaiting signature').length, 'Blocked on a signature'],
        [
          'Renewing in 90 days',
          rows.filter((row) => {
            const left = daysUntil((row.data || {}).renewal);
            return left !== null && left >= 0 && left <= 90;
          }).length,
          'Start the renewal conversation now'
        ],
        ['Annual value', value.toLocaleString(), 'Across active agreements']
      ];
    },
    guide: guide(
      'A contract record is the single answer to “what did we agree, for how much, until when?”. If two people can quote different renewal dates, this app is the fix.',
      ['Find the signed document in Files before creating a record.', 'Confirm the legal entity, not just the brand name.'],
      [
        ['Record the whole agreement', 'Store value, term, start and renewal together. A renewal date without a value is a calendar note, not a contract record.'],
        ['Track the signature separately from the status', 'Draft, In review and Active describe the deal; Unsigned, Partially signed and Fully signed describe the paper. Keep both honest.'],
        ['Write the renewal risk in plain words', 'Notice period, price step, opt-out and obligations belong in What matters at renewal. The next owner should not have to re-read 40 pages.'],
        ['Work the 90-day window', 'Renewals in the next quarter are the ones with a decision still available. Anything inside 60 days is a commitment, not a plan.']
      ],
      [
        ['Counterparty', 'The legal name on the signature page.'],
        ['Signature', 'Partially signed means we are exposed: one side is bound and the other is not.'],
        ['Renewal date', 'The date the term rolls, not the date you prefer to start talking.']
      ],
      'Review the renewal list on the first Monday of each month. Update signature state the day paper moves, and close every renewal with either a new date or a termination.',
      [
        'Never store the signed PDF only in Mail; link the Files copy.',
        'If value is zero, say why in the renewal notes — free pilots still have a decision date.',
        'Terminated contracts stay on the record with a reason; deleting the history is how renewals get lost.'
      ]
    )
  },

  'cc:success': {
    app: 'cc:success',
    collection: 'accounts',
    title: 'Customer success',
    subtitle: 'Health, adoption and renewals for the accounts you are responsible for.',
    icon: 'fa-solid fa-hand-holding-heart',
    noun: 'account',
    accent: 'customers',
    category: 'Customers',
    description: 'Account health, adoption, renewal risk and the next success step.',
    fields: [
      text('account', 'Account', 'Northwind Logistics', true),
      contact('owner', 'Success owner'),
      select('health', 'Health', ['Healthy', 'Watch', 'At risk', 'Churning']),
      number('arr', 'Annual recurring revenue', 0),
      number('adoption', 'Adoption %', 0),
      select('stage', 'Lifecycle', ['Onboarding', 'Adopting', 'Expanding', 'Renewal', 'Churned']),
      date('renewal', 'Renewal date'),
      text('nextStep', 'Next step', 'Book the quarterly review'),
      area('notes', 'What the customer is trying to achieve', 'Goals, stakeholders, blockers and the value they can name')
    ],
    starter: { account: 'Northwind Logistics', health: 'Watch', stage: 'Adopting', nextStep: 'Book the quarterly review' },
    related: [{ label: 'Open CRM', route: 'cc:crm' }, { label: 'Contracts', route: 'cc:contracts' }],
    card: (item) => {
      const adoption = Math.max(0, Math.min(100, Number(item.adoption || 0)));
      return card(
        `${item.health || 'Watch'} · ${item.stage || 'Adopting'}`,
        item.account || 'Untitled account',
        item.nextStep ? `Next: ${item.nextStep}` : 'No next step agreed',
        [item.owner && `Owner: ${item.owner}`, item.renewal && `Renews ${item.renewal}`].filter(Boolean).join(' · ') || 'No owner',
        { percent: adoption }
      );
    },
    signal: (item) => {
      if (item.health === 'Churning') return { tone: 'bad', icon: 'fa-solid fa-arrow-trend-down', label: 'Churning — escalate today' };
      if (item.health === 'At risk') return { tone: 'warn', icon: 'fa-solid fa-triangle-exclamation', label: 'At risk' };
      const left = daysUntil(item.renewal);
      if (left !== null && left >= 0 && left <= 45) return { tone: 'warn', icon: 'fa-regular fa-clock', label: `Renewal in ${left} days` };
      return null;
    },
    kpis: (rows) => {
      const accounts = rows.map((row) => row.data || {});
      const arr = accounts.filter((item) => OPEN_STATES.has(item.health || '')).reduce((sum, item) => sum + Number(item.arr || 0), 0);
      return [
        ['Accounts', rows.length, 'In your book of business'],
        ['At risk', accounts.filter((item) => item.health === 'At risk' || item.health === 'Churning').length, 'Need a conversation this week'],
        ['Healthy ARR', arr.toLocaleString(), 'From accounts marked healthy or active'],
        [
          'Renewals in 90 days',
          accounts.filter((item) => {
            const left = daysUntil(item.renewal);
            return left !== null && left >= 0 && left <= 90;
          }).length,
          'Success owns the story before sales joins'
        ]
      ];
    },
    guide: guide(
      'Success is measured by outcomes the customer can name, not by how often you called. One record per account, updated after every meaningful conversation.',
      ['Confirm the account is the paying entity, not a division.', 'Know who signed the contract and who uses the product daily — they are rarely the same person.'],
      [
        ['Set health from evidence', 'Healthy means adoption is real and the next renewal is not in doubt. Watch means something changed. At risk means revenue is exposed. Never let a friendly relationship hide a churn signal.'],
        ['Write the next step as a commitment', 'A next step has a verb, an owner and a date. “Check in sometime” is not a next step.'],
        ['Measure adoption honestly', 'Use the product metric you would show the customer, not logins. Low adoption with high spend is a renewal problem in waiting.'],
        ['Hand renewals over early', 'Start the renewal record 90 days out, with contracts linked. Success keeps the relationship; the negotiation has its own history.']
      ],
      [
        ['Health', 'Watch is a deliberate state: you saw a signal and you are acting on it.'],
        ['Adoption %', 'The share of seats or workflows actually in use.'],
        ['Next step', 'What happens next and who owes it.']
      ],
      'Update every account health at least monthly, and every at-risk account weekly. Review the 90-day renewal list together with the contracts owner.',
      [
        'No success record without a named stakeholder and a success metric.',
        'Record bad news the day you hear it — the record is how the next person avoids the same surprise.',
        'When an account churns, keep the record and the reason; the pattern is the product feedback.'
      ]
    )
  },

  'cc:hiring': {
    app: 'cc:hiring',
    collection: 'candidates',
    title: 'Hiring',
    subtitle: 'One pipeline per role: candidates, interviews, offers and the decision.',
    icon: 'fa-solid fa-user-plus',
    noun: 'candidate',
    accent: 'projects',
    category: 'Productivity',
    description: 'Candidate pipeline with stages, interviewers, ratings and offers.',
    fields: [
      text('candidate', 'Candidate', 'Sam Okafor', true),
      text('role', 'Role', 'Senior product designer'),
      select('stage', 'Stage', ['Applied', 'Screening', 'Interview', 'Onsite', 'Offer', 'Hired', 'Rejected', 'Withdrawn']),
      text('source', 'Source', 'Referral / Careers page / Agency'),
      contact('interviewer', 'Next interviewer'),
      number('rating', 'Rating (1–5)', 0),
      date('applied', 'Applied on'),
      text('nextStep', 'Next step', 'Schedule the portfolio review'),
      area('notes', 'Evidence so far', 'What they have shown, concerns, questions for the next round')
    ],
    starter: { candidate: 'Sam Okafor', role: 'Senior product designer', stage: 'Screening', source: 'Referral' },
    related: [{ label: 'Open Docs', route: 'cc:docs' }, { label: 'Portfolio', route: 'cc:portfolio' }],
    card: (item) => {
      const rating = Math.max(0, Math.min(5, Number(item.rating || 0)));
      return card(
        `${item.stage || 'Applied'} · ${item.source || 'Unknown source'}`,
        item.candidate || 'Unnamed candidate',
        item.nextStep ? `Next: ${item.nextStep}` : 'No next step scheduled',
        [item.role, item.interviewer && `Interviewer: ${item.interviewer}`].filter(Boolean).join(' · ') || 'No role',
        rating ? { stat: `${rating}/5` } : {}
      );
    },
    signal: (item) => {
      const stage = item.stage || 'Applied';
      if (stage === 'Offer') return { tone: 'info', icon: 'fa-solid fa-envelope-open-text', label: 'Offer out — keep it warm' };
      if (stage === 'Rejected' || stage === 'Withdrawn') return null;
      const age = daysSince(item.applied);
      if (age !== null && age > 21) return { tone: 'warn', icon: 'fa-solid fa-hourglass-half', label: `${age} days in pipeline` };
      return null;
    },
    kpis: (rows) => {
      const people = rows.map((row) => row.data || {});
      const active = people.filter((item) => !['Hired', 'Rejected', 'Withdrawn'].includes(item.stage));
      const roles = new Set(active.map((item) => item.role).filter(Boolean));
      return [
        ['Active candidates', active.length, 'Still in a live process'],
        ['Roles open', roles.size, 'Distinct roles in this pipeline'],
        ['In interview', people.filter((item) => ['Interview', 'Onsite'].includes(item.stage)).length, 'Scheduled or deciding'],
        ['Offers out', people.filter((item) => item.stage === 'Offer').length, 'Awaiting an answer']
      ];
    },
    guide: guide(
      'A hiring pipeline is a decision log, not a pile of CVs. Every candidate should show the evidence collected, the next step and who owes it.',
      ['Agree the scorecard for the role before the first interview.', 'Name the decision owner for the role.'],
      [
        ['Move one stage at a time', 'Applied → Screening → Interview → Onsite → Offer → Hired. A candidate who skips a stage needs a note explaining why.'],
        ['Write evidence, not impressions', '“Strong systems thinking, thin on motion work” is usable next round. “Great vibe” is not.'],
        ['Keep the next step explicit', 'Every candidate in a live stage has a next step and a named interviewer. A pipeline with no next step is a backlog of hope.'],
        ['Close the loop', 'Rejected and Withdrawn are real outcomes. Record the reason once, then leave it alone.']
      ],
      [
        ['Stage', 'Where the candidate is, not where you wish they were.'],
        ['Rating', 'A shared 1–5 score from the scorecard, never a gut feeling.'],
        ['Applied on', 'Used to spot candidates going stale in the pipeline.']
      ],
      'Review the pipeline twice a week. Any candidate over 21 days in the same stage gets a decision or a note explaining the wait.',
      [
        'Never record protected characteristics or interview small talk.',
        'Offer stage always has a date attached; an open-ended offer becomes a declined offer.',
        'When a role closes, clean up the pipeline the same day so reporting stays honest.'
      ]
    )
  },

  'cc:portfolio': {
    app: 'cc:portfolio',
    collection: 'bets',
    title: 'Portfolio',
    subtitle: 'The bets you are funding, the confidence behind them and the outcome.',
    icon: 'fa-solid fa-route',
    noun: 'initiative',
    accent: 'projects',
    category: 'Productivity',
    description: 'Portfolio of initiatives with horizon, confidence, investment and outcome.',
    fields: [
      text('initiative', 'Initiative', 'Self-serve onboarding', true),
      contact('owner', 'Owner'),
      select('horizon', 'Horizon', ['Now', 'Next', 'Later']),
      select('value', 'Expected value', ['High', 'Medium', 'Low']),
      select('confidence', 'Confidence', ['High', 'Medium', 'Low']),
      number('investment', 'Investment (people-weeks)', 0),
      select('status', 'Status', ['Idea', 'Discovery', 'Building', 'Shipped', 'Paused', 'Killed']),
      date('target', 'Target date'),
      area('outcome', 'Outcome we expect', 'The measurable change this bet should cause'),
      area('evidence', 'Evidence', 'What makes this worth funding now?')
    ],
    starter: { initiative: 'Self-serve onboarding', horizon: 'Now', confidence: 'Medium', status: 'Discovery' },
    related: [{ label: 'Open Projects', route: 'cc:projects' }, { label: 'Goals', route: 'cc:goals' }],
    card: (item) =>
      card(
        `${item.horizon || 'Next'} · ${item.status || 'Idea'}`,
        item.initiative || 'Untitled initiative',
        item.outcome || 'No outcome written',
        [item.owner && `Owner: ${item.owner}`, item.investment ? `${Number(item.investment)} people-weeks` : ''].filter(Boolean).join(' · ') || 'Unfunded',
        { stat: item.confidence ? `${item.confidence} confidence` : '' }
      ),
    signal: (item) => {
      if (item.status === 'Killed') return null;
      if ((item.horizon === 'Now' && item.status === 'Idea') || (item.horizon === 'Now' && item.status === 'Discovery')) {
        return { tone: 'warn', icon: 'fa-solid fa-compass', label: 'In Now but not building' };
      }
      const left = daysUntil(item.target);
      if (left !== null && left < 0 && !['Shipped', 'Killed'].includes(item.status)) {
        return { tone: 'warn', icon: 'fa-solid fa-calendar-xmark', label: 'Target date passed' };
      }
      return null;
    },
    kpis: (rows) => {
      const bets = rows.map((row) => row.data || {});
      const building = bets.filter((item) => item.status === 'Building');
      const investment = bets
        .filter((item) => !['Shipped', 'Killed'].includes(item.status))
        .reduce((sum, item) => sum + Number(item.investment || 0), 0);
      return [
        ['Now', bets.filter((item) => item.horizon === 'Now').length, 'The portfolio you are actually funding'],
        ['Building', building.length, 'Work in flight'],
        ['Committed', `${investment} pw`, 'People-weeks across open initiatives'],
        ['Shipped', bets.filter((item) => item.status === 'Shipped').length, 'Bets that reached an outcome']
      ];
    },
    guide: guide(
      'A portfolio answers two questions honestly: what are we funding now, and what would we stop? If everything is “Now”, there is no portfolio — only a list.',
      ['Know the capacity you are allocating across initiatives.', 'Write the outcome before the plan.'],
      [
        ['Separate horizon from status', 'Now, Next and Later describe when you intend to invest. Idea, Discovery, Building and Shipped describe what is happening. A bet can be Next and Building; that means the work started early and the portfolio should say so.'],
        ['Price the bet', 'People-weeks make trade-offs visible. An initiative with no investment number cannot be compared with anything.'],
        ['Record confidence and evidence', 'Low confidence with high value is a research bet. High confidence with low value is probably not worth the slot.'],
        ['Close bets with an outcome', 'Shipped is not finished. Write what changed, then decide whether to scale, stop or learn again.']
      ],
      [
        ['Horizon', 'Now is funded. Next is sequenced. Later is a hypothesis shelf.'],
        ['Investment', 'Rough people-weeks, not a budget artifact.'],
        ['Outcome', 'A change in the world, not a feature description.']
      ],
      'Review the Now column weekly and the whole portfolio monthly. Anything that has sat in Now without building for two reviews gets paused or reframed.',
      [
        'No initiative without an owner.',
        'Killed is a valid, useful status — use it instead of silent decay.',
        'Link the project that delivers the initiative so the evidence is real.'
      ]
    )
  },

  'cc:compliance': {
    app: 'cc:compliance',
    collection: 'controls',
    title: 'Compliance',
    subtitle: 'Controls, evidence and review dates that hold up in an audit.',
    icon: 'fa-solid fa-shield-halved',
    noun: 'control',
    accent: 'projects',
    category: 'Developer',
    description: 'Controls, evidence and review cadence for SOC 2, ISO 27001 and internal audits.',
    fields: [
      text('control', 'Control', 'Access reviews for production systems', true),
      select('framework', 'Framework', ['SOC 2', 'ISO 27001', 'GDPR', 'HIPAA', 'PCI DSS', 'Internal']),
      contact('owner', 'Control owner'),
      text('evidence', 'Evidence', 'Link to the review record or export'),
      select('frequency', 'Review frequency', ['Continuous', 'Monthly', 'Quarterly', 'Annual']),
      date('checked', 'Last checked'),
      select('status', 'Status', ['Met', 'In progress', 'Gap', 'Not applicable']),
      select('risk', 'Risk if it fails', ['Low', 'Medium', 'High', 'Critical']),
      area('notes', 'How the control operates', 'Trigger, system, reviewer and what an auditor should see')
    ],
    starter: { control: 'Access reviews for production systems', framework: 'SOC 2', frequency: 'Quarterly', status: 'In progress' },
    related: [{ label: 'Open Defender', route: 'advisor' }, { label: 'Devices', route: 'uem' }],
    card: (item) =>
      card(
        `${item.framework || 'Internal'} · ${item.status || 'In progress'}`,
        item.control || 'Untitled control',
        item.notes || 'No operating description yet',
        [item.owner && `Owner: ${item.owner}`, item.checked && `Checked ${item.checked}`].filter(Boolean).join(' · ') || 'No owner'
      ),
    signal: (item) => {
      if (item.status === 'Gap') return { tone: 'bad', icon: 'fa-solid fa-circle-xmark', label: 'Gap — evidence missing' };
      const age = daysSince(item.checked);
      const limit = { Continuous: 7, Monthly: 40, Quarterly: 100, Annual: 380 }[item.frequency || 'Quarterly'];
      if (age !== null && limit && age > limit) return { tone: 'warn', icon: 'fa-solid fa-clock-rotate-left', label: `Review overdue (${age} days)` };
      if (age === null) return { tone: 'warn', icon: 'fa-regular fa-circle-question', label: 'Never checked' };
      return null;
    },
    kpis: (rows) => {
      const controls = rows.map((row) => row.data || {});
      const met = controls.filter((item) => item.status === 'Met').length;
      return [
        ['Controls', rows.length, 'In scope for this framework'],
        ['Met', met, 'Evidence exists and was checked'],
        ['Gaps', controls.filter((item) => item.status === 'Gap').length, 'Audit will ask about these'],
        ['Reviewed %', rows.length ? Math.round((met / rows.length) * 100) : 0, 'Share of controls currently met']
      ];
    },
    guide: guide(
      'An audit does not ask whether you care about security; it asks for a control, an owner and evidence with a date. Keep those three together and audit week is a report, not a panic.',
      ['Identify the framework and the audit window first.', 'Name the control owner who can actually produce the evidence.'],
      [
        ['Describe the control as it operates', 'Trigger, system, reviewer, frequency. “We review access” is not a control; “Quarterly export reviewed by the platform lead” is.'],
        ['Point at real evidence', 'A stable link to the record, export or ticket. A screenshot alone goes stale the moment the screen changes.'],
        ['Record the check, not the intention', 'Last checked is the date someone looked. A control with no date is a claim.'],
        ['Treat gaps as work, not secrets', 'Gap with an owner and a plan is a normal audit finding. A hidden gap is the one that becomes a reportable issue.']
      ],
      [
        ['Framework', 'Which requirement this control answers.'],
        ['Frequency', 'Sets the review clock and the overdue signal.'],
        ['Risk if it fails', 'Used to order remediation when several gaps compete for time.']
      ],
      'Review continuous controls weekly, monthly controls at the start of each month and quarterly controls before the quarter closes. Walk every gap in the weekly security review.',
      [
        'Every control needs a named person, not a team alias.',
        'Evidence must be readable by an auditor without your narration.',
        'When a control is retired, mark Not applicable with the reason instead of deleting the history.'
      ]
    )
  }
};

/* --------------------------------------------------------------------------
 * Batch 6 — Personal & home.
 *
 * These five already had catalogue records and playbooks. Flagship means the
 * record now answers a live question: what is overdue, what is unassigned,
 * what does this week actually cost. The base config stays in one place, so
 * this only adds the signals and KPIs that make the app worth opening.
 * ------------------------------------------------------------------------ */

const upgrade = (id, extra) => Object.assign({}, PHASE1_CONFIGS[id], extra);

const FLAGSHIP_BATCH_6 = {
  'cc:household-chores': upgrade('cc:household-chores', {
    subtitle: 'A fair, visible routine with rotation, owners and a real overdue list.',
    signal: (item) => {
      const due = daysUntil(item.nextDue);
      if (item.status === 'Done' || item.status === 'Skipped') return null;
      if (due === null) return item.assignee ? null : { tone: 'warn', icon: 'fa-solid fa-user-slash', label: 'Nobody is assigned' };
      if (due < 0) return { tone: 'bad', icon: 'fa-solid fa-circle-exclamation', label: `${Math.abs(due)} days overdue` };
      if (due === 0) return { tone: 'warn', icon: 'fa-regular fa-clock', label: 'Due today' };
      if (due <= 2) return { tone: 'warn', icon: 'fa-regular fa-clock', label: `Due in ${due} day${due === 1 ? '' : 's'}` };
      return null;
    },
    kpis: (rows) => {
      const data = rows.map((row) => row.data || {});
      const open = data.filter((row) => !['Done', 'Skipped'].includes(row.status));
      const overdue = open.filter((row) => {
        const left = daysUntil(row.nextDue);
        return left !== null && left < 0;
      });
      const points = open.reduce((sum, row) => sum + Number(row.points || 0), 0);
      return [
        ['Open chores', open.length, 'Not done and not skipped'],
        ['Overdue', overdue.length, 'Past the agreed due date'],
        ['Unassigned', open.filter((row) => !row.assignee).length, 'No accountable person'],
        ['Open effort', points, 'Relative points across open work']
      ];
    }
  }),

  'cc:meal-planner': upgrade('cc:meal-planner', {
    subtitle: 'Plan the week, use what is on hand and see what still needs buying.',
    signal: (item) => {
      if (item.status === 'Cooked' || item.status === 'Skipped') return null;
      if (item.status === 'Leftovers') return { tone: 'good', icon: 'fa-solid fa-recycle', label: 'Leftovers — no cooking needed' };
      if (String(item.shopping || '').trim()) return { tone: 'warn', icon: 'fa-solid fa-basket-shopping', label: 'Shopping still needed' };
      return null;
    },
    kpis: (rows) => {
      const data = rows.map((row) => row.data || {});
      const planned = data.filter((row) => row.status === 'Planned');
      return [
        ['Planned', planned.length, 'Meals still ahead of you'],
        ['Cooked', data.filter((row) => row.status === 'Cooked').length, 'Meals that actually happened'],
        ['Shopping gaps', data.filter((row) => ['Planned', 'Leftovers'].includes(row.status) && String(row.shopping || '').trim()).length, 'Plans with items still to buy'],
        ['Servings planned', planned.reduce((sum, row) => sum + Number(row.servings || 0), 0), 'Across planned meals']
      ];
    }
  }),

  'cc:personal-admin': upgrade('cc:personal-admin', {
    subtitle: 'Renewals, appointments and paperwork — with the deadline in front of you.',
    signal: (item) => {
      if (item.status === 'Done') return null;
      const action = daysUntil(item.due);
      const expiry = daysUntil(item.renewal);
      if (action !== null && action < 0) return { tone: 'bad', icon: 'fa-solid fa-circle-exclamation', label: `Action ${Math.abs(action)} days overdue` };
      if (expiry !== null && expiry < 0) return { tone: 'bad', icon: 'fa-solid fa-circle-exclamation', label: 'Expired — renew now' };
      const soon = [action, expiry].filter((left) => left !== null && left >= 0).sort((a, b) => a - b)[0];
      if (soon !== undefined && soon <= 30) return { tone: 'warn', icon: 'fa-regular fa-clock', label: `Due in ${soon} days` };
      return null;
    },
    kpis: (rows) => {
      const data = rows.map((row) => row.data || {});
      const open = data.filter((row) => row.status !== 'Done');
      const next30 = open.filter((row) => {
        const left = [daysUntil(row.due), daysUntil(row.renewal)].filter((value) => value !== null && value >= 0).sort((a, b) => a - b)[0];
        return left !== undefined && left <= 30;
      });
      return [
        ['Open items', open.length, 'Not yet completed'],
        ['Next 30 days', next30.length, 'Needs action this month'],
        ['Overdue', open.filter((row) => [daysUntil(row.due), daysUntil(row.renewal)].some((left) => left !== null && left < 0)).length, 'Deadline already passed'],
        ['No paperwork note', open.filter((row) => !String(row.documents || '').trim()).length, 'Nowhere to find the documents']
      ];
    }
  }),

  'cc:trip-organizer': upgrade('cc:trip-organizer', {
    subtitle: 'Itinerary, bookings, packing and shared costs — with what is still missing.',
    signal: (item) => {
      if (item.status === 'Complete') return null;
      const start = daysUntil(item.start);
      if (!String(item.lodging || '').trim() || !String(item.transport || '').trim()) {
        return { tone: 'warn', icon: 'fa-solid fa-triangle-exclamation', label: 'Transport or lodging not recorded' };
      }
      if (start !== null && start < 0) return { tone: 'bad', icon: 'fa-solid fa-plane-circle-exclamation', label: 'Trip dates have passed — close it out' };
      if (start !== null && start <= 14) return { tone: 'warn', icon: 'fa-regular fa-clock', label: `Departs in ${start} days` };
      return null;
    },
    kpis: (rows) => {
      const data = rows.map((row) => row.data || {});
      const live = data.filter((row) => ['Planning', 'Booked', 'Travelling'].includes(row.status));
      return [
        ['Live trips', live.length, 'Planning, booked or travelling'],
        ['Still planning', data.filter((row) => row.status === 'Planning').length, 'Not committed yet'],
        ['Departing in 30 days', live.filter((row) => {
          const left = daysUntil(row.start);
          return left !== null && left >= 0 && left <= 30;
        }).length, 'Within a month'],
        ['Planned budget', live.reduce((sum, row) => sum + Number(row.budget || 0), 0).toLocaleString(), 'Across live trips']
      ];
    }
  }),

  'cc:pet-care': upgrade('cc:pet-care', {
    subtitle: 'Feeding, medication, appointments and the sitter handover, always current.',
    signal: (item) => {
      if (item.status === 'Needs vet') return { tone: 'bad', icon: 'fa-solid fa-stethoscope', label: 'Vet visit needed' };
      if (item.status === 'Medication due') return { tone: 'warn', icon: 'fa-solid fa-pills', label: 'Medication is due' };
      const appointment = daysUntil(item.appointment);
      if (appointment !== null && appointment < 0 && item.status !== 'Boarding') {
        return { tone: 'warn', icon: 'fa-regular fa-calendar-xmark', label: 'Appointment date has passed' };
      }
      if (appointment !== null && appointment >= 0 && appointment <= 14) {
        return { tone: 'warn', icon: 'fa-regular fa-clock', label: `Vet in ${appointment} days` };
      }
      return null;
    },
    kpis: (rows) => {
      const data = rows.map((row) => row.data || {});
      return [
        ['Pets tracked', data.length, 'One record per animal'],
        ['Needs vet', data.filter((row) => row.status === 'Needs vet').length, 'Non-emergency, still book it'],
        ['Medication due', data.filter((row) => row.status === 'Medication due').length, 'Confirm the dose with the vet'],
        ['Sitter pack incomplete', data.filter((row) => !String(row.sitter || '').trim() || !String(row.feeding || '').trim()).length, 'Missing a contact or feeding routine']
      ];
    }
  })
};

Object.assign(PHASE2_CONFIGS, FLAGSHIP_BATCH_6);

export const PHASE2_APPS = Object.entries(PHASE2_CONFIGS).map(([id, config]) => ({
  id,
  title: config.title,
  category: config.category,
  description: config.description,
  icon: config.icon,
  accent: config.accent,
  collection: config.collection
}));
