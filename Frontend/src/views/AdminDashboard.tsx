import { CalendarCheck, Check, FileText, Link as LinkIcon, MessageCircle, Pencil, Search, Send, ShieldCheck, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { Toast } from '../components/Toast';
import {
  ADMIN_PAGE_TO_TAB,
  INBOX_PAGES,
  INBOX_TABS,
  SETTINGS_PAGES,
  SETTINGS_TABS,
  type PageId,
  type StatusTone,
} from '../data/dashboard';
import { Units } from './Units';
import { apiRequest } from '../lib/api';
import { useEscapeToClose } from '../lib/useModalA11y';
import { formatCalendarDay } from '../lib/calendar-day';
import { csvCell, residenceDay, residenceToday } from '../lib/residence-time';

type AdminOverview = {
  metrics: {
    applications: number;
    users: number;
    pendingSetup: number;
    activeMembers: number;
  };
  attention?: {
    pendingApplications: number;
    pendingResidency: number;
    openTickets: number;
    overduePayments: number;
  };
  income: {
    currency: string;
    weekCents: number;
    monthCents: number;
    yearCents: number;
    allTimeCents: number;
    paidPaymentCount: number;
  };
  applications: Array<{
    id: string;
    fullName: string;
    email: string;
    phone?: string | null;
    referralCode?: string | null;
    referredByUserId?: string | null;
    status: string;
    apartmentAvailable?: boolean | null;
    /** When an admin last nudged them to book the intro call, if ever. */
    meetingReminderSentAt?: string | null;
    paymentStatus: string;
    paymentLink?: string | null;
    adminNote?: string | null;
    // What the applicant actually filled in. `note` is the readable summary the
    // form builds (move-in, stay, plan, sizes, socials); `about` and the links
    // are the same answers kept as structured fields.
    note?: string | null;
    about?: string | null;
    socialLinksJson?: string | null;
    campaignCode?: string | null;
    heardVia?: string | null;
    moveInDate?: string | null;
    planName?: string | null;
    stayDuration?: string | null;
    /** What their plan costs per month — the payment dialog's starting amount. */
    quotedMonthlyCents?: number | null;
    /** What the payment link actually asked for, once sent. */
    paymentAmountCents?: number | null;
    firstApprovedAt?: string | null;
    meetingApprovedAt?: string | null;
    paymentLinkSentAt?: string | null;
    paymentConfirmedAt?: string | null;
    rejectedAt?: string | null;
    rejectionEmailSentAt?: string | null;
    createdAt: string;
    updatedAt?: string;
  }>;
  users: Array<{
    id: string;
    fullName?: string | null;
    email: string;
    referralCode?: string | null;
    role: string;
    membershipStatus?: string | null;
    residencyStatus: string;
    apartment?: string | null;
    mealPlan?: string | null;
    /** YYYY-MM-DD deliveries begin, when the admin set one. */
    mealStartDate?: string | null;
    /** YYYY-MM-DD they said they're arriving, from their apply form. */
    moveInDate?: string | null;
    cleaningPlan?: string | null;
    mustChangePassword: boolean;
    createdAt: string;
  }>;
};

type DesignationUser = AdminOverview['users'][number];
type DesignationFilterId = 'all' | 'incomplete' | 'new' | 'members';
type Applicant = AdminOverview['applications'][number];
type ApplicantAction = { key: string; label: string; icon: ReactNode; tone?: 'ghost' | 'danger'; hint?: string; run: () => void };
type AdminTab = 'overview' | 'applicants' | 'residency' | 'designations' | 'maintenance' | 'support' | 'payments' | 'notifications' | 'resources' | 'events' | 'campaigns' | 'affiliates' | 'guide' | 'vehicles' | 'units' | 'settings';

type AdminVehicle = {
  id: string;
  name: string;
  description?: string | null;
  active: boolean;
  photoFileName?: string | null;
  _count?: { bookings: number };
};
type AdminVehicleBooking = {
  id: string;
  vehicleId: string;
  startDate: string;
  endDate: string;
  status: string;
  renterName: string;
  renterEmail: string;
  vehicle: { id: string; name: string };
};

type AdminResource = { id: string; title: string; slug: string; category: string; body: string; published: boolean; order: number };
type AdminMaintenance = {
  id: string;
  category: string;
  title: string;
  description: string;
  status: string;
  adminNote?: string | null;
  createdAt: string;
  requesterName: string;
  requesterEmail: string;
  hasPhoto: boolean;
};

type AdminSupportTicket = {
  id: string;
  userId: string;
  email: string;
  fullName: string | null;
  subject: string;
  message: string;
  /** The opening message plus every reply, oldest first. */
  messages: Array<{ id: string; author: string; body: string; createdAt: string }>;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  /** Internal — the member never sees this. Replies are messages. */
  adminNote?: string | null;
  resolvedAt?: string | null;
  createdAt: string;
};

type AdminPayment = {
  id: string;
  userId: string;
  email: string;
  fullName: string | null;
  amountCents: number;
  currency: string;
  status: 'DUE' | 'OVERDUE' | 'PAID' | 'CANCELLED';
  dueDate: string;
  paidAt?: string | null;
  description: string;
  receiptUrl?: string | null;
  adminNote?: string | null;
};

type AdminEvent = {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  startsAt: string;
  endsAt: string | null;
  capacity: number | null;
  published: boolean;
  goingCount: number;
  maybeCount: number;
  declinedCount: number;
  attendees: Array<{ name: string; email: string; status: string }>;
};

type AdminNotificationLog = {
  id: string;
  recipient: string;
  recipientEmail: string;
  type: 'info' | 'success' | 'warning';
  title: string;
  body?: string | null;
  link?: string | null;
  readAt?: string | null;
  createdAt: string;
};

/**
 * One announcement to every member is stored as one row per member. Shown
 * as-is, a single broadcast to 40 people filled the log with 40 identical
 * cards; consecutive rows with the same content sent within a few seconds are
 * one send, so they are shown as one card with the count.
 */
type NotificationSend = AdminNotificationLog & { recipients: AdminNotificationLog[] };

function groupNotificationSends(items: AdminNotificationLog[]): NotificationSend[] {
  const sends: NotificationSend[] = [];
  for (const item of items) {
    const last = sends[sends.length - 1];
    const sameSend =
      last &&
      last.title === item.title &&
      (last.body ?? '') === (item.body ?? '') &&
      (last.link ?? '') === (item.link ?? '') &&
      last.type === item.type &&
      Math.abs(new Date(last.createdAt).getTime() - new Date(item.createdAt).getTime()) < 10_000;
    if (sameSend) last.recipients.push(item);
    else sends.push({ ...item, recipients: [item] });
  }
  return sends;
}

const NOTIFICATION_TYPE_LABEL: Record<AdminNotificationLog['type'], string> = {
  info: 'Info',
  success: 'Success',
  warning: 'Warning',
};

function formatSentAt(iso: string) {
  return new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

type ResidencyReview = {
  userId: string;
  email: string;
  fullName?: string | null;
  status: string;
  proofFileName?: string | null;
  submittedAt?: string | null;
  reviewedAt?: string | null;
  reviewNote?: string | null;
};

/** One tracked link plus what it has brought in. */
type CampaignLink = {
  id: string;
  code: string;
  label: string;
  channel: string;
  active: boolean;
  createdAt: string;
  views: number;
  people: number;
  applications: number;
  /** Further down the funnel, for the applications this link brought. */
  guideLeads: number;
  firstCheck: number;
  calls: number;
  paid: number;
  onboarded: number;
  revenueCents: number;
  conversionRate: number;
};

/** Somebody who asked for the guide on ca.buildersnode.com. */
type GuideLead = {
  id: string;
  email: string;
  name: string | null;
  source: string | null;
  campaignCode: string | null;
  /** Their own key. Deleting the lead is what takes it away. */
  accessKey: string;
  /** Null means they asked and never looked. */
  openedAt: string | null;
  /** Null means the send failed — a lead we still owe the guide to. */
  sentAt: string | null;
  /** How many of the two automatic follow-ups have gone out. */
  followUpCount?: number;
  /** Their application's status, if they went on to apply. */
  applicationStatus?: string | null;
  appliedAt?: string | null;
  createdAt: string;
};

/** One affiliate, as /admin/affiliates derives them. */
type AffiliateRow = {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  role: string;
  /** They signed up through the affiliate page, rather than just having referrals. */
  fromAffiliatePage: boolean;
  referralCode: string | null;
  inviteLink: string | null;
  /** People who applied with their link. */
  referredCount: number;
  /** The subset who got in — the only number money is owed on. */
  joinedCount: number;
  /** Earned at the reward each referral joined at; owed is earned minus paid. */
  earnedCents?: number;
  paidCents?: number;
  owedCents: number;
  currency: string;
  payouts?: Array<{ id: string; amountCents: number; currency: string; note: string | null; paidAt: string }>;
  joinedAt: string;
};

type MealOption = {
  id: string;
  name: string;
  description: string | null;
  weeklyPriceCents: number | null;
  mealsPerWeek: number | null;
  mealsPerDay?: number | null;
  daysPerWeek?: number | null;
  mealsLabel?: string | null;
  deliveryInfo: string | null;
  location: string | null;
  imageUrl: string | null;
};

type CleaningOption = {
  id: string;
  name: string;
  shortDescription: string | null;
  description: string | null;
  pricePerCleaningCents: number | null;
  monthlyPriceCents: number | null;
  cleaningsPerMonth: number | null;
  serviceFrequency: string | null;
  apartmentType: string | null;
};

type ApartmentOption = {
  id: string;
  name: string;
};

type GlobalSettings = {
  mealPlan: MealOption | null;
  mealOptions: MealOption[];
  cleaningPlan: CleaningOption | null;
  cleaningOptions: CleaningOption[];
  apartmentOptions: ApartmentOption[];
  batch: { startDate: string | null; label: string | null };
  /** What one referral pays an affiliate, quoted by the /affiliate page. */
  affiliate: { rewardCents: number; currency: string };
};

type AdminDashboardProps = {
  currentUserRole: string | null;
  setActivePage: (page: PageId) => void;
  /**
   * Which admin sub-page to render. The sidebar is the source of truth for
   * navigation now — each admin sub-page has its own URL (see ADMIN_PAGE_TO_TAB
   * in data/dashboard.ts). Defaults to overview when not supplied.
   */
  adminPage?: PageId;
};

type FunnelStage = {
  key: string;
  label: string;
  detail: string;
  count: number;
  waiting: number;
};

function toneForStatus(status: string): StatusTone {
  if (status === 'ACTIVE_MEMBER' || status === 'APPROVED' || status === 'PAYMENT_CONFIRMED' || status === 'CREDENTIALS_SENT') return 'good';
  if (status === 'SUBMITTED' || status === 'IN_PROGRESS' || status === 'PAYMENT_LINK_SENT' || status === 'PENDING') return 'attention';
  if (status.includes('REJECTED') || status === 'NO_APARTMENT_AVAILABLE') return 'danger';
  return 'neutral';
}

/** How to slice the affiliate list. "Owed" is the one you open this for. */
const AFFILIATE_FILTERS = [
  { value: 'ALL', label: 'All' },
  { value: 'SOURCED', label: 'From the page' },
  { value: 'PRODUCTIVE', label: 'Has referrals' },
  { value: 'OWED', label: 'Owed money' },
];

function matchesAffiliateFilter(filter: string) {
  return (row: { fromAffiliatePage: boolean; referredCount: number; owedCents: number }) => {
    if (filter === 'SOURCED') return row.fromAffiliatePage;
    if (filter === 'PRODUCTIVE') return row.referredCount > 0;
    if (filter === 'OWED') return row.owedCents > 0;
    return true;
  };
}

function nextStepFor(status: string, _apartmentAvailable?: boolean | null, paymentStatus?: string) {
  if (status === 'SUBMITTED') return 'First approval';
  if (status === 'FIRST_APPROVED') return 'Get a call booked';
  if (status === 'MEETING_SCHEDULED') return 'Hold the call';
  if (
    (status === 'MEETING_APPROVED' || status === 'APARTMENT_AVAILABLE' || status === 'NO_APARTMENT_AVAILABLE') &&
    paymentStatus !== 'PENDING' &&
    paymentStatus !== 'SUCCESS'
  ) {
    return 'Send payment link';
  }
  if (status === 'PAYMENT_LINK_SENT') return 'Confirm payment';
  if (status === 'PAYMENT_CONFIRMED') return 'Activate membership';
  if (status === 'CREDENTIALS_SENT') return 'Onboarded — member is active';
  if (status.includes('REJECTED')) return 'Send waitlist/rejection message';
  return 'Review';
}

// Ordered pipeline shown as a per-applicant progress stepper.
// No "Password" step. The applicant creates their own account and picks their
// own password on the way in, during apply — it was left over from when an
// admin mailed out credentials at the end, and it showed every applicant a
// sixth hurdle that nobody has had to clear in a long time.
const APPLICANT_STAGES = ['Apply', 'First check', 'Conversation', 'Meeting', 'Past meeting', 'Payment'];

// Kanban columns for the pipeline board, keyed by the applicant's current stage.
//
// The call used to be a single step: approved on Monday and approved-after-the-
// call were the same column, so a board full of "Meeting" said nothing about who
// still had to book one. It is three now — talking to them, call in the diary,
// call held — because those are three different things to do next.
//
// Apartment is gone. Availability is settled off the board before the payment
// link goes out; as a column it only ever held people who were already waiting
// on the same thing the Past-meeting column was for.
const PIPELINE_COLUMNS: { stage: number; title: string }[] = [
  { stage: 1, title: 'First check' },
  { stage: 2, title: 'Conversation' },
  { stage: 3, title: 'Meeting' },
  { stage: 4, title: 'Past meeting' },
  { stage: 5, title: 'Payment' },
  { stage: 6, title: 'Onboarded' },
  { stage: -1, title: 'Rejected' },
];

function pipelineStage(status: string, apartmentAvailable?: boolean | null): number {
  const index = applicantStageIndex(status, apartmentAvailable);
  return index < 0 ? -1 : Math.min(index, 6);
}

type ApplicantBucket = 'action' | 'onboarded' | 'rejected';
type ApplicantFilterId = 'all' | ApplicantBucket;
const APPLICANTS_PER_PAGE = 8;
const NOTIFICATIONS_PER_PAGE = 10;

// Index of the stage the applicant is currently AT (stages before it are done).
// 5 = fully onboarded, -1 = rejected.
//
// This has to agree with TERMINAL_APPLICATION_STATUSES on the server — the
// sidebar badge counts with the server's list and these chips count with this
// one, so any disagreement shows up as a badge that contradicts the filters.
function applicantStageIndex(status: string, _apartmentAvailable?: boolean | null): number {
  switch (status) {
    case 'SUBMITTED':
      return 1;
    // Approved, and now being talked to — nothing in the diary yet.
    case 'FIRST_APPROVED':
      return 2;
    // A call exists on a calendar somewhere.
    case 'MEETING_SCHEDULED':
      return 3;
    // The call happened and went well. The apartment statuses land here too:
    // they were the old step between the call and the payment link, and that is
    // exactly what this column is now.
    case 'MEETING_APPROVED':
    case 'APARTMENT_AVAILABLE':
    case 'NO_APARTMENT_AVAILABLE':
      return 4;
    // Paid, but an admin still has to click "Complete onboarding" — so they stay
    // on the Payment step rather than moving to a step of their own. Keeping
    // them here is what keeps them under "Action needed" instead of quietly
    // counting as onboarded before anyone finished them.
    case 'PAYMENT_LINK_SENT':
    case 'PAYMENT_CONFIRMED':
      return 5;
    // Both ends of the pipeline: the current one, and the legacy direct approval.
    case 'CREDENTIALS_SENT':
    case 'APPROVED':
      return 6;
    default:
      return status.includes('REJECTED') ? -1 : 1;
  }
}

/**
 * The applicant's own answers, ready to render.
 *
 * The form flattens most of itself into `note` as "Label: value" lines — it was
 * built for a human to skim, not to parse — so that's read back line by line
 * rather than guessing at fields. `about` and the socials are separate columns
 * and are appended; when both exist the note's copy is dropped so the long
 * answer isn't shown twice.
 */
type ApplicationAnswer = { label: string; value: string; isLink?: boolean; href?: string };

function parseApplicationAnswers(app: {
  note?: string | null;
  about?: string | null;
  socialLinksJson?: string | null;
  phone?: string | null;
}): ApplicationAnswer[] {
  const out: ApplicationAnswer[] = [];
  // The apply form asks for this as a WhatsApp number, so it is labelled as one
  // and opens a chat rather than sitting there as text to copy by hand. wa.me
  // wants bare digits — a leading + or the spaces people type give a 404.
  if (app.phone) {
    const digits = app.phone.replace(/\D/g, '');
    out.push({
      label: 'WhatsApp',
      value: app.phone,
      isLink: digits.length >= 7,
      href: `https://wa.me/${digits}`,
    });
  }

  const noteLines = (app.note ?? '').split('\n');
  const freeText: string[] = [];
  let inAbout = false;
  for (const rawLine of noteLines) {
    const line = rawLine.trim();
    if (!line) continue;
    const split = line.indexOf(':');
    const label = split > 0 ? line.slice(0, split).trim() : '';

    // "About:" is the last thing the form writes and everything after it is the
    // applicant's prose. It has to end the label parsing rather than skip one
    // line: those paragraphs contain URLs, and splitting them on the colon in
    // "https://" turns a sentence into a nonsense label/value pair.
    if (!inAbout && label.toLowerCase() === 'about') {
      inAbout = true;
      continue;
    }
    if (inAbout) {
      freeText.push(line);
      continue;
    }
    if (split > 0) out.push({ label, value: line.slice(split + 1).trim() });
    else freeText.push(line);
  }

  try {
    const links = JSON.parse(app.socialLinksJson ?? '{}') as Record<string, string>;
    for (const [key, url] of Object.entries(links)) {
      if (url) out.push({ label: key.charAt(0).toUpperCase() + key.slice(1), value: url, isLink: true });
    }
  } catch {
    /* malformed JSON shouldn't blank the whole panel */
  }

  // Prefer the structured column; older applications only have it inside `note`.
  const about = app.about?.trim() || freeText.join('\n');
  if (about) out.push({ label: 'About', value: about });
  return out;
}

/**
 * What the applicant actually wrote, collapsed behind a toggle.
 *
 * Shared by the list and the board: deciding on someone off a name and an email
 * is just as bad in a kanban column as it is in a row, and the board is where
 * the first check — the one that reads the application — is made.
 */
function ApplicantAnswers({
  application,
  open,
  onToggle,
}: {
  application: Parameters<typeof parseApplicationAnswers>[0];
  open: boolean;
  onToggle: () => void;
}) {
  const answers = parseApplicationAnswers(application);
  if (answers.length === 0) return null;

  return (
    <div className="applicant-answers">
      <button className="applicant-answers__toggle" onClick={onToggle} aria-expanded={open}>
        <FileText size={14} />
        {open ? 'Hide application' : 'View application'}
      </button>
      {open ? (
        <dl className="applicant-answers__list">
          {answers.map(({ label, value, isLink, href }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                {isLink ? (
                  <a href={href ?? value} target="_blank" rel="noopener noreferrer">
                    {value}
                  </a>
                ) : (
                  value
                )}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}

function applicantBucket(status: string, apartmentAvailable?: boolean | null): ApplicantBucket {
  const index = applicantStageIndex(status, apartmentAvailable);
  if (index < 0) return 'rejected';
  if (index >= APPLICANT_STAGES.length) return 'onboarded';
  return 'action';
}

const firstCheckPassed = new Set([
  'FIRST_APPROVED',
  'MEETING_SCHEDULED',
  'MEETING_APPROVED',
  'APARTMENT_AVAILABLE',
  'NO_APARTMENT_AVAILABLE',
  'PAYMENT_LINK_SENT',
  'PAYMENT_CONFIRMED',
  'CREDENTIALS_SENT',
]);

const secondCheckPassed = new Set([
  'MEETING_APPROVED',
  'APARTMENT_AVAILABLE',
  'NO_APARTMENT_AVAILABLE',
  'PAYMENT_LINK_SENT',
  'PAYMENT_CONFIRMED',
  'CREDENTIALS_SENT',
]);

const approvedStatuses = new Set(['PAYMENT_CONFIRMED', 'CREDENTIALS_SENT']);
const roleOptions = ['MEMBER', 'SUPER_ADMIN', 'MODERATOR', 'COMMUNITY_LEADER'];

/** A membership tier as the admin edits it. Prices are held as cents. */
type MembershipPlan = {
  id: string;
  name: string;
  description: string | null;
  priceCents: number;
  shortStayPriceCents: number;
  currency: string;
  occupancy: number;
  active: boolean;
  order: number;
};

/** The editable copy of a plan — money as typed, converted on save. */
type PlanDraft = { name: string; description: string; price: string; shortStayPrice: string; occupancy: string; active: boolean };

/** Whole dollars — these are prices, not invoice totals. */
function planMoney(cents: number, currency: string): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(cents / 100);
}

function draftFrom(plan: MembershipPlan): PlanDraft {
  return {
    name: plan.name,
    description: plan.description ?? '',
    price: (plan.priceCents / 100).toString(),
    shortStayPrice: (plan.shortStayPriceCents / 100).toString(),
    occupancy: String(plan.occupancy),
    active: plan.active,
  };
}

/**
 * One member's unsaved designation form.
 *
 * `mealStartDate` is the day deliveries begin — a plan is usually assigned well
 * before the member lands, so it's asked for separately rather than inferred
 * from when the admin pressed save. Empty means "start now".
 */
type DesignationDraft = { apartmentName: string; mealPlan: string; mealStartDate: string; cleaningPlan: string };

/**
 * "from 3 February" while the first delivery is still ahead, nothing once it has
 * passed — a date that's already gone tells you nothing the plan name doesn't,
 * and the row is easier to scan without it.
 */
function mealStartLabel(iso: string): string | null {
  const starts = new Date(`${iso}T00:00:00.000Z`);
  if (Number.isNaN(starts.getTime()) || starts <= new Date()) return null;
  return `from ${starts.toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' })}`;
}
const emptyDesignationDraft: DesignationDraft = { apartmentName: '', mealPlan: '', mealStartDate: '', cleaningPlan: '' };

function roleLabel(role: string) {
  return role.split('_').join(' ');
}

const NEW_USER_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

function isNewUser(createdAt: string): boolean {
  const created = new Date(createdAt).getTime();
  return Number.isFinite(created) && Date.now() - created <= NEW_USER_WINDOW_MS;
}

function joinedLabel(createdAt: string): string {
  const created = new Date(createdAt);
  if (Number.isNaN(created.getTime())) return '';
  return `Joined ${created.toLocaleDateString()}`;
}

function isDesignationComplete(user: DesignationUser): boolean {
  return Boolean(user.apartment && user.mealPlan && user.cleaningPlan);
}

// Build a <select> option list from catalog names, keeping any pre-existing
// custom value selectable so older free-text designations still show.
function optionNames(catalog: string[], current: string): string[] {
  const names = [...catalog];
  if (current && !names.includes(current)) {
    names.unshift(current);
  }
  return names;
}

function formatMoney(cents: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

function buildFunnel(overview: AdminOverview | null): FunnelStage[] {
  const applications = overview?.applications ?? [];
  const users = overview?.users ?? [];

  return [
    {
      key: 'apply',
      label: 'Apply',
      detail: 'Form submitted',
      count: applications.length,
      // The submitted ones are waiting on the first check, and are counted there.
      waiting: 0,
    },
    {
      key: 'first',
      label: 'First Check',
      detail: 'Admin review',
      count: applications.filter((application) => firstCheckPassed.has(application.status)).length,
      waiting: applications.filter((application) => application.status === 'SUBMITTED').length,
    },
    {
      key: 'second',
      label: 'Second Check',
      detail: 'Online meeting',
      count: applications.filter((application) => secondCheckPassed.has(application.status)).length,
      // Everyone between the first approval and the call being held: still
      // talking, or booked and not yet met.
      waiting: applications.filter(
        (application) => application.status === 'FIRST_APPROVED' || application.status === 'MEETING_SCHEDULED',
      ).length,
    },
    {
      key: 'approve',
      label: 'Approve',
      detail: 'Payment confirmed',
      count: applications.filter((application) => approvedStatuses.has(application.status) || application.paymentStatus === 'SUCCESS').length,
      waiting: applications.filter((application) => application.status === 'PAYMENT_LINK_SENT' || application.paymentStatus === 'PENDING').length,
    },
    {
      key: 'residency',
      label: 'Approve Residency',
      detail: 'E-Residency approved',
      count: users.filter((user) => user.residencyStatus === 'APPROVED').length,
      waiting: users.filter((user) => user.residencyStatus === 'IN_PROGRESS' || user.residencyStatus === 'PENDING_REVIEW').length,
    },
  ];
}

function percentOfTotal(count: number, total: number) {
  if (total === 0) return '0%';
  return `${Math.round((count / total) * 100)}%`;
}

/**
 * The share of the previous stage that left the pipeline here. People still
 * waiting on this stage have not dropped off — counting them did, so three
 * fresh applications read as "100% drop-off" at the first check.
 */
function dropOffFromPrevious(stage: FunnelStage, previous?: FunnelStage) {
  if (!previous || previous.count === 0) return '0%';
  const dropped = previous.count - stage.count - stage.waiting;
  return `${Math.max(0, Math.round((dropped / previous.count) * 100))}%`;
}

export function AdminDashboard({ currentUserRole, setActivePage, adminPage }: AdminDashboardProps) {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // Stable, because Toast keys its auto-dismiss timer off this identity — a
  // fresh closure every render would restart the countdown and the toast would
  // never fade.
  const dismissNotice = useCallback(() => setNotice(null), []);
  // Which section is on screen — sourced from the URL / sidebar via `adminPage`.
  const adminTab = (ADMIN_PAGE_TO_TAB[adminPage ?? 'adminDashboard'] ?? 'overview') as AdminTab;
  const [applicantView, setApplicantView] = useState<'list' | 'board'>('board');
  // One open at a time — several long answers expanded at once turns the queue
  // into a wall of prose you have to scroll past.
  const [expandedApplicantId, setExpandedApplicantId] = useState<string | null>(null);
  const [selectedApplicantIds, setSelectedApplicantIds] = useState<Set<string>>(new Set());
  const [campaigns, setCampaigns] = useState<CampaignLink[]>([]);
  const [campaignForm, setCampaignForm] = useState<{ label: string; channel: string; code: string } | null>(null);
  const [copiedCampaignId, setCopiedCampaignId] = useState<string | null>(null);
  /** Which channel's links are showing; 'all' groups them under headings. */
  const [campaignChannel, setCampaignChannel] = useState('all');
  /** YYYY-MM-DD bounds for the traffic report; empty = all time. `to` is inclusive here. */
  const [campaignRange, setCampaignRange] = useState<{ from: string; to: string }>({ from: '', to: '' });
  const [guideLeads, setGuideLeads] = useState<GuideLead[]>([]);
  const [affiliates, setAffiliates] = useState<AffiliateRow[]>([]);
  const [affiliateFilter, setAffiliateFilter] = useState('ALL');
  const [copiedAffiliateId, setCopiedAffiliateId] = useState<string | null>(null);
  const [isBulkRunning, setIsBulkRunning] = useState(false);
  /** Which applicant has an action in flight — see updateApplication. */
  const [pendingApplicationId, setPendingApplicationId] = useState<string | null>(null);
  const [maintenance, setMaintenance] = useState<AdminMaintenance[]>([]);
  const [maintenanceFilter, setMaintenanceFilter] = useState<'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'ALL'>('OPEN');
  const [maintenanceSearch, setMaintenanceSearch] = useState('');
  const [residencySearch, setResidencySearch] = useState('');
  const [residencyFilter, setResidencyFilter] = useState<'PENDING_REVIEW' | 'VERIFIED' | 'REJECTED' | 'ALL'>('PENDING_REVIEW');
  const [vehiclesSearch, setVehiclesSearch] = useState('');
  const [resourcesSearch, setResourcesSearch] = useState('');
  const [resourcesFilter, setResourcesFilter] = useState<string>('ALL');
  const [supportTickets, setSupportTickets] = useState<AdminSupportTicket[]>([]);
  const [supportFilter, setSupportFilter] = useState<'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'ALL'>('OPEN');
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [paymentsFilter, setPaymentsFilter] = useState<'OVERDUE' | 'DUE' | 'PAID' | 'ALL'>('OVERDUE');
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [eventForm, setEventForm] = useState<{
    id?: string;
    title: string;
    description: string;
    location: string;
    startsAt: string;
    endsAt: string;
    capacity: string;
    published: boolean;
  } | null>(null);
  useEscapeToClose(Boolean(eventForm), () => setEventForm(null));
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [notifRecent, setNotifRecent] = useState<AdminNotificationLog[]>([]);
  const [notifTotal, setNotifTotal] = useState(0);
  const [notifPage, setNotifPage] = useState(0);
  const [notifForm, setNotifForm] = useState<{
    audience: 'member' | 'all-members';
    userId: string;
    type: 'info' | 'success' | 'warning';
    title: string;
    message: string;
    link: string;
  }>({ audience: 'all-members', userId: '', type: 'info', title: '', message: '', link: '' });
  const [notifSending, setNotifSending] = useState(false);
  const [notifSentMsg, setNotifSentMsg] = useState<string | null>(null);
  /** Whether the global settings form holds real values yet. A ref: nothing renders from it. */
  const globalSettingsLoaded = useRef(false);
  /** The payment-link dialog: which applicant, and the link and amount being sent. */
  const [paymentDialog, setPaymentDialog] = useState<{ app: Applicant; link: string; amount: string } | null>(null);
  const [invoiceForm, setInvoiceForm] = useState<{ userId: string; amountCents: string; description: string; dueDate: string; payUrl: string } | null>(null);
  useEscapeToClose(Boolean(invoiceForm), () => setInvoiceForm(null));
  const [resources, setResources] = useState<AdminResource[]>([]);
  const [resourceForm, setResourceForm] = useState<{ id?: string; title: string; category: string; body: string; published: boolean } | null>(null);
  useEscapeToClose(Boolean(resourceForm), () => setResourceForm(null));
  const [vehicles, setVehicles] = useState<AdminVehicle[]>([]);
  const [vehicleBookings, setVehicleBookings] = useState<AdminVehicleBooking[]>([]);
  const [vehicleForm, setVehicleForm] = useState<{ id?: string; name: string; description: string; active: boolean; photoBase64?: string; photoFileName?: string; photoFileType?: string } | null>(null);
  useEscapeToClose(Boolean(vehicleForm), () => setVehicleForm(null));
  const [residencyReviews, setResidencyReviews] = useState<ResidencyReview[]>([]);
  const [residencyRejectDrafts, setResidencyRejectDrafts] = useState<Record<string, string>>({});
  const [proofView, setProofView] = useState<{ review: ResidencyReview; src: string; fileType: string; fileName: string } | null>(null);
  useEscapeToClose(Boolean(proofView), () => setProofView(null));
  const [applicantSearch, setApplicantSearch] = useState('');
  const [applicantFilter, setApplicantFilter] = useState<ApplicantFilterId>('action');
  const [applicantPage, setApplicantPage] = useState(0);
  const [designationDrafts, setDesignationDrafts] = useState<Record<string, DesignationDraft>>({});
  // One row open at a time. Two half-edited rows on screen is two chances to
  // save the wrong person's apartment.
  const [editingDesignationId, setEditingDesignationId] = useState<string | null>(null);
  const [designationSearch, setDesignationSearch] = useState('');
  const [designationFilter, setDesignationFilter] = useState<DesignationFilterId>('all');
  const [globalSettings, setGlobalSettings] = useState<GlobalSettings | null>(null);
  const [membershipPlans, setMembershipPlans] = useState<MembershipPlan[]>([]);
  const [planDrafts, setPlanDrafts] = useState<Record<string, PlanDraft>>({});
  const [newPlan, setNewPlan] = useState<PlanDraft | null>(null);
  // Read by default: a price is something you check far more often than you
  // change, and four open inputs per plan made every row look like a task.
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [globalMealPlanId, setGlobalMealPlanId] = useState<string>('');
  const [customMealName, setCustomMealName] = useState('');
  const [customMealPrice, setCustomMealPrice] = useState('');
  const [customMealMeals, setCustomMealMeals] = useState('');
  const [globalCleaningPlanId, setGlobalCleaningPlanId] = useState<string>('');
  const [batchStartDate, setBatchStartDate] = useState('');
  const [batchLabel, setBatchLabel] = useState('');
  // Held in whole units, not cents: nobody sets an affiliate payout of $200.50,
  // and "20000" in a money field is how you accidentally promise $20,000.
  const [affiliateReward, setAffiliateReward] = useState('');
  const [isSavingAffiliate, setIsSavingAffiliate] = useState(false);
  const [isSavingBatch, setIsSavingBatch] = useState(false);
  const [globalMessage, setGlobalMessage] = useState<string | null>(null);
  const [isSavingGlobal, setIsSavingGlobal] = useState(false);
  const [isSavingGlobalCleaning, setIsSavingGlobalCleaning] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const canManageRoles = currentUserRole === 'SUPER_ADMIN';

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setError(null);

    apiRequest<AdminOverview>('/admin/overview')
      .then((data) => {
        if (isMounted) {
          setOverview(data);
          setDesignationDrafts((current) => {
            const next = { ...current };
            data.users.forEach((user) => {
              next[user.id] ??= {
                apartmentName: user.apartment ?? '',
                mealPlan: user.mealPlan ?? '',
                // Falls back to the arrival date they gave on the apply form —
                // that IS when deliveries should start, so an admin shouldn't
                // have to copy it across from the application by hand.
                mealStartDate: user.mealStartDate ?? user.moveInDate ?? '',
                cleaningPlan: user.cleaningPlan ?? '',
              };
            });
            return next;
          });
        }
      })
      .catch((caught) => {
        if (isMounted) setError(caught instanceof Error ? caught.message : 'Could not load admin data.');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    apiRequest<GlobalSettings>('/admin/settings/global')
      .then((data) => {
        if (isMounted) {
          applyGlobalSettings(data);
          globalSettingsLoaded.current = true;
        }
      })
      .catch(() => {
        // Not fatal for the dashboard, but the settings form is now blank —
        // and saving a blank form clears the real values. The save functions
        // check globalSettingsLoaded for exactly this.
      });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    apiRequest<ResidencyReview[]>('/admin/residency-reviews')
      .then((data) => {
        if (isMounted) setResidencyReviews(data);
      })
      .catch(() => {
        /* non-fatal */
      });
    return () => {
      isMounted = false;
    };
  }, []);

  async function reviewResidency(userId: string, decision: 'VERIFIED' | 'REJECTED') {
    setError(null);
    setNotice(null);
    try {
      const note = decision === 'REJECTED' ? residencyRejectDrafts[userId]?.trim() : undefined;
      const data = await apiRequest<ResidencyReview[]>(`/admin/users/${userId}/residency/review`, {
        method: 'POST',
        body: JSON.stringify({ decision, note }),
      });
      setResidencyReviews(data);
      setNotice(decision === 'VERIFIED' ? 'E-Residency verified.' : 'E-Residency sent back for changes.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not update E-Residency review.');
    }
  }

  async function viewResidencyProof(review: ResidencyReview) {
    setError(null);
    try {
      const proof = await apiRequest<{ fileName: string; fileType: string; dataBase64: string }>(`/users/${review.userId}/residency/proof`);
      const src = proof.dataBase64.startsWith('data:')
        ? proof.dataBase64
        : `data:${proof.fileType};base64,${proof.dataBase64}`;
      setProofView({ review, src, fileType: proof.fileType, fileName: proof.fileName });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load proof file.');
    }
  }

  const residencyPendingCount = residencyReviews.filter((r) => r.status === 'PENDING_REVIEW').length;

  useEffect(() => {
    setApplicantPage(0);
  }, [applicantFilter, applicantSearch]);

  /**
   * Seven stages don't fit across the pane, so the board scrolls. Land it on the
   * first column that actually has someone in it — otherwise a pipeline whose
   * work sits in a later stage opens on a row of empty boxes and reads as if
   * there are no applicants at all.
   */
  const pipelineBoardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const board = pipelineBoardRef.current;
    if (!board) return;
    const firstFilled = board.querySelector('.pipeline-col:has(.pipeline-card)');
    if (firstFilled instanceof HTMLElement) {
      board.scrollLeft = Math.max(0, firstFilled.offsetLeft - board.offsetLeft - 8);
    }
  }, [applicantView, overview]);

  const metrics = [
    { label: 'Applications', value: overview?.metrics.applications ?? 0 },
    { label: 'Users', value: overview?.metrics.users ?? 0 },
    { label: 'Pending setup', value: overview?.metrics.pendingSetup ?? 0 },
    { label: 'Active members', value: overview?.metrics.activeMembers ?? 0 },
  ];
  const incomeCards = [
    {
      label: 'This week',
      value: formatMoney(overview?.income.weekCents ?? 0, overview?.income.currency),
      detail: 'Paid dues and payments',
    },
    {
      label: 'This month',
      value: formatMoney(overview?.income.monthCents ?? 0, overview?.income.currency),
      detail: 'Calendar month income',
    },
    {
      label: 'This year',
      value: formatMoney(overview?.income.yearCents ?? 0, overview?.income.currency),
      detail: `${overview?.income.paidPaymentCount ?? 0} paid records`,
    },
  ];
  const funnel = buildFunnel(overview);
  const totalApplications = funnel[0]?.count ?? 0;
  const approvedMembers = funnel[3]?.count ?? 0;
  const conversion = percentOfTotal(approvedMembers, totalApplications);

  const applicantFilters: Array<{ id: ApplicantFilterId; label: string; matches: (app: Applicant) => boolean }> = [
    { id: 'action', label: 'Action needed', matches: (app) => applicantBucket(app.status, app.apartmentAvailable) === 'action' },
    { id: 'onboarded', label: 'Onboarded', matches: (app) => applicantBucket(app.status, app.apartmentAvailable) === 'onboarded' },
    { id: 'rejected', label: 'Rejected', matches: (app) => applicantBucket(app.status, app.apartmentAvailable) === 'rejected' },
    { id: 'all', label: 'All', matches: () => true },
  ];
  const allApplicants = overview?.applications ?? [];
  const applicantQuery = applicantSearch.trim().toLowerCase();
  const activeApplicantFilter = applicantFilters.find((filter) => filter.id === applicantFilter) ?? applicantFilters[0];
  const searchedApplicants = allApplicants.filter(
    (app) =>
      !applicantQuery ||
      (app.fullName ?? '').toLowerCase().includes(applicantQuery) ||
      app.email.toLowerCase().includes(applicantQuery),
  );
  /**
   * The board draws one column per pipeline stage, so applying the bucket chips
   * on top of it was filtering a view that already partitions by the same thing:
   * pick "Action needed" and the Onboarded column could only ever read 0, while
   * the chip beside it said 3. The chips belong to the list.
   */
  const filteredApplicants =
    applicantView === 'board' ? searchedApplicants : searchedApplicants.filter(activeApplicantFilter.matches);
  const applicantPageCount = Math.max(1, Math.ceil(filteredApplicants.length / APPLICANTS_PER_PAGE));
  // From the server's total, not the page we're holding — the last page is
  // usually short, and counting from it would say "page 1 of 1" every time.
  const notifPageCount = Math.max(1, Math.ceil(notifTotal / NOTIFICATIONS_PER_PAGE));
  const safeApplicantPage = Math.min(applicantPage, applicantPageCount - 1);
  const pagedApplicants = filteredApplicants.slice(
    safeApplicantPage * APPLICANTS_PER_PAGE,
    safeApplicantPage * APPLICANTS_PER_PAGE + APPLICANTS_PER_PAGE,
  );
  const applicantCountFor = (id: ApplicantFilterId) => {
    const filter = applicantFilters.find((item) => item.id === id);
    return filter ? allApplicants.filter(filter.matches).length : 0;
  };

  const designationFilters: Array<{ id: DesignationFilterId; label: string; matches: (user: DesignationUser) => boolean }> = [
    { id: 'all', label: 'All', matches: () => true },
    { id: 'incomplete', label: 'Needs assignment', matches: (user) => !isDesignationComplete(user) },
    { id: 'new', label: 'New', matches: (user) => isNewUser(user.createdAt) },
    { id: 'members', label: 'Active members', matches: (user) => user.membershipStatus === 'ACTIVE_MEMBER' },
  ];
  const allDesignationUsers = overview?.users ?? [];
  const designationQuery = designationSearch.trim().toLowerCase();
  const activeDesignationFilter = designationFilters.find((filter) => filter.id === designationFilter) ?? designationFilters[0];
  const designationUsers = allDesignationUsers
    .filter(activeDesignationFilter.matches)
    .filter(
      (user) =>
        !designationQuery ||
        (user.fullName ?? '').toLowerCase().includes(designationQuery) ||
        user.email.toLowerCase().includes(designationQuery),
    )
    .slice()
    .sort((a, b) => {
      // Most actionable first: users still needing assignment, then newest joined.
      const completeDiff = (isDesignationComplete(a) ? 1 : 0) - (isDesignationComplete(b) ? 1 : 0);
      if (completeDiff !== 0) return completeDiff;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  const designationCountFor = (id: DesignationFilterId) => {
    const filter = designationFilters.find((item) => item.id === id);
    return filter ? allDesignationUsers.filter(filter.matches).length : 0;
  };

  async function refreshOverview() {
    const data = await apiRequest<AdminOverview>('/admin/overview');
    setOverview(data);
    setDesignationDrafts((current) => {
      const next = { ...current };
      data.users.forEach((user) => {
        next[user.id] = {
          apartmentName: current[user.id]?.apartmentName ?? user.apartment ?? '',
          mealPlan: current[user.id]?.mealPlan ?? user.mealPlan ?? '',
          mealStartDate: current[user.id]?.mealStartDate ?? user.mealStartDate ?? user.moveInDate ?? '',
          cleaningPlan: current[user.id]?.cleaningPlan ?? user.cleaningPlan ?? '',
        };
      });
      return next;
    });
  }

  async function loadMaintenance() {
    try {
      setMaintenance(await apiRequest<AdminMaintenance[]>('/admin/maintenance'));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load maintenance.');
    }
  }

  async function loadSupport() {
    try {
      const qs = supportFilter === 'ALL' ? '' : `?status=${supportFilter}`;
      setSupportTickets(await apiRequest<AdminSupportTicket[]>(`/admin/support-tickets${qs}`));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load support tickets.');
    }
  }

  async function updateSupportTicket(id: string, body: { status?: string; adminNote?: string }) {
    try {
      setSupportTickets(await apiRequest<AdminSupportTicket[]>(`/admin/support-tickets/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not update ticket.');
    }
  }

  async function loadPayments() {
    try {
      const qs = paymentsFilter === 'ALL' ? '' : `?status=${paymentsFilter}`;
      setPayments(await apiRequest<AdminPayment[]>(`/admin/payments${qs}`));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load payments.');
    }
  }

  async function replyToTicket(id: string, message: string) {
    setError(null);
    try {
      setSupportTickets(await apiRequest<AdminSupportTicket[]>(`/admin/support-tickets/${id}/reply`, {
        method: 'POST',
        body: JSON.stringify({ message }),
      }));
      setNotice('Reply sent to the member.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not send the reply.');
    }
  }

  async function updatePayment(id: string, body: { status?: string; adminNote?: string }) {
    try {
      setPayments(await apiRequest<AdminPayment[]>(`/admin/payments/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not update payment.');
    }
  }

  async function submitInvoice() {
    if (!invoiceForm) return;
    try {
      setPayments(await apiRequest<AdminPayment[]>('/admin/payments', {
        method: 'POST',
        body: JSON.stringify({
          userId: invoiceForm.userId,
          amountCents: Math.round(Number(invoiceForm.amountCents) * 100),
          description: invoiceForm.description,
          dueDate: invoiceForm.dueDate,
          payUrl: invoiceForm.payUrl,
        }),
      }));
      setInvoiceForm(null);
      setNotice('Invoice created.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not create invoice.');
    }
  }

  async function loadEvents() {
    try {
      setEvents(await apiRequest<AdminEvent[]>('/admin/events'));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load events.');
    }
  }

  /** `datetime-local` needs a local "YYYY-MM-DDTHH:mm", not an ISO/UTC string. */
  function toLocalInput(iso: string | null): string {
    if (!iso) return '';
    const date = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  async function submitEvent() {
    if (!eventForm) return;
    const body = {
      title: eventForm.title,
      description: eventForm.description,
      location: eventForm.location,
      // The value is local wall-clock; toISOString applies the browser offset.
      startsAt: eventForm.startsAt ? new Date(eventForm.startsAt).toISOString() : undefined,
      endsAt: eventForm.endsAt ? new Date(eventForm.endsAt).toISOString() : null,
      capacity: eventForm.capacity === '' ? null : Number(eventForm.capacity),
      published: eventForm.published,
    };
    try {
      const updated = eventForm.id
        ? await apiRequest<AdminEvent[]>(`/admin/events/${eventForm.id}`, { method: 'PATCH', body: JSON.stringify(body) })
        : await apiRequest<AdminEvent[]>('/admin/events', { method: 'POST', body: JSON.stringify(body) });
      setEvents(updated);
      setEventForm(null);
      setNotice(eventForm.id ? 'Event updated.' : 'Event created.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save the event.');
    }
  }

  async function deleteEvent(id: string) {
    if (!window.confirm('Delete this event? RSVPs are removed with it.')) return;
    try {
      setEvents(await apiRequest<AdminEvent[]>(`/admin/events/${id}`, { method: 'DELETE' }));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not delete the event.');
    }
  }

  async function loadNotifications(page = notifPage) {
    try {
      // Server-side: the log only grows, so paging in the browser over a fixed
      // "last 40" would have left everything older permanently unreachable.
      const data = await apiRequest<{ items: AdminNotificationLog[]; total: number }>(
        `/admin/notifications?limit=${NOTIFICATIONS_PER_PAGE}&offset=${page * NOTIFICATIONS_PER_PAGE}`,
      );
      setNotifRecent(data.items);
      setNotifTotal(data.total);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load notifications.');
    }
  }

  async function sendNotification() {
    setNotifSending(true);
    setNotifSentMsg(null);
    setError(null);
    try {
      const result = await apiRequest<{ audience: string; sent: number }>('/admin/notifications', {
        method: 'POST',
        body: JSON.stringify(notifForm),
      });
      setNotifSentMsg(`Sent to ${result.sent} recipient${result.sent === 1 ? '' : 's'}.`);
      setNotifForm((f) => ({ ...f, title: '', message: '', link: '' }));
      // Back to the first page: what you just sent is the newest row, and
      // refreshing page 4 in place would leave you looking for it.
      setNotifPage(0);
      await loadNotifications(0);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not send notification.');
    } finally {
      setNotifSending(false);
    }
  }

  async function reorderResource(id: string, direction: 'up' | 'down') {
    try {
      setResources(await apiRequest<AdminResource[]>(`/admin/resources/${id}/reorder`, {
        method: 'PATCH',
        body: JSON.stringify({ direction }),
      }));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not reorder.');
    }
  }

  async function loadResources() {
    try {
      setResources(await apiRequest<AdminResource[]>('/admin/resources'));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load resources.');
    }
  }

  async function loadVehicles() {
    try {
      const [vs, bs] = await Promise.all([
        apiRequest<AdminVehicle[]>('/admin/vehicles'),
        apiRequest<AdminVehicleBooking[]>('/admin/vehicle-bookings'),
      ]);
      setVehicles(vs);
      setVehicleBookings(bs);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load vehicles.');
    }
  }

  async function saveVehicle() {
    if (!vehicleForm) return;
    setError(null);
    try {
      const path = vehicleForm.id ? `/admin/vehicles/${vehicleForm.id}` : '/admin/vehicles';
      await apiRequest(path, {
        method: vehicleForm.id ? 'PATCH' : 'POST',
        body: JSON.stringify({
          name: vehicleForm.name,
          description: vehicleForm.description,
          active: vehicleForm.active,
          ...(vehicleForm.photoBase64
            ? { photoBase64: vehicleForm.photoBase64, photoFileName: vehicleForm.photoFileName, photoFileType: vehicleForm.photoFileType }
            : {}),
        }),
      });
      setVehicleForm(null);
      await loadVehicles();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save the vehicle.');
    }
  }

  async function deleteVehicle(id: string) {
    if (!confirm('Delete this vehicle? Its bookings will be removed too.')) return;
    setError(null);
    try {
      await apiRequest(`/admin/vehicles/${id}`, { method: 'DELETE' });
      await loadVehicles();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not delete.');
    }
  }

  async function cancelVehicleBooking(id: string) {
    try {
      await apiRequest(`/admin/vehicle-bookings/${id}`, { method: 'DELETE' });
      await loadVehicles();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not cancel booking.');
    }
  }

  useEffect(() => {
    if (adminTab === 'maintenance') void loadMaintenance();
    if (adminTab === 'resources') void loadResources();
    if (adminTab === 'vehicles') void loadVehicles();
    if (adminTab === 'support') void loadSupport();
    if (adminTab === 'payments') void loadPayments();
    if (adminTab === 'notifications') void loadNotifications(notifPage);
    if (adminTab === 'events') void loadEvents();
    if (adminTab === 'settings') void loadMembershipPlans();
    if (adminTab === 'campaigns') void loadCampaigns();
    if (adminTab === 'affiliates') void loadAffiliates();
    if (adminTab === 'guide') void loadGuideLeads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminTab, supportFilter, paymentsFilter, notifPage]);

async function loadGuideLeads() {
    try {
      setGuideLeads(await apiRequest<GuideLead[]>('/admin/guide-requests'));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load guide leads.');
    }
  }

  async function resendGuideKey(lead: GuideLead) {
    setError(null);
    try {
      const result = await apiRequest<{ sent: boolean }>(`/admin/guide-requests/${lead.id}/resend`, { method: 'POST' });
      if (result.sent) setNotice(`Key re-sent to ${lead.email}.`);
      else setError('The email did not go out. Check the mail settings and try again.');
      await loadGuideLeads();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not resend the key.');
    }
  }

  /** The list as a CSV, for a newsletter tool or a spreadsheet. */
  function exportGuideLeads() {
    const header = ['email', 'name', 'site', 'campaign', 'asked', 'opened', 'applied', 'application_status'];
    const rows = guideLeads.map((lead) =>
      [
        lead.email,
        lead.name,
        lead.source ?? 'main',
        lead.campaignCode,
        residenceDay(lead.createdAt),
        residenceDay(lead.openedAt),
        residenceDay(lead.appliedAt),
        lead.applicationStatus,
      ].map(csvCell).join(','),
    );
    const blob = new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `guide-leads-${residenceToday()}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function deleteGuideLead(lead: GuideLead) {
    if (!window.confirm(`Delete ${lead.email} from the guide list? There is no undo.`)) return;
    setError(null);
    try {
      await apiRequest(`/admin/guide-requests/${lead.id}`, { method: 'DELETE' });
      setNotice('Lead deleted.');
      await loadGuideLeads();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not delete that lead.');
    }
  }

  /** Owed goes down only when a payout is recorded here. Super Admin only server-side. */
  async function recordAffiliatePayout(row: AffiliateRow) {
    const suggested = (row.owedCents / 100).toString();
    const amount = window.prompt(`How much did you pay ${row.fullName ?? row.email}? (${row.currency})`, suggested);
    if (amount === null) return;
    const dollars = Number(amount);
    if (!Number.isFinite(dollars) || dollars <= 0) {
      setError('Enter the amount paid.');
      return;
    }
    const note = window.prompt('Note (optional) — e.g. "Wise transfer, 2 referrals"', '') ?? '';
    setError(null);
    try {
      await apiRequest(`/admin/affiliates/${row.id}/payouts`, {
        method: 'POST',
        body: JSON.stringify({ amountCents: Math.round(dollars * 100), note }),
      });
      setNotice(`Recorded ${formatMoney(Math.round(dollars * 100), row.currency)} paid to ${row.fullName ?? row.email}.`);
      await loadAffiliates();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not record the payout.');
    }
  }

  async function undoAffiliatePayout(payoutId: string) {
    if (!window.confirm('Remove this payout? What they are owed goes back up.')) return;
    try {
      await apiRequest(`/admin/affiliates/payouts/${payoutId}`, { method: 'DELETE' });
      setNotice('Payout removed.');
      await loadAffiliates();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not remove the payout.');
    }
  }

  async function loadAffiliates() {
    try {
      setAffiliates(await apiRequest<AffiliateRow[]>('/admin/affiliates'));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load affiliates.');
    }
  }

  async function copyAffiliateLink(row: AffiliateRow) {
    if (!row.inviteLink) return;
    try {
      await navigator.clipboard.writeText(row.inviteLink);
      setCopiedAffiliateId(row.id);
      setTimeout(() => setCopiedAffiliateId(null), 1600);
    } catch {
      window.prompt('Copy this link', row.inviteLink);
    }
  }

  async function loadCampaigns(range = campaignRange) {
    try {
      const params = new URLSearchParams();
      if (range.from) params.set('from', range.from);
      if (range.to) {
        // The API's `to` is exclusive; the picker's is the last day to include.
        const next = new Date(`${range.to}T00:00:00Z`);
        next.setUTCDate(next.getUTCDate() + 1);
        params.set('to', next.toISOString().slice(0, 10));
      }
      const query = params.toString();
      setCampaigns(await apiRequest<CampaignLink[]>(`/admin/campaigns${query ? `?${query}` : ''}`));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load traffic links.');
    }
  }

  async function saveCampaign() {
    if (!campaignForm) return;
    setError(null);
    try {
      await apiRequest('/admin/campaigns', { method: 'POST', body: JSON.stringify(campaignForm) });
      setCampaignForm(null);
      setNotice('Link created.');
      await loadCampaigns();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not create the link.');
    }
  }

  async function setCampaignActive(id: string, active: boolean) {
    setError(null);
    try {
      await apiRequest(`/admin/campaigns/${id}`, { method: 'PATCH', body: JSON.stringify({ active }) });
      setNotice(active ? 'Link is live again.' : 'Link retired — its numbers are kept.');
      await loadCampaigns();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not update the link.');
    }
  }

  async function deleteCampaign(link: CampaignLink) {
    // Deleting takes the history with it, so the confirmation says how much.
    const visits = link.views === 1 ? '1 recorded visit' : `${link.views} recorded visits`;
    if (!window.confirm(`Delete "${link.label}" and ${visits}? Retiring it instead keeps the numbers.`)) return;
    setError(null);
    try {
      await apiRequest(`/admin/campaigns/${link.id}`, { method: 'DELETE' });
      setNotice('Link deleted.');
      await loadCampaigns();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not delete the link.');
    }
  }

  /**
   * Links gathered by channel, with each channel's totals.
   *
   * Grouped case-insensitively: "Linkedin" and "LinkedIn" are one channel, and
   * splitting them would mean comparing halves of the same number. The first
   * spelling seen is the one shown, so an admin sees what they typed.
   */
  const campaignChannels = useMemo(() => {
    const groups = new Map<string, { name: string; links: CampaignLink[]; views: number; people: number; applications: number; paid: number; revenueCents: number }>();
    for (const link of campaigns) {
      const key = link.channel.trim().toLowerCase();
      const group = groups.get(key) ?? { name: link.channel.trim(), links: [], views: 0, people: 0, applications: 0, paid: 0, revenueCents: 0 };
      group.links.push(link);
      group.views += link.views;
      group.people += link.people;
      group.applications += link.applications;
      group.paid += link.paid ?? 0;
      group.revenueCents += link.revenueCents ?? 0;
      groups.set(key, group);
    }
    // Busiest first: the point of the screen is which channel is working.
    return [...groups.values()].sort((a, b) => b.people - a.people || b.views - a.views || a.name.localeCompare(b.name));
  }, [campaigns]);

  /**
   * The channels to render.
   *
   * Falls back to all of them when the selected one no longer exists — retiring
   * the last link in a channel would otherwise leave an empty screen with the
   * tab that caused it already gone.
   */
  const visibleCampaignChannels =
    campaignChannel === 'all'
      ? campaignChannels
      : campaignChannels.filter((group) => group.name === campaignChannel);
  const campaignGroupsToRender = visibleCampaignChannels.length > 0 ? visibleCampaignChannels : campaignChannels;

  /** The address to paste into a post. Built from the site it's served from. */
  function campaignUrl(code: string): string {
    return `${window.location.origin}/?src=${code}`;
  }

  async function copyCampaignUrl(link: CampaignLink) {
    try {
      await navigator.clipboard.writeText(campaignUrl(link.code));
      setCopiedCampaignId(link.id);
      window.setTimeout(() => setCopiedCampaignId((current) => (current === link.id ? null : current)), 2000);
    } catch {
      // Clipboard access can be refused outright; showing the URL is the
      // fallback that always works.
      window.prompt('Copy this link', campaignUrl(link.code));
    }
  }

  async function updateMaintenance(id: string, body: { status?: string; adminNote?: string }) {
    setError(null);
    try {
      await apiRequest(`/admin/maintenance/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
      await loadMaintenance();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not update the request.');
    }
  }

  async function viewMaintenancePhoto(id: string) {
    try {
      const photo = await apiRequest<{ fileType: string; dataBase64: string }>(`/admin/maintenance/${id}/photo`);
      const src = photo.dataBase64.startsWith('data:') ? photo.dataBase64 : `data:${photo.fileType};base64,${photo.dataBase64}`;
      window.open(src, '_blank', 'noopener');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not open the photo.');
    }
  }

  async function saveResource() {
    if (!resourceForm) return;
    setError(null);
    try {
      const path = resourceForm.id ? `/admin/resources/${resourceForm.id}` : '/admin/resources';
      await apiRequest(path, {
        method: resourceForm.id ? 'PATCH' : 'POST',
        body: JSON.stringify({ title: resourceForm.title, category: resourceForm.category, body: resourceForm.body, published: resourceForm.published }),
      });
      setResourceForm(null);
      await loadResources();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save the resource.');
    }
  }

  async function deleteResource(id: string) {
    setError(null);
    try {
      await apiRequest(`/admin/resources/${id}`, { method: 'DELETE' });
      await loadResources();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not delete the resource.');
    }
  }

  /**
   * Every action on an applicant card goes through here, and every one of them
   * emails a real person. Nothing used to stop a second click while the first
   * request was still in flight: both reads saw the same "not approved yet"
   * row, both passed the server's guard, and the applicant got the same email
   * twice. The id is held until the refresh lands, so the buttons on that card
   * stay disabled for the whole round trip.
   */
  async function updateApplication(applicationId: string, path: string, body?: object, success?: string) {
    if (pendingApplicationId) return;
    setPendingApplicationId(applicationId);
    setError(null);
    setNotice(null);
    try {
      await apiRequest(`/admin/applications/${applicationId}/${path}`, {
        method: 'POST',
        body: body ? JSON.stringify(body) : undefined,
      });
      setNotice(success ?? 'Application updated.');
      await refreshOverview();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not update application.');
    } finally {
      setPendingApplicationId(null);
    }
  }

  function toggleApplicantSelected(id: string) {
    setSelectedApplicantIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  async function runBulkAction(path: string, body: object, verb: string) {
    if (selectedApplicantIds.size === 0) return;
    if (!window.confirm(`${verb} ${selectedApplicantIds.size} applicant${selectedApplicantIds.size === 1 ? '' : 's'}?`)) return;
    setIsBulkRunning(true);
    setError(null);
    setNotice(null);
    const ids = Array.from(selectedApplicantIds);
    const results = await Promise.allSettled(
      ids.map((id) =>
        apiRequest(`/admin/applications/${id}/${path}`, {
          method: 'POST',
          body: JSON.stringify(body),
        }),
      ),
    );
    const ok = results.filter((r) => r.status === 'fulfilled').length;
    const failed = results.length - ok;
    setNotice(`${verb} · ${ok} succeeded${failed > 0 ? `, ${failed} failed` : ''}.`);
    setSelectedApplicantIds(new Set());
    setIsBulkRunning(false);
    await refreshOverview();
  }

  /**
   * Delete the application row itself, leaving any account alone.
   *
   * Rejecting is the normal "not a fit" move and keeps the record. This is for
   * the rows that should never have existed — spam, tests, a duplicate — and
   * for freeing an address, because an Application is keyed by email and a
   * leftover one refuses that address forever.
   */
  async function deleteApplication(app: Applicant) {
    if (
      !window.confirm(
        `Delete ${app.fullName}'s application (${app.email})?\n\n` +
          'This removes the application only — their account, if they have one, is untouched. ' +
          'It frees the address so they can apply again. There is no undo.',
      )
    ) {
      return;
    }
    setError(null);
    setNotice(null);
    try {
      await apiRequest(`/admin/applications/${app.id}`, { method: 'DELETE' });
      setNotice(`Application deleted — ${app.email} can apply again.`);
      await refreshOverview();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not delete that application.');
    }
  }

  async function bulkDeleteApplications() {
    const count = selectedApplicantIds.size;
    if (count === 0) return;
    if (
      !window.confirm(
        `Delete ${count} application${count === 1 ? '' : 's'}?\n\n` +
          'Applications only — no accounts are touched. There is no undo.',
      )
    ) {
      return;
    }
    setIsBulkRunning(true);
    setError(null);
    setNotice(null);
    try {
      const result = await apiRequest<{ deleted: number; skipped: number }>('/admin/applications/bulk-delete', {
        method: 'POST',
        body: JSON.stringify({ applicationIds: Array.from(selectedApplicantIds) }),
      });
      setNotice(`Deleted ${result.deleted}${result.skipped > 0 ? `, ${result.skipped} already gone` : ''}.`);
      setSelectedApplicantIds(new Set());
      await refreshOverview();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not delete those applications.');
    } finally {
      setIsBulkRunning(false);
    }
  }

  /**
   * Open the payment dialog, pre-filled with what was sent last time or, the
   * first time, the monthly price of the plan they picked.
   */
  function openPaymentDialog(app: Applicant) {
    const cents = app.paymentAmountCents ?? app.quotedMonthlyCents ?? null;
    setPaymentDialog({ app, link: app.paymentLink ?? '', amount: cents ? String(cents / 100) : '' });
  }

  async function submitPaymentDialog() {
    if (!paymentDialog) return;
    const amountCents = Math.round(Number(paymentDialog.amount) * 100);
    const resend = paymentDialog.app.status === 'PAYMENT_LINK_SENT';
    setPaymentDialog(null);
    await updateApplication(
      paymentDialog.app.id,
      'send-payment-link',
      { paymentLink: paymentDialog.link.trim(), amountCents },
      resend ? 'Payment link re-sent.' : 'Payment link sent.',
    );
  }

  /**
   * Decline, after asking. Two questions because they are two decisions: is
   * this a no, and should the standard decline email go out — the second is a
   * "no" when the admin has already told them personally.
   */
  function declineApplicant(app: Applicant, path: 'first-check' | 'online-meeting-check', success: string) {
    if (!window.confirm(`Decline ${app.fullName}?`)) return;
    const notify = window.confirm(
      `Send ${app.fullName} the decline email?\n\n` +
        'OK — send it (a short, kind note that leaves the door open for a later batch).\n' +
        'Cancel — decline without emailing, because you have already told them.',
    );
    void updateApplication(app.id, path, { approved: false, notify }, notify ? `${success} Decline email sent.` : success);
  }

  // The single relevant next action for an applicant's current stage, plus any
  // contextual secondary actions (reject / resend). Avoids showing all 6 buttons.
  function applicantActions(app: Applicant): { primary: ApplicantAction | null; secondary: ApplicantAction[] } {
    const run = (path: string, body: object | undefined, msg: string) => () => void updateApplication(app.id, path, body, msg);
    const status = app.status;

    if (status === 'SUBMITTED') {
      return {
        primary: { key: 'first', label: 'Approve first check', icon: <Check size={15} />, run: run('first-check', { approved: true }, 'First check approved.') },
        secondary: [
          // Same approval, no email. For when you've already spoken to them
          // yourself and the standard "here is my calendar" note would read as
          // though nobody had noticed the conversation.
          {
            key: 'first-quiet',
            label: 'Already messaged',
            icon: <MessageCircle size={15} />,
            tone: 'ghost',
            hint: 'Move to Conversation without emailing them — use when you have already reached out yourself',
            run: run('first-check', { approved: true, notify: false }, 'Moved to Conversation — no email sent.'),
          },
          { key: 'first-no', label: 'Reject', icon: <X size={15} />, tone: 'danger', run: () => declineApplicant(app, 'first-check', 'Applicant rejected at first check.') },
        ],
      };
    }
    if (status === 'FIRST_APPROVED') {
      // Conversation: approved, and now we're waiting on them to pick a slot.
      // The only stage where the applicant owes us something, so the only one
      // with a nudge. Reject stays last — destructive actions at the bottom.
      const reminded = app.meetingReminderSentAt ? new Date(app.meetingReminderSentAt) : null;
      return {
        primary: { key: 'booked', label: 'Call booked', icon: <CalendarCheck size={15} />, run: run('meeting-scheduled', undefined, 'Moved to Meeting.') },
        secondary: [
          {
            key: 'remind',
            label: reminded ? 'Remind again' : 'Remind',
            icon: <Send size={15} />,
            tone: 'ghost',
            hint: reminded ? `Last reminded ${reminded.toLocaleDateString()}` : 'Send the follow-up email with the booking link',
            run: run('remind-meeting', undefined, 'Reminder sent.'),
          },
          { key: 'meet-no', label: 'Reject', icon: <X size={15} />, tone: 'danger', run: () => declineApplicant(app, 'online-meeting-check', 'Applicant rejected.') },
        ],
      };
    }
    if (status === 'MEETING_SCHEDULED') {
      // Meeting: it's in the diary. Nothing to do until it happens, then say how
      // it went. Reminding is pointless here — they've already booked.
      return {
        primary: { key: 'meet', label: 'Meeting went well', icon: <ShieldCheck size={15} />, run: run('online-meeting-check', { approved: true }, 'Moved to Past meeting.') },
        secondary: [{ key: 'meet-no', label: 'Reject', icon: <X size={15} />, tone: 'danger', run: () => declineApplicant(app, 'online-meeting-check', 'Applicant rejected after the call.') }],
      };
    }
    if (
      (status === 'MEETING_APPROVED' || status === 'APARTMENT_AVAILABLE' || status === 'NO_APARTMENT_AVAILABLE') &&
      app.paymentStatus !== 'PENDING' &&
      app.paymentStatus !== 'SUCCESS'
    ) {
      return {
        primary: { key: 'pay', label: 'Send payment link', icon: <LinkIcon size={15} />, run: () => openPaymentDialog(app) },
        secondary: [{ key: 'meet-no', label: 'Reject', icon: <X size={15} />, tone: 'danger', run: () => declineApplicant(app, 'online-meeting-check', 'Applicant rejected.') }],
      };
    }
    if (status === 'PAYMENT_LINK_SENT') {
      return {
        primary: { key: 'paid', label: 'Confirm payment', icon: <Check size={15} />, run: run('confirm-payment', undefined, 'Payment marked successful.') },
        secondary: [{ key: 'resend-link', label: 'Resend link', icon: <LinkIcon size={15} />, tone: 'ghost', hint: app.paymentAmountCents ? `Last sent for ${formatMoney(app.paymentAmountCents)}` : undefined, run: () => openPaymentDialog(app) }],
      };
    }
    if (status === 'PAYMENT_CONFIRMED') {
      // Applicant already has an account (created during the self-serve apply
      // flow with a password THEY chose). Finish onboarding by activating their
      // membership — no more credential emails, so their password is never
      // silently overwritten.
      return {
        primary: { key: 'activate', label: 'Complete onboarding', icon: <Check size={15} />, run: run('activate', undefined, 'Member activated.') },
        secondary: [],
      };
    }
    if (status === 'CREDENTIALS_SENT') {
      return { primary: null, secondary: [] };
    }
    return { primary: null, secondary: [] };
  }

  function updateDesignationDraft(userId: string, field: keyof DesignationDraft, value: string) {
    setDesignationDrafts((current) => ({
      ...current,
      [userId]: { ...emptyDesignationDraft, ...current[userId], [field]: value },
    }));
  }

  /**
   * Close the row and put back what the server has.
   *
   * Without the reset, a half-changed dropdown would survive the cancel and sit
   * there looking like the saved answer until the page reloads.
   */
  function cancelDesignationEdit(userId: string) {
    const user = overview?.users.find((candidate) => candidate.id === userId);
    setDesignationDrafts((current) => ({
      ...current,
      [userId]: {
        apartmentName: user?.apartment ?? '',
        mealPlan: user?.mealPlan ?? '',
        mealStartDate: user?.mealStartDate ?? user?.moveInDate ?? '',
        cleaningPlan: user?.cleaningPlan ?? '',
      },
    }));
    setEditingDesignationId(null);
  }

  async function saveDesignations(userId: string) {
    const draft = designationDrafts[userId] ?? emptyDesignationDraft;
    setError(null);
    setNotice(null);
    // Match the picked plan name back to its ProsperaSub id from the loaded
    // catalog so the backend can mirror the subscription with a real plan_id.
    const mealPlanId = draft.mealPlan
      ? globalSettings?.mealOptions.find((o) => o.name === draft.mealPlan)?.id ?? ''
      : '';
    const cleaningPlanId = draft.cleaningPlan
      ? globalSettings?.cleaningOptions.find((o) => o.name === draft.cleaningPlan)?.id ?? ''
      : '';
    try {
      await apiRequest(`/admin/users/${userId}/designations`, {
        method: 'POST',
        body: JSON.stringify({ ...draft, mealPlanId, cleaningPlanId }),
      });
      setNotice('Designations saved for user.');
      setEditingDesignationId(null);
      await refreshOverview();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save designations.');
    }
  }

  /** Cents from what the admin typed. Refuses junk rather than saving a 0. */
  function centsFrom(value: string, label: string): number {
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount < 0) throw new Error(`${label} must be a number.`);
    return Math.round(amount * 100);
  }

  async function loadMembershipPlans() {
    try {
      const data = await apiRequest<MembershipPlan[]>('/admin/membership-plans');
      setMembershipPlans(data);
      // Reseed every draft: after a save the server is the truth, and keeping
      // stale text would show the old price next to the new one.
      setPlanDrafts(Object.fromEntries(data.map((plan) => [plan.id, draftFrom(plan)])));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load membership plans.');
    }
  }

  /** Close the row and put back what the server has. */
  function cancelPlanEdit(plan: MembershipPlan) {
    setPlanDrafts((current) => ({ ...current, [plan.id]: draftFrom(plan) }));
    setEditingPlanId(null);
  }

  async function savePlan(id: string) {
    const draft = planDrafts[id];
    if (!draft) return;
    setError(null);
    try {
      await apiRequest(`/admin/membership-plans/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: draft.name,
          description: draft.description,
          priceCents: centsFrom(draft.price, 'Monthly price'),
          shortStayPriceCents: centsFrom(draft.shortStayPrice, 'Short-stay price'),
          occupancy: Number(draft.occupancy),
          active: draft.active,
        }),
      });
      setEditingPlanId(null);
      await loadMembershipPlans();
      setNotice('Plan saved.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save the plan.');
    }
  }

  async function createPlan() {
    if (!newPlan) return;
    setError(null);
    try {
      await apiRequest('/admin/membership-plans', {
        method: 'POST',
        body: JSON.stringify({
          name: newPlan.name,
          description: newPlan.description,
          priceCents: centsFrom(newPlan.price, 'Monthly price'),
          shortStayPriceCents: centsFrom(newPlan.shortStayPrice, 'Short-stay price'),
          occupancy: Number(newPlan.occupancy),
          order: membershipPlans.length,
        }),
      });
      setNewPlan(null);
      await loadMembershipPlans();
      setNotice('Plan added.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not add the plan.');
    }
  }

  async function retirePlan(id: string, name: string) {
    // Not a delete: past applications name the plan they chose, and removing
    // the row would leave that text pointing at nothing.
    if (!window.confirm(`Retire "${name}"? It disappears from the apply form; applications that chose it are untouched.`)) return;
    setError(null);
    try {
      await apiRequest(`/admin/membership-plans/${id}`, { method: 'DELETE' });
      await loadMembershipPlans();
      setNotice('Plan retired.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not retire the plan.');
    }
  }

  /**
   * Refuse to save settings that never loaded. The form starts blank, so a
   * failed load followed by a save sent blanks: "Batch start cleared."
   */
  function settingsReady(): boolean {
    if (globalSettingsLoaded.current) return true;
    setError('Settings did not load, so saving now would overwrite them with blanks. Reload the page and try again.');
    return false;
  }

  /**
   * How many members a global plan change reaches — and if that can't be
   * counted, ask anyway rather than applying it to everyone unseen.
   */
  async function confirmGlobalPlan(kind: 'meal' | 'cleaning'): Promise<boolean> {
    try {
      const preview = await apiRequest<{ meal: { affected: number }; cleaning: { affected: number } }>('/admin/settings/global/affected-members');
      const n = preview[kind].affected;
      return n === 0 || window.confirm(`Apply this ${kind} plan to ${n} active member${n === 1 ? '' : 's'} without a personal plan?`);
    } catch {
      return window.confirm(
        `Could not count who this affects. Apply this ${kind} plan to every active member without a personal plan anyway?`,
      );
    }
  }

  function applyGlobalSettings(data: GlobalSettings) {
    setGlobalSettings(data);
    setGlobalMealPlanId(data.mealPlan?.id ?? '');
    setGlobalCleaningPlanId(data.cleaningPlan?.id ?? '');
    setBatchStartDate(data.batch?.startDate ?? '');
    setBatchLabel(data.batch?.label ?? '');
    setAffiliateReward(data.affiliate ? String(data.affiliate.rewardCents / 100) : '');
    if (data.mealPlan?.id === 'custom') {
      setCustomMealName(data.mealPlan.name);
      setCustomMealPrice(data.mealPlan.weeklyPriceCents != null ? String(data.mealPlan.weeklyPriceCents / 100) : '');
      setCustomMealMeals(data.mealPlan.mealsLabel ?? '');
    }
  }

  async function saveBatch() {
    if (!settingsReady()) return;
    setError(null);
    setGlobalMessage(null);
    setIsSavingBatch(true);
    try {
      const data = await apiRequest<GlobalSettings>('/admin/settings/global/batch', {
        method: 'PUT',
        body: JSON.stringify({ startDate: batchStartDate || undefined, label: batchLabel.trim() || undefined }),
      });
      applyGlobalSettings(data);
      setGlobalMessage(
        data.batch?.startDate ? `Batch start set to ${data.batch.startDate}.` : 'Batch start cleared.',
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save batch start.');
    } finally {
      setIsSavingBatch(false);
    }
  }

  async function saveAffiliateReward() {
    if (!settingsReady()) return;
    const dollars = Number(affiliateReward);
    if (!Number.isFinite(dollars) || dollars <= 0) {
      setError('Enter what one referral pays, in dollars.');
      return;
    }
    setError(null);
    setGlobalMessage(null);
    setIsSavingAffiliate(true);
    try {
      const data = await apiRequest<GlobalSettings>('/admin/settings/global/affiliate-reward', {
        method: 'PUT',
        body: JSON.stringify({ rewardCents: Math.round(dollars * 100) }),
      });
      applyGlobalSettings(data);
      setGlobalMessage(`Affiliates now earn ${formatMoney(data.affiliate.rewardCents, data.affiliate.currency)} per referral.`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save the affiliate reward.');
    } finally {
      setIsSavingAffiliate(false);
    }
  }

  async function saveGlobalMealPlan() {
    setError(null);
    setGlobalMessage(null);
    if (!settingsReady()) return;
    // Dry-run preview: how many active members would inherit this global.
    if (!(await confirmGlobalPlan('meal'))) return;
    setIsSavingGlobal(true);
    try {
      const isCustom = globalMealPlanId === 'custom';
      const priceNumber = Number(customMealPrice);
      const body = isCustom
        ? {
            planId: 'custom',
            custom: {
              name: customMealName.trim(),
              weeklyPriceCents: Number.isFinite(priceNumber) && customMealPrice !== '' ? Math.round(priceNumber * 100) : undefined,
              mealsLabel: customMealMeals.trim() || undefined,
            },
          }
        : { planId: globalMealPlanId || undefined };

      const data = await apiRequest<GlobalSettings>('/admin/settings/global/meal-plan', {
        method: 'PUT',
        body: JSON.stringify(body),
      });
      applyGlobalSettings(data);
      setGlobalMessage(
        data.mealPlan
          ? `Global meal plan set to "${data.mealPlan.name}" — applied to every member.`
          : 'Global meal plan cleared.',
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save global meal plan.');
    } finally {
      setIsSavingGlobal(false);
    }
  }

  async function saveGlobalCleaningPlan() {
    setError(null);
    setGlobalMessage(null);
    if (!settingsReady()) return;
    if (!(await confirmGlobalPlan('cleaning'))) return;
    setIsSavingGlobalCleaning(true);
    try {
      const data = await apiRequest<GlobalSettings>('/admin/settings/global/cleaning-plan', {
        method: 'PUT',
        body: JSON.stringify({ planId: globalCleaningPlanId || undefined }),
      });
      applyGlobalSettings(data);
      setGlobalMessage(
        data.cleaningPlan
          ? `Global cleaning plan set to "${data.cleaningPlan.name}" — applied to every member.`
          : 'Global cleaning plan cleared.',
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save global cleaning plan.');
    } finally {
      setIsSavingGlobalCleaning(false);
    }
  }

  async function updateUserRole(userId: string, role: string) {
    setError(null);
    setNotice(null);
    try {
      await apiRequest(`/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      setNotice('User role updated.');
      await refreshOverview();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not update role.');
    }
  }

  const visibleAffiliates = affiliates.filter(matchesAffiliateFilter(affiliateFilter));

  const currentPage = adminPage ?? 'adminDashboard';
  const inInbox = INBOX_PAGES.includes(currentPage);
  const inSettings = SETTINGS_PAGES.includes(currentPage);
  const attention = (overview?.attention ?? {}) as Record<string, number>;
  const header = inInbox
    ? { title: 'Inbox', description: 'Everything waiting on an admin decision, in one place.' }
    : inSettings
      ? { title: 'Settings', description: 'Community plans, landing batch, and the shared resources members can book.' }
      : currentPage === 'adminNotifications'
        ? { title: 'Notifications', description: 'Announcements to members, and a log of everything the platform has sent.' }
        : currentPage === 'adminDesignations'
          ? { title: 'Designations', description: 'Apartment, meals and cleaning for each member.' }
          : {
              title: 'Overview',
              description: `What needs you today, income, and how applicants move through the pipeline. Signed in as ${roleLabel(currentUserRole ?? 'MEMBER')}.`,
            };

  return (
    <div className="admin-shell">
      <div className="page-stack admin-page">
        {/* No "member home" button here any more — leaving the admin area is the
            shell's job (sidebar and avatar menu), and three buttons doing the
            same thing on one screen just made it unclear which one to use. */}
        <PageHeader title={header.title} description={header.description} />

        {inInbox ? (
          <nav className="tab-row admin-group-tabs" aria-label="Inbox sections">
            {INBOX_TABS.map((tab) => {
              const count = attention[tab.attentionKey] ?? 0;
              return (
                <button
                  key={tab.page}
                  className={currentPage === tab.page ? 'tab-chip tab-chip--active' : 'tab-chip'}
                  onClick={() => setActivePage(tab.page)}
                >
                  {tab.label}
                  {count > 0 ? <strong className="tab-chip__count">{count}</strong> : null}
                </button>
              );
            })}
          </nav>
        ) : null}

        {inSettings ? (
          <nav className="tab-row admin-group-tabs" aria-label="Settings sections">
            {SETTINGS_TABS.map((tab) => (
              <button
                key={tab.page}
                className={currentPage === tab.page ? 'tab-chip tab-chip--active' : 'tab-chip'}
                onClick={() => setActivePage(tab.page)}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        ) : null}

        {isLoading ? <section className="panel"><p>Loading admin data...</p></section> : null}
        {/* Errors stay in the flow: they need reading and often re-reading.
            Confirmations float instead — see Toast at the end of this tree. */}
        {error ? <section className="panel"><p className="form-error">{error}</p></section> : null}

        {adminTab === 'overview' ? (
        <>
        <section className="status-grid admin-metrics" id="admin-overview">
          {metrics.map((metric) => (
            <article className="status-card admin-metric" key={metric.label}>
              <span className="admin-metric__label">{metric.label}</span>
              <strong className="admin-metric__value">{metric.value}</strong>
            </article>
          ))}
        </section>

        {overview?.attention ? (
          <section className="panel attention-panel">
            <div className="admin-panel__head">
              <div>
                <h2>Needs attention</h2>
                <p>
                  {overview.attention.pendingApplications + overview.attention.pendingResidency + overview.attention.openTickets + overview.attention.overduePayments === 0
                    ? 'All clear — nothing waiting on you.'
                    : 'Items waiting on an admin decision.'}
                </p>
              </div>
            </div>
            <div className="attention-grid">
              {[
                { key: 'apps', label: 'Applications to review', count: overview.attention.pendingApplications, go: () => setActivePage('adminApplicants') },
                { key: 'res', label: 'E-Residency proofs', count: overview.attention.pendingResidency, go: () => setActivePage('adminResidency') },
                { key: 'tickets', label: 'Open support tickets', count: overview.attention.openTickets, go: () => setActivePage('adminSupport') },
                { key: 'pay', label: 'Overdue payments', count: overview.attention.overduePayments, go: () => setActivePage('adminPayments') },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`attention-card${item.count > 0 ? ' attention-card--active' : ''}`}
                  onClick={item.go}
                >
                  <strong>{item.count}</strong>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        <section className="panel income-panel">
          <div className="admin-panel__head">
            <div>
              <h2>Income</h2>
              <p>Paid revenue from real payment records in the database.</p>
            </div>
            <div className="income-total">
              <span>All time</span>
              <strong>{formatMoney(overview?.income.allTimeCents ?? 0, overview?.income.currency)}</strong>
            </div>
          </div>
          <div className="income-card-grid">
            {incomeCards.map((card) => (
              <article className="income-card" key={card.label}>
                <span>{card.label}</span>
                <strong>{card.value}</strong>
                <p>{card.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="panel funnel-panel">
          <div className="admin-panel__head">
            <div>
              <h2>Application funnel</h2>
              <p>Live stage status from applications, payment checks, and E-Residency records.</p>
            </div>
            <div className="funnel-summary">
              <span>Apply to approved</span>
              <strong>{conversion}</strong>
            </div>
          </div>

          <div className="funnel-bars" aria-label="Application funnel status">
            <div className="funnel-axis">
              <span>100%</span>
              <span>75%</span>
              <span>50%</span>
              <span>25%</span>
            </div>
            <div className="funnel-bar-grid">
              {funnel.map((stage, index) => {
                const stagePercent = index === 0 ? '100%' : percentOfTotal(stage.count, totalApplications);
                const previous = funnel[index - 1];
                const dropOff = dropOffFromPrevious(stage, previous);
                const height = index === 0 ? 100 : Math.max(12, totalApplications ? (stage.count / totalApplications) * 100 : 0);

                return (
                  <article className={`funnel-bar-stage ${stage.waiting > 0 ? 'funnel-bar-stage--active' : ''}`} key={stage.key}>
                    <div className="funnel-bar-stage__head">
                      <span>{stage.label}</span>
                      <strong>{stage.count}</strong>
                    </div>
                    <div className="funnel-bar-wrap">
                      <div className="funnel-bar" style={{ height: `${height}%` }}>
                        <span className="funnel-bar__stripe" />
                      </div>
                    </div>
                    <div className="funnel-bar-stage__foot">
                      {index > 0 ? (
                        <StatusBadge tone={stage.waiting > 0 ? 'attention' : 'good'}>
                          {stage.waiting > 0 ? `${stage.waiting} waiting` : 'Clear'}
                        </StatusBadge>
                      ) : null}
                      <small>{index === 0 ? 'Everyone who applied' : `${stagePercent} passed, ${dropOff} dropped off`}</small>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
        </>
        ) : null}

        {adminTab === 'applicants' ? (
        <section className="panel admin-panel" id="admin-applicants">
          <div className="admin-panel__head">
            <div>
              <h2>Applicants</h2>
              <p>Follow the pipeline: checks, apartment availability, then payment.</p>
            </div>
            <div className="view-toggle" role="group" aria-label="View mode">
              <button
                className={applicantView === 'board' ? 'view-toggle__btn view-toggle__btn--active' : 'view-toggle__btn'}
                onClick={() => setApplicantView('board')}
              >
                Board
              </button>
              <button
                className={applicantView === 'list' ? 'view-toggle__btn view-toggle__btn--active' : 'view-toggle__btn'}
                onClick={() => setApplicantView('list')}
              >
                List
              </button>
            </div>
          </div>

          <div className="designation-toolbar">
            <div className="designation-search">
              <Search size={16} />
              <input
                value={applicantSearch}
                onChange={(event) => setApplicantSearch(event.target.value)}
                placeholder="Search applicants by name or email…"
                aria-label="Search applicants"
              />
            </div>
            {applicantView === 'list' ? (
              <div className="designation-filter-bar" role="group" aria-label="Applicant filters">
                {applicantFilters.map((filter) => (
                  <button
                    className={applicantFilter === filter.id ? 'designation-filter designation-filter--active' : 'designation-filter'}
                    key={filter.id}
                    onClick={() => setApplicantFilter(filter.id)}
                  >
                    <span>{filter.label}</span>
                    <strong>{applicantCountFor(filter.id)}</strong>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {applicantView === 'board' ? (
            <div className="pipeline-board" ref={pipelineBoardRef}>
              {PIPELINE_COLUMNS.map((column) => {
                const cards = filteredApplicants.filter(
                  (app) => pipelineStage(app.status, app.apartmentAvailable) === column.stage,
                );
                return (
                  <div className="pipeline-col" key={column.stage}>
                    <div className="pipeline-col__head">
                      <span>{column.title}</span>
                      <strong>{cards.length}</strong>
                    </div>
                    <div className="pipeline-col__cards">
                      {cards.length === 0 ? <p className="pipeline-empty">—</p> : null}
                      {cards.map((app) => {
                        const actions = applicantActions(app);
                        // Any action in flight locks the whole board: the
                        // refresh afterwards restacks every card, so letting a
                        // second card be clicked mid-flight is how you act on a
                        // row that has already moved.
                        const isApplicantBusy = pendingApplicationId !== null;
                        return (
                          <article className="pipeline-card" key={app.id}>
                            <strong className="pipeline-card__name">{app.fullName}</strong>
                            <span className="pipeline-card__email">{app.email}</span>
                            <div className="pipeline-card__badges">
                              <StatusBadge tone={toneForStatus(app.status)}>{app.status}</StatusBadge>
                            </div>
                            {/* Above the internal note on purpose: you read what
                                they wrote, then write down what you think. */}
                            <ApplicantAnswers
                              application={app}
                              open={expandedApplicantId === app.id}
                              onToggle={() => setExpandedApplicantId(expandedApplicantId === app.id ? null : app.id)}
                            />
                            <textarea
                              className="pipeline-card__note"
                              defaultValue={app.adminNote ?? ''}
                              placeholder="Internal note…"
                              rows={2}
                              onBlur={(event) => {
                                const value = event.target.value;
                                if (value !== (app.adminNote ?? '')) void updateApplication(app.id, 'note', { note: value }, 'Note saved.');
                              }}
                            />
                            {/* Primary first: these stack in a narrow column, and
                                leading with "Reject" would put the destructive
                                option above the one that moves the pipeline
                                along. The list view has its own markup and is
                                unaffected. */}
                            {/* Always rendered now: Delete is here whatever the
                                stage, including the onboarded cards that have
                                no pipeline actions left at all. */}
                            <div className="pipeline-card__actions">
                              {actions.primary ? (
                                <button className="primary-button compact-button" disabled={isApplicantBusy} onClick={actions.primary.run}>
                                  {actions.primary.icon}
                                  {actions.primary.label}
                                </button>
                              ) : null}
                              {actions.secondary.map((action) => (
                                <button
                                  key={action.key}
                                  className={action.tone === 'danger' ? 'compact-button applicant-action--danger' : 'ghost-button compact-button'}
                                  title={action.hint}
                                  disabled={isApplicantBusy}
                                  onClick={action.run}
                                >
                                  {action.icon}
                                  {action.label}
                                </button>
                              ))}
                              <button
                                className="pipeline-card__delete"
                                title="Delete this application. The account, if any, is untouched."
                                disabled={isApplicantBusy}
                                onClick={() => void deleteApplication(app)}
                              >
                                <Trash2 size={15} />
                                Delete
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
          <>
          {selectedApplicantIds.size > 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', marginBottom: 12, background: 'rgba(234, 84, 4, 0.06)', border: '1px solid rgba(234, 84, 4, 0.28)', borderRadius: 12 }}>
              <strong style={{ fontSize: '0.9rem' }}>{selectedApplicantIds.size} selected</strong>
              <button className="primary-button compact-button" disabled={isBulkRunning} onClick={() => void runBulkAction('first-check', { approved: true }, 'Approve first check')}>
                Approve first check
              </button>
              <button className="ghost-button compact-button" disabled={isBulkRunning} onClick={() => void runBulkAction('first-check', { approved: false }, 'Reject at first check')}>
                Reject first check
              </button>
              <button className="ghost-button compact-button" disabled={isBulkRunning} onClick={() => void runBulkAction('online-meeting-check', { approved: true }, 'Approve meeting')}>
                Approve meeting
              </button>
              <button className="compact-button applicant-action--danger" disabled={isBulkRunning} onClick={() => void bulkDeleteApplications()}>
                Delete
              </button>
              <button className="text-button" onClick={() => setSelectedApplicantIds(new Set())} style={{ marginLeft: 'auto' }}>
                Clear
              </button>
            </div>
          ) : null}
          <div className="applicant-list">
            {allApplicants.length === 0 ? (
              <div className="empty-state">No applications in the database yet.</div>
            ) : null}
            {allApplicants.length > 0 && filteredApplicants.length === 0 ? (
              <div className="empty-state">No applicants match this search or filter.</div>
            ) : null}
            {pagedApplicants.map((application) => {
              const stageIndex = applicantStageIndex(application.status, application.apartmentAvailable);
              const rejected = stageIndex === -1;
              const onboarded = stageIndex >= APPLICANT_STAGES.length;
              const actions = applicantActions(application);
              const meta = [application.phone, application.referralCode ? `ref ${application.referralCode}` : null].filter(Boolean).join(' · ');

              return (
                <article className="applicant-card" key={application.id}>
                  <div className="applicant-card__top">
                    <div className="applicant-card__id" style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                      <input
                        type="checkbox"
                        checked={selectedApplicantIds.has(application.id)}
                        onChange={() => toggleApplicantSelected(application.id)}
                        aria-label={`Select ${application.fullName}`}
                        style={{ marginTop: 4 }}
                      />
                      <div>
                        <strong>{application.fullName}</strong>
                        <span style={{ display: 'block' }}>{application.email}</span>
                        {meta ? <small>{meta}</small> : null}
                        <ApplicantFacts application={application} />
                      </div>
                    </div>
                    <div className="applicant-card__status">
                      <StatusBadge tone={toneForStatus(application.status)}>{application.status}</StatusBadge>
                      <StatusBadge tone={toneForStatus(application.paymentStatus)}>{application.paymentStatus}</StatusBadge>
                    </div>
                  </div>

                  {rejected ? (
                    <div className="applicant-stepper applicant-stepper--rejected">
                      {nextStepFor(application.status, application.apartmentAvailable, application.paymentStatus)}
                    </div>
                  ) : (
                    <ol className="applicant-stepper">
                      {APPLICANT_STAGES.map((stage, index) => {
                        const state = index < stageIndex ? 'done' : index === stageIndex ? 'active' : 'todo';
                        return (
                          <li className={`applicant-step applicant-step--${state}`} key={stage} title={stage}>
                            <span className="applicant-step__dot">{index < stageIndex ? <Check size={12} /> : index + 1}</span>
                            <span className="applicant-step__label">{stage}</span>
                          </li>
                        );
                      })}
                    </ol>
                  )}

                  {/* What they actually wrote. It was already coming down in the
                      payload and had nowhere to be read — deciding on someone
                      meant approving them off a name and an email. */}
                  <ApplicantAnswers
                    application={application}
                    open={expandedApplicantId === application.id}
                    onToggle={() =>
                      setExpandedApplicantId(expandedApplicantId === application.id ? null : application.id)
                    }
                  />

                  <div className="applicant-card__footer">
                    <span className="applicant-card__next">
                      {onboarded
                        ? 'Onboarded — membership is active'
                        : `Next step: ${nextStepFor(application.status, application.apartmentAvailable, application.paymentStatus)}`}
                    </span>
                    <div className="applicant-card__actions">
                      {/* Outside the stage actions on purpose: those change
                          with the pipeline, this has to be reachable at any
                          stage — including the ones with no actions at all. */}
                      <button
                        className="compact-button applicant-action applicant-action--danger"
                        title="Delete this application. The account, if any, is untouched."
                        disabled={pendingApplicationId !== null}
                        onClick={() => void deleteApplication(application)}
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                      {actions.secondary.map((action) => (
                        <button
                          className={action.tone === 'danger' ? 'compact-button applicant-action applicant-action--danger' : 'ghost-button compact-button'}
                          key={action.key}
                          title={action.hint}
                          disabled={pendingApplicationId !== null}
                          onClick={action.run}
                        >
                          {action.icon}
                          {action.label}
                        </button>
                      ))}
                      {actions.primary ? (
                        <button className="primary-button compact-button applicant-action--primary" disabled={pendingApplicationId !== null} onClick={actions.primary.run}>
                          {actions.primary.icon}
                          {actions.primary.label}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {applicantPageCount > 1 ? (
            <div className="pagination">
              <button
                className="ghost-button compact-button"
                disabled={safeApplicantPage === 0}
                onClick={() => setApplicantPage((page) => Math.max(0, page - 1))}
              >
                Previous
              </button>
              <span className="pagination__info">
                Page {safeApplicantPage + 1} of {applicantPageCount} · {filteredApplicants.length} applicant{filteredApplicants.length === 1 ? '' : 's'}
              </span>
              <button
                className="ghost-button compact-button"
                disabled={safeApplicantPage >= applicantPageCount - 1}
                onClick={() => setApplicantPage((page) => Math.min(applicantPageCount - 1, page + 1))}
              >
                Next
              </button>
            </div>
          ) : null}
          </>
          )}
        </section>
        ) : null}

        {adminTab === 'maintenance' ? (() => {
          const q = maintenanceSearch.trim().toLowerCase();
          const filtered = maintenance
            .filter((m) => maintenanceFilter === 'ALL' || m.status === maintenanceFilter)
            .filter((m) => !q || m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q) || m.requesterEmail.toLowerCase().includes(q));
          return (
        <section className="panel admin-panel">
          <div className="admin-panel__head">
            <div>
              <h2>Maintenance queue</h2>
              <p>Member-reported unit issues. Update status to keep members informed.</p>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <input placeholder="Search…" value={maintenanceSearch} onChange={(event) => setMaintenanceSearch(event.target.value)} style={{ minWidth: 180 }} />
              <div className="tab-row">
                {(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'ALL'] as const).map((f) => (
                  <button key={f} className={maintenanceFilter === f ? 'tab-chip tab-chip--active' : 'tab-chip'} onClick={() => setMaintenanceFilter(f)}>
                    {f === 'IN_PROGRESS' ? 'In progress' : f[0] + f.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="maintenance-admin-list">
            {filtered.length === 0 ? <div className="empty-state">No maintenance requests in this view.</div> : null}
            {filtered.map((m) => (
              <article className="maintenance-admin-card" key={m.id}>
                <div className="maintenance-admin-card__top">
                  <div>
                    <strong>{m.title}</strong>
                    <span>{m.category} · {m.requesterName} ({m.requesterEmail}) · {new Date(m.createdAt).toLocaleDateString()}</span>
                  </div>
                  <StatusBadge tone={m.status === 'RESOLVED' ? 'good' : m.status === 'IN_PROGRESS' ? 'attention' : 'neutral'}>{m.status}</StatusBadge>
                </div>
                <p className="maintenance-admin-card__desc">{m.description}</p>
                <div className="maintenance-admin-card__row">
                  <select value={m.status} onChange={(event) => void updateMaintenance(m.id, { status: event.target.value })}>
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                  <input
                    defaultValue={m.adminNote ?? ''}
                    placeholder="Note to member…"
                    onBlur={(event) => { if (event.target.value !== (m.adminNote ?? '')) void updateMaintenance(m.id, { adminNote: event.target.value }); }}
                  />
                  {m.hasPhoto ? <button className="ghost-button compact-button" onClick={() => void viewMaintenancePhoto(m.id)}>View photo</button> : null}
                </div>
              </article>
            ))}
          </div>
        </section>
          );
        })() : null}

        {adminTab === 'support' ? (
        <section className="panel admin-panel">
          <div className="admin-panel__head">
            <div>
              <h2>Support tickets</h2>
              <p>Requests members submitted through Contact support. Update status to close the loop.</p>
            </div>
            <div className="tab-row">
              {(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'ALL'] as const).map((filter) => (
                <button
                  key={filter}
                  className={supportFilter === filter ? 'tab-chip tab-chip--active' : 'tab-chip'}
                  onClick={() => setSupportFilter(filter)}
                >
                  {filter === 'IN_PROGRESS' ? 'In progress' : filter[0] + filter.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="maintenance-admin-list">
            {supportTickets.length === 0 ? <div className="empty-state">No tickets in this view.</div> : null}
            {supportTickets.map((t) => (
              <article className="maintenance-admin-card" key={t.id}>
                <div className="maintenance-admin-card__top">
                  <div>
                    <strong>{t.subject}</strong>
                    <span>{(t.fullName ?? t.email)} · {t.email} · {new Date(t.createdAt).toLocaleDateString()}</span>
                  </div>
                  <StatusBadge tone={t.status === 'RESOLVED' ? 'good' : t.status === 'IN_PROGRESS' ? 'attention' : 'neutral'}>{t.status}</StatusBadge>
                </div>
                <div className="ticket-thread">
                  {(t.messages ?? [{ id: t.id, author: 'MEMBER', body: t.message, createdAt: t.createdAt }]).map((entry) => (
                    <div key={entry.id} className={entry.author === 'ADMIN' ? 'ticket-message ticket-message--admin' : 'ticket-message'}>
                      <span>{entry.author === 'ADMIN' ? 'You' : (t.fullName ?? t.email)}</span>
                      <p>{entry.body}</p>
                    </div>
                  ))}
                </div>
                {/* The reply the member receives. The note beside it stays
                    internal — that field used to be the only place an answer
                    could go, and nothing ever showed it to them. */}
                <form
                  className="ticket-reply"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const input = event.currentTarget.elements.namedItem('reply') as HTMLInputElement;
                    if (!input.value.trim()) return;
                    void replyToTicket(t.id, input.value).then(() => { input.value = ''; });
                  }}
                >
                  <input name="reply" placeholder="Reply to the member…" aria-label={`Reply to ${t.subject}`} />
                  <button className="primary-button compact-button" type="submit">Send reply</button>
                </form>
                <div className="maintenance-admin-card__row">
                  <select value={t.status} onChange={(event) => void updateSupportTicket(t.id, { status: event.target.value })}>
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                  <input
                    defaultValue={t.adminNote ?? ''}
                    placeholder="Internal note (not sent)…"
                    onBlur={(event) => { if (event.target.value !== (t.adminNote ?? '')) void updateSupportTicket(t.id, { adminNote: event.target.value }); }}
                  />
                </div>
              </article>
            ))}
          </div>
        </section>
        ) : null}

        {adminTab === 'payments' ? (
        <section className="panel admin-panel">
          <div className="admin-panel__head">
            <div>
              <h2>Payments</h2>
              <p>Dues and one-off charges. Mark paid when a manual/off-platform payment lands.</p>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <div className="tab-row">
                {(['OVERDUE', 'DUE', 'PAID', 'ALL'] as const).map((filter) => (
                  <button
                    key={filter}
                    className={paymentsFilter === filter ? 'tab-chip tab-chip--active' : 'tab-chip'}
                    onClick={() => setPaymentsFilter(filter)}
                  >
                    {filter[0] + filter.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
              <button className="primary-button compact-button" onClick={() => setInvoiceForm({ userId: '', amountCents: '', description: '', dueDate: residenceToday(), payUrl: '' })}>
                + New invoice
              </button>
            </div>
          </div>
          <div className="maintenance-admin-list">
            {payments.length === 0 ? <div className="empty-state">No payments in this view.</div> : null}
            {payments.map((p) => (
              <article className="maintenance-admin-card" key={p.id}>
                <div className="maintenance-admin-card__top">
                  <div>
                    <strong>{formatMoney(p.amountCents, p.currency)} · {p.description}</strong>
                    {/* Due date is a calendar day (UTC midnight); paidAt is a
                        real timestamp, so it stays local. */}
                    <span>{(p.fullName ?? p.email)} · {p.email} · due {formatCalendarDay(p.dueDate)}{p.paidAt ? ` · paid ${new Date(p.paidAt).toLocaleDateString()}` : ''}</span>
                  </div>
                  <StatusBadge tone={p.status === 'PAID' ? 'good' : p.status === 'OVERDUE' ? 'danger' : p.status === 'CANCELLED' ? 'neutral' : 'attention'}>{p.status}</StatusBadge>
                </div>
                <div className="maintenance-admin-card__row">
                  <select value={p.status} onChange={(event) => void updatePayment(p.id, { status: event.target.value })}>
                    <option value="DUE">Due</option>
                    <option value="OVERDUE">Overdue</option>
                    <option value="PAID">Paid</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                  <input
                    defaultValue={p.adminNote ?? ''}
                    placeholder="Note (payment ref, waived, …)"
                    onBlur={(event) => { if (event.target.value !== (p.adminNote ?? '')) void updatePayment(p.id, { adminNote: event.target.value }); }}
                  />
                  {p.status !== 'PAID' ? (
                    <button className="primary-button compact-button" onClick={() => void updatePayment(p.id, { status: 'PAID' })}>
                      Mark paid
                    </button>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>
        ) : null}

        {/* Units keeps its own page component — rendered inline as a Settings
            sub-tab so the sidebar stays at six entries. */}
        {adminTab === 'units' ? <Units embedded /> : null}

        {adminTab === 'notifications' ? (
        <>
          <section className="panel admin-panel">
            <div className="admin-panel__head">
              <div>
                <h2>Compose notification</h2>
                <p>Send an announcement to all members or a direct notice to a specific one.</p>
              </div>
            </div>
            <form
              onSubmit={(event) => { event.preventDefault(); void sendNotification(); }}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div className="form-grid">
                <label>
                  Audience
                  <select value={notifForm.audience} onChange={(event) => setNotifForm({ ...notifForm, audience: event.target.value as 'member' | 'all-members' })}>
                    <option value="all-members">All members</option>
                    <option value="member">One member</option>
                  </select>
                </label>
                <label>
                  Type
                  <select value={notifForm.type} onChange={(event) => setNotifForm({ ...notifForm, type: event.target.value as 'info' | 'success' | 'warning' })}>
                    <option value="info">Info</option>
                    <option value="success">Success</option>
                    <option value="warning">Warning</option>
                  </select>
                </label>
              </div>
              {notifForm.audience === 'member' ? (
                <label>
                  Member
                  <select value={notifForm.userId} onChange={(event) => setNotifForm({ ...notifForm, userId: event.target.value })} required>
                    <option value="">— pick a member —</option>
                    {(overview?.users ?? []).map((u) => (
                      <option key={u.id} value={u.id}>{u.fullName ?? u.email} · {u.email}</option>
                    ))}
                  </select>
                </label>
              ) : null}
              <label>
                Title
                <input value={notifForm.title} onChange={(event) => setNotifForm({ ...notifForm, title: event.target.value })} required placeholder="e.g. Water shutoff Friday" />
              </label>
              <label>
                Message (optional)
                <textarea value={notifForm.message} onChange={(event) => setNotifForm({ ...notifForm, message: event.target.value })} rows={3} placeholder="A short body — 1-2 sentences." />
              </label>
              <label>
                Link (optional)
                <input value={notifForm.link} onChange={(event) => setNotifForm({ ...notifForm, link: event.target.value })} placeholder="/account or full URL" />
              </label>
              {notifSentMsg ? <p className="form-success">{notifSentMsg}</p> : null}
              <button className="primary-button" type="submit" disabled={notifSending || !notifForm.title.trim() || (notifForm.audience === 'member' && !notifForm.userId)}>
                {notifSending ? 'Sending…' : 'Send'}
              </button>
            </form>
          </section>

          <section className="panel admin-panel">
            <div className="admin-panel__head">
              <div>
                <h2>Recent notifications</h2>
                <p>Everything sent, newest first: automatic and written by an admin.</p>
              </div>
            </div>
            <div className="maintenance-admin-list">
              {notifRecent.length === 0 ? <div className="empty-state">No notifications yet.</div> : null}
              {groupNotificationSends(notifRecent).map((n) => {
                const many = n.recipients.length > 1;
                const read = n.recipients.filter((r) => r.readAt).length;
                return (
                  <article className="maintenance-admin-card" key={n.id}>
                    <div className="maintenance-admin-card__top">
                      <div>
                        <strong>{n.title}</strong>
                        <span>
                          {many ? `To ${n.recipients.length} members` : `To ${n.recipient} (${n.recipientEmail})`}
                          {' · '}{formatSentAt(n.createdAt)}
                          {' · '}{many ? `${read} of ${n.recipients.length} read` : n.readAt ? 'read' : 'unread'}
                        </span>
                      </div>
                      <StatusBadge tone={n.type === 'success' ? 'good' : n.type === 'warning' ? 'attention' : 'neutral'}>{NOTIFICATION_TYPE_LABEL[n.type] ?? n.type}</StatusBadge>
                    </div>
                    {n.body ? <p className="maintenance-admin-card__desc">{n.body}</p> : null}
                    {n.link ? <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Opens {n.link}</p> : null}
                  </article>
                );
              })}
            </div>

            {notifPageCount > 1 ? (
              <div className="pagination">
                <button
                  className="ghost-button compact-button"
                  disabled={notifPage === 0}
                  onClick={() => setNotifPage((page) => Math.max(0, page - 1))}
                >
                  Previous
                </button>
                <span className="pagination__info">
                  Page {notifPage + 1} of {notifPageCount} · {notifTotal} notification{notifTotal === 1 ? '' : 's'}
                </span>
                <button
                  className="ghost-button compact-button"
                  disabled={notifPage >= notifPageCount - 1}
                  onClick={() => setNotifPage((page) => Math.min(notifPageCount - 1, page + 1))}
                >
                  Next
                </button>
              </div>
            ) : null}
          </section>
        </>
        ) : null}

        {adminTab === 'resources' ? (() => {
          const q = resourcesSearch.trim().toLowerCase();
          const categories = ['ALL', ...Array.from(new Set(resources.map((r) => r.category))).sort()];
          const filteredResources = resources
            .filter((r) => resourcesFilter === 'ALL' || r.category === resourcesFilter)
            .filter((r) => !q || r.title.toLowerCase().includes(q) || r.category.toLowerCase().includes(q));
          return (
        <section className="panel admin-panel">
          <div className="admin-panel__head">
            <div>
              <h2>Resources</h2>
              <p>Guides shown to members in the Resource Hub. Supports ## headings, - bullets, **bold**, and [links](https://…).</p>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <input placeholder="Search…" value={resourcesSearch} onChange={(event) => setResourcesSearch(event.target.value)} style={{ minWidth: 180 }} />
              {categories.length > 1 ? (
                <div className="tab-row">
                  {categories.map((c) => (
                    <button key={c} className={resourcesFilter === c ? 'tab-chip tab-chip--active' : 'tab-chip'} onClick={() => setResourcesFilter(c)}>{c}</button>
                  ))}
                </div>
              ) : null}
              <button className="primary-button compact-button" onClick={() => setResourceForm({ title: '', category: 'General', body: '', published: true })}>New article</button>
            </div>
          </div>
          <div className="resource-admin-list">
            {filteredResources.length === 0 ? <div className="empty-state">No resources in this view.</div> : null}
            {filteredResources.map((r) => (
              <div className="resource-admin-row" key={r.id}>
                <div className="resource-admin-row__id">
                  <strong>{r.title}</strong>
                  <span>{r.category}{r.published ? '' : ' · draft'}</span>
                </div>
                <div className="resource-admin-row__actions">
                  <button className="ghost-button compact-button" title="Move up" onClick={() => void reorderResource(r.id, 'up')}>↑</button>
                  <button className="ghost-button compact-button" title="Move down" onClick={() => void reorderResource(r.id, 'down')}>↓</button>
                  <button className="ghost-button compact-button" onClick={() => setResourceForm({ id: r.id, title: r.title, category: r.category, body: r.body, published: r.published })}>Edit</button>
                  <button className="compact-button applicant-action--danger" onClick={() => void deleteResource(r.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </section>
          );
        })() : null}

        {adminTab === 'campaigns' ? (
        <section className="panel admin-panel" id="admin-campaigns">
          <div className="admin-panel__head">
            <div>
              <h2>Traffic</h2>
              <p>A link per channel, so you can see which ones actually bring people — and which of those people apply.</p>
            </div>
            {!campaignForm ? (
              <button className="primary-button compact-button" onClick={() => setCampaignForm({ label: '', channel: '', code: '' })}>
                New link
              </button>
            ) : null}
          </div>

          {campaignForm ? (
            <div className="campaign-form">
              <div className="campaign-form__fields">
                <label>
                  Name
                  <input
                    value={campaignForm.label}
                    onChange={(event) => setCampaignForm({ ...campaignForm, label: event.target.value })}
                    placeholder="Launch thread"
                    autoFocus
                  />
                </label>
                <label>
                  Channel
                  <input
                    value={campaignForm.channel}
                    onChange={(event) => setCampaignForm({ ...campaignForm, channel: event.target.value })}
                    placeholder="Twitter"
                  />
                </label>
                <label>
                  Code <span className="campaign-form__optional">optional</span>
                  <input
                    value={campaignForm.code}
                    onChange={(event) => setCampaignForm({ ...campaignForm, code: event.target.value })}
                    placeholder="from the name"
                  />
                </label>
              </div>
              <p className="campaign-form__hint">
                The code is what appears in the link and can never be changed afterwards — it will already be printed in
                whatever you posted.
              </p>
              <div className="campaign-form__actions">
                <button className="ghost-button compact-button" onClick={() => setCampaignForm(null)}>Cancel</button>
                <button className="primary-button compact-button" onClick={() => void saveCampaign()}>Create link</button>
              </div>
            </div>
          ) : null}

          {campaigns.length === 0 && !campaignForm ? (
            <div className="empty-state">No links yet. Make one per channel you post on, and the numbers start here.</div>
          ) : null}

          {/* One tab per channel. A flat list stops being readable at about a
              dozen links, and the comparison an admin came for is between
              channels anyway — so the tabs carry each channel's totals. */}
          <form
            className="form-grid"
            style={{ alignItems: 'end', marginBottom: 12 }}
            onSubmit={(event) => { event.preventDefault(); void loadCampaigns(); }}
          >
            <label>From<input type="date" value={campaignRange.from} onChange={(event) => setCampaignRange({ ...campaignRange, from: event.target.value })} /></label>
            <label>To<input type="date" value={campaignRange.to} onChange={(event) => setCampaignRange({ ...campaignRange, to: event.target.value })} /></label>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="compact-button" type="submit">Apply dates</button>
              {campaignRange.from || campaignRange.to ? (
                <button
                  className="ghost-button compact-button"
                  type="button"
                  onClick={() => {
                    const allTime = { from: '', to: '' };
                    setCampaignRange(allTime);
                    void loadCampaigns(allTime);
                  }}
                >
                  All time
                </button>
              ) : null}
            </div>
          </form>

          {campaigns.length > 0 ? (
            <div className="designation-filter-bar campaign-tabs" role="group" aria-label="Traffic channels">
              <button
                className={campaignChannel === 'all' ? 'designation-filter designation-filter--active' : 'designation-filter'}
                onClick={() => setCampaignChannel('all')}
              >
                <span>All channels</span>
                <strong>{campaigns.length}</strong>
              </button>
              {campaignChannels.map((group) => (
                <button
                  key={group.name}
                  className={campaignChannel === group.name ? 'designation-filter designation-filter--active' : 'designation-filter'}
                  onClick={() => setCampaignChannel(group.name)}
                >
                  <span>{group.name}</span>
                  <strong>{group.links.length}</strong>
                </button>
              ))}
            </div>
          ) : null}

          {campaignGroupsToRender.map((group) => (
              <section className="campaign-group" key={group.name}>
                <header className="campaign-group__head">
                  <h3>{group.name}</h3>
                  {/* The channel's own totals, so the comparison doesn't have
                      to be done by adding rows up in your head. */}
                  <div className="campaign-group__totals">
                    <span>{group.views} views</span>
                    <span>{group.people} people</span>
                    <span>{group.applications} applied</span>
                    <span>{group.paid} paid</span>
                    {group.revenueCents ? <span>{formatMoney(group.revenueCents)}</span> : null}
                  </div>
                </header>
                {group.links.map((link) => (
            <article className={link.active ? 'campaign-row' : 'campaign-row campaign-row--retired'} key={link.id}>
              <div className="campaign-row__main">
                <div className="campaign-row__id">
                  <strong>{link.label}</strong>
                  {!link.active ? <StatusBadge tone="neutral">Retired</StatusBadge> : null}
                </div>
                <button className="campaign-row__url" onClick={() => void copyCampaignUrl(link)} title="Copy this link">
                  {campaignUrl(link.code)}
                  <span className="campaign-row__copy">{copiedCampaignId === link.id ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="campaign-row__stats">
                <div>
                  <span>Views</span>
                  <strong>{link.views}</strong>
                </div>
                <div>
                  {/* Distinct browsers, not arrivals — one person reading it
                      four times is one person. */}
                  <span>People</span>
                  <strong>{link.people}</strong>
                </div>
                {link.guideLeads ? (
                  <div>
                    <span>Guide</span>
                    <strong>{link.guideLeads}</strong>
                  </div>
                ) : null}
                <div>
                  <span>Applied</span>
                  <strong>{link.applications}</strong>
                </div>
                <div>
                  <span>Rate</span>
                  <strong>{link.conversionRate}%</strong>
                </div>
                {/* Past the application: what the link's applicants became. */}
                <div>
                  <span>1st check</span>
                  <strong>{link.firstCheck ?? 0}</strong>
                </div>
                <div>
                  <span>Calls</span>
                  <strong>{link.calls ?? 0}</strong>
                </div>
                <div>
                  <span>Paid</span>
                  <strong>{link.paid ?? 0}</strong>
                </div>
                {link.revenueCents ? (
                  <div>
                    <span>Revenue</span>
                    <strong>{formatMoney(link.revenueCents)}</strong>
                  </div>
                ) : null}
              </div>

              <div className="campaign-row__actions">
                <button className="ghost-button compact-button" onClick={() => void setCampaignActive(link.id, !link.active)}>
                  {link.active ? 'Retire' : 'Reactivate'}
                </button>
                <button className="compact-button applicant-action--danger" onClick={() => void deleteCampaign(link)}>
                  Delete
                </button>
              </div>
            </article>
                ))}
              </section>
            ))}
        </section>
        ) : null}

        {adminTab === 'guide' ? (
        <section className="panel admin-panel" id="admin-guide">
          <div className="admin-panel__head">
            <div>
              <h2>Guide leads</h2>
              <p>
                People who asked for the guide on buildersnode.com/guide or ca.buildersnode.com. They gave an address to
                read something; the ones who went on to apply are marked.
              </p>
            </div>
            {guideLeads.length > 0 ? (
              <button className="compact-button" onClick={exportGuideLeads}>Export CSV</button>
            ) : null}
          </div>

          <p className="global-settings__current">
            Nothing to set up here. Each reader is emailed a key of their own the moment they ask, and gets two short
            follow-ups (day 2 and day 6) unless they apply first. People opening the guide with the shared code
            BN-GUIDE-2026 don&apos;t appear here — they never gave an address.
          </p>

          {guideLeads.length === 0 ? (
            <div className="empty-state">No requests yet.</div>
          ) : null}

          {guideLeads.length > 0 ? (
            <div className="units-table-wrap">
              <table className="units-table">
                <thead>
                  <tr>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Asked</th>
                    <th>Key</th>
                    <th>From</th>
                    <th>Follow-ups</th>
                    <th>Applied</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {guideLeads.map((lead) => (
                    <tr key={lead.id}>
                      <td>
                        <a href={`mailto:${lead.email}`}>{lead.email}</a>
                        {lead.name && lead.name !== lead.email ? (
                          <div className="units-table__muted">{lead.name}</div>
                        ) : null}
                      </td>
                      <td>
                        {!lead.sentAt ? (
                          // MailService never throws, so a lead is stored even when
                          // the send fails. This is the only thing that says so.
                          <StatusBadge tone="danger">Not sent</StatusBadge>
                        ) : lead.openedAt ? (
                          <StatusBadge tone="good">Opened</StatusBadge>
                        ) : (
                          // Asked and never looked — the gap between the two is the
                          // number worth knowing about a lead magnet.
                          <StatusBadge tone="attention">Not opened</StatusBadge>
                        )}
                      </td>
                      <td>{new Date(lead.createdAt).toLocaleDateString()}</td>
                      <td><code>{lead.accessKey}</code></td>
                      <td>
                        {lead.source ?? <span className="units-table__muted">—</span>}
                        {lead.campaignCode ? <div className="units-table__muted">via {lead.campaignCode}</div> : null}
                      </td>
                      <td>{lead.followUpCount ? `${lead.followUpCount} of 2` : <span className="units-table__muted">—</span>}</td>
                      <td>
                        {lead.applicationStatus ? (
                          <>
                            <StatusBadge tone={toneForStatus(lead.applicationStatus)}>{lead.applicationStatus}</StatusBadge>
                            {lead.appliedAt ? (
                              <div className="units-table__muted">{new Date(lead.appliedAt).toLocaleDateString()}</div>
                            ) : null}
                          </>
                        ) : (
                          <span className="units-table__muted">—</span>
                        )}
                      </td>
                      <td>
                        <div className="units-table__actions">
                          <button className="compact-button" onClick={() => void resendGuideKey(lead)}>
                            {lead.sentAt ? 'Resend key' : 'Send key'}
                          </button>
                          <button className="compact-button applicant-action--danger" onClick={() => void deleteGuideLead(lead)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </section>
        ) : null}

        {adminTab === 'affiliates' ? (
        <section className="panel admin-panel" id="admin-affiliates">
          <div className="admin-panel__head">
            <div>
              <h2>Affiliates</h2>
              <p>
                People sending us members. There is nothing to approve — this is derived from who signed up through the
                affiliate page and whose link has actually brought someone in.
              </p>
            </div>
          </div>

          <div className="designation-filter-bar" role="group" aria-label="Affiliate filter">
            {AFFILIATE_FILTERS.map((option) => {
              const count = affiliates.filter(matchesAffiliateFilter(option.value)).length;
              return (
                <button
                  key={option.value}
                  className={affiliateFilter === option.value ? 'designation-filter designation-filter--active' : 'designation-filter'}
                  onClick={() => setAffiliateFilter(option.value)}
                >
                  <span>{option.label}</span>
                  <strong>{count}</strong>
                </button>
              );
            })}
          </div>

          {visibleAffiliates.length === 0 ? (
            <div className="empty-state">
              {affiliates.length === 0
                ? 'Nobody yet. The programme lives at /affiliate — anyone who signs up from there shows up here.'
                : 'Nobody matches that filter.'}
            </div>
          ) : null}

          {visibleAffiliates.map((row) => (
            <article className="campaign-row affiliate-row" key={row.id}>
              <div className="campaign-row__main affiliate-row__main">
                <div className="campaign-row__id">
                  <strong>{row.fullName || row.email}</strong>
                  {row.fromAffiliatePage ? (
                    <StatusBadge tone="good">From affiliate page</StatusBadge>
                  ) : (
                    <StatusBadge tone="neutral">Member referral</StatusBadge>
                  )}
                </div>
                <a className="affiliate-row__email" href={`mailto:${row.email}`}>{row.email}</a>

                <div className="affiliate-row__facts">
                  {row.phone ? <span><em>Phone</em> {row.phone}</span> : null}
                  <span><em>Joined</em> {new Date(row.joinedAt).toLocaleDateString()}</span>
                </div>

                {row.inviteLink ? (
                  <button className="campaign-row__url" onClick={() => void copyAffiliateLink(row)} title="Copy their referral link">
                    {row.inviteLink}
                    <span className="campaign-row__copy">{copiedAffiliateId === row.id ? 'Copied' : 'Copy'}</span>
                  </button>
                ) : null}
              </div>

              <div className="campaign-row__stats">
                <div>
                  <span>Applied</span>
                  <strong>{row.referredCount}</strong>
                </div>
                <div>
                  {/* The two are not the same, and only this one is owed money. */}
                  <span>Joined</span>
                  <strong>{row.joinedCount}</strong>
                </div>
                <div>
                  <span>Earned</span>
                  <strong>{formatMoney(row.earnedCents ?? row.owedCents, row.currency)}</strong>
                </div>
                <div>
                  <span>Paid</span>
                  <strong>{formatMoney(row.paidCents ?? 0, row.currency)}</strong>
                </div>
                <div>
                  <span>Owed</span>
                  <strong>{formatMoney(row.owedCents, row.currency)}</strong>
                </div>
              </div>

              <div className="campaign-row__actions">
                {row.owedCents > 0 ? (
                  <button className="compact-button" onClick={() => void recordAffiliatePayout(row)}>
                    Record payout
                  </button>
                ) : null}
              </div>
              {row.payouts && row.payouts.length > 0 ? (
                <ul className="affiliate-row__payouts" style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 13, color: 'var(--muted)' }}>
                  {row.payouts.map((payout) => (
                    <li key={payout.id}>
                      Paid {formatMoney(payout.amountCents, payout.currency)} on {new Date(payout.paidAt).toLocaleDateString()}
                      {payout.note ? ` — ${payout.note}` : ''}{' '}
                      <button
                        className="text-button"
                        style={{ fontSize: 12 }}
                        onClick={() => void undoAffiliatePayout(payout.id)}
                      >
                        Undo
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </article>
          ))}
        </section>
        ) : null}

        {adminTab === 'events' ? (
        <section className="panel admin-panel">
          <div className="admin-panel__head">
            <div>
              <h2>Events</h2>
              <p>Publishing an event notifies every member once. Drafts stay hidden until then.</p>
            </div>
            <button
              className="primary-button compact-button"
              onClick={() => setEventForm({ title: '', description: '', location: '', startsAt: '', endsAt: '', capacity: '', published: false })}
            >
              New event
            </button>
          </div>
          <div className="maintenance-admin-list">
            {events.length === 0 ? <div className="empty-state">No events yet — create the first one.</div> : null}
            {events.map((event) => (
              <article className="maintenance-admin-card" key={event.id}>
                <div className="maintenance-admin-card__top">
                  <div>
                    <strong>{event.title}</strong>
                    <span>
                      {new Date(event.startsAt).toLocaleString()}
                      {event.location ? ` · ${event.location}` : ''}
                      {` · ${event.goingCount} going`}
                      {event.maybeCount > 0 ? `, ${event.maybeCount} maybe` : ''}
                      {event.capacity !== null ? ` · cap ${event.capacity}` : ''}
                    </span>
                  </div>
                  <StatusBadge tone={event.published ? 'good' : 'neutral'}>
                    {event.published ? 'Published' : 'Draft'}
                  </StatusBadge>
                </div>
                {event.description ? <p className="maintenance-admin-card__desc">{event.description}</p> : null}
                <div className="maintenance-admin-card__row">
                  <button
                    className="ghost-button compact-button"
                    onClick={() => setEventForm({
                      id: event.id,
                      title: event.title,
                      description: event.description ?? '',
                      location: event.location ?? '',
                      startsAt: toLocalInput(event.startsAt),
                      endsAt: toLocalInput(event.endsAt),
                      capacity: event.capacity === null ? '' : String(event.capacity),
                      published: event.published,
                    })}
                  >
                    Edit
                  </button>
                  {!event.published ? (
                    <button
                      className="primary-button compact-button"
                      onClick={() => void apiRequest<AdminEvent[]>(`/admin/events/${event.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ published: true }),
                      }).then(setEvents).catch((e) => setError(e instanceof Error ? e.message : 'Could not publish.'))}
                    >
                      Publish
                    </button>
                  ) : null}
                  {event.attendees.length > 0 ? (
                    <button
                      className="ghost-button compact-button"
                      onClick={() => setExpandedEventId(expandedEventId === event.id ? null : event.id)}
                    >
                      {expandedEventId === event.id ? 'Hide' : 'Show'} attendees ({event.attendees.length})
                    </button>
                  ) : null}
                  <button className="compact-button applicant-action--danger" onClick={() => void deleteEvent(event.id)}>
                    Delete
                  </button>
                </div>
                {expandedEventId === event.id ? (
                  <div className="detail-box" style={{ marginTop: 10 }}>
                    {event.attendees.map((attendee) => (
                      <div key={attendee.email}>
                        <span>{attendee.name}</span>
                        <strong>{attendee.status === 'GOING' ? 'Going' : 'Maybe'}</strong>
                      </div>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </section>
        ) : null}

        {adminTab === 'vehicles' ? (() => {
          const q = vehiclesSearch.trim().toLowerCase();
          const filteredVehicles = vehicles.filter((v) => !q || v.name.toLowerCase().includes(q) || (v.description ?? '').toLowerCase().includes(q));
          const filteredBookings = vehicleBookings.filter((b) =>
            !q || b.vehicle.name.toLowerCase().includes(q) || b.renterEmail.toLowerCase().includes(q) || (b.renterName ?? '').toLowerCase().includes(q)
          );
          return (
        <>
        <section className="panel admin-panel">
          <div className="admin-panel__head">
            <div>
              <h2>Vehicles</h2>
              <p>Community cars members can rent for free.</p>
            </div>
            <div className="admin-panel__tools">
              <input placeholder="Search…" value={vehiclesSearch} onChange={(event) => setVehiclesSearch(event.target.value)} />
              <button className="primary-button compact-button" onClick={() => setVehicleForm({ name: '', description: '', active: true })}>Add vehicle</button>
            </div>
          </div>
          <div className="resource-admin-list">
            {filteredVehicles.length === 0 ? <div className="empty-state">No vehicles in this view.</div> : null}
            {filteredVehicles.map((v) => (
              <div className="resource-admin-row" key={v.id}>
                <div className="resource-admin-row__id">
                  <strong>{v.name}</strong>
                  <span>{v.active ? 'Active' : 'Inactive'}{v._count?.bookings ? ` · ${v._count.bookings} booking${v._count.bookings === 1 ? '' : 's'}` : ''}</span>
                </div>
                <div className="resource-admin-row__actions">
                  <button className="ghost-button compact-button" onClick={() => setVehicleForm({ id: v.id, name: v.name, description: v.description ?? '', active: v.active })}>Edit</button>
                  <button className="compact-button applicant-action--danger" onClick={() => void deleteVehicle(v.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel admin-panel">
          <div className="admin-panel__head">
            <div>
              <h2>Bookings</h2>
              <p>All member reservations. Cancel one to free up the dates.</p>
            </div>
          </div>
          <div className="maintenance-admin-list">
            {filteredBookings.length === 0 ? <div className="empty-state">No bookings in this view.</div> : null}
            {filteredBookings.map((b) => (
              <article className="maintenance-admin-card" key={b.id}>
                <div className="maintenance-admin-card__top">
                  <div>
                    <strong>{b.vehicle.name}</strong>
                    <span>{b.renterName} ({b.renterEmail}) · {new Date(b.startDate).toLocaleDateString()} → {new Date(b.endDate).toLocaleDateString()}</span>
                  </div>
                  <StatusBadge tone={b.status === 'CANCELLED' ? 'neutral' : 'good'}>{b.status}</StatusBadge>
                </div>
                {b.status !== 'CANCELLED' ? (
                  <div className="maintenance-admin-card__row">
                    <button className="compact-button applicant-action--danger" onClick={() => void cancelVehicleBooking(b.id)}>Cancel booking</button>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </section>
        </>
          );
        })() : null}

        {adminTab === 'settings' ? (
        <section className="panel admin-panel" id="admin-membership-plans">
          <div className="admin-panel__head">
            <div>
              <h2>Membership plans</h2>
              <p>What the apply form offers, and what it charges. Two prices per plan: the monthly rate, and the rate for a one-month stay.</p>
            </div>
            {!newPlan ? (
              <button
                className="primary-button compact-button"
                onClick={() => setNewPlan({ name: '', description: '', price: '', shortStayPrice: '', occupancy: '1', active: true })}
              >
                Add plan
              </button>
            ) : null}
          </div>

          <div className="plan-list">
            {membershipPlans.length === 0 && !newPlan ? <div className="empty-state">No plans yet — the apply form has nothing to offer.</div> : null}

            {membershipPlans.map((plan) => {
              const draft = planDrafts[plan.id] ?? draftFrom(plan);
              const editing = editingPlanId === plan.id;
              const update = (patch: Partial<PlanDraft>) =>
                setPlanDrafts((current) => ({ ...current, [plan.id]: { ...draft, ...patch } }));

              if (!editing) {
                return (
                  <article className={plan.active ? 'plan-row' : 'plan-row plan-row--retired'} key={plan.id}>
                    <div className="plan-card">
                      <div className="plan-card__id">
                        <strong>{plan.name}</strong>
                        <small>
                          {plan.occupancy} {plan.occupancy === 1 ? 'person' : 'people'}
                          {plan.description ? ` · ${plan.description}` : ''}
                        </small>
                      </div>
                      <dl className="plan-card__prices">
                        <div>
                          <dt>Monthly</dt>
                          <dd>{planMoney(plan.priceCents, plan.currency)}</dd>
                        </div>
                        <div>
                          <dt>1-month stay</dt>
                          <dd>{planMoney(plan.shortStayPriceCents, plan.currency)}</dd>
                        </div>
                      </dl>
                      <div className="plan-card__end">
                        <span className={plan.active ? 'plan-badge plan-badge--live' : 'plan-badge'}>
                          {plan.active ? 'On the apply form' : 'Retired'}
                        </span>
                        <button className="ghost-button compact-button" onClick={() => setEditingPlanId(plan.id)}>
                          <Pencil size={14} />
                          Edit
                        </button>
                      </div>
                    </div>
                  </article>
                );
              }

              return (
                <article className="plan-row plan-row--editing" key={plan.id}>
                  <div className="plan-row__fields">
                    <label>
                      Name
                      <input value={draft.name} onChange={(event) => update({ name: event.target.value })} />
                    </label>
                    <label>
                      Monthly ({plan.currency})
                      <input type="number" min="0" step="1" value={draft.price} onChange={(event) => update({ price: event.target.value })} />
                    </label>
                    <label>
                      1-month stay
                      <input type="number" min="0" step="1" value={draft.shortStayPrice} onChange={(event) => update({ shortStayPrice: event.target.value })} />
                    </label>
                    <label>
                      People
                      <input type="number" min="1" max="10" step="1" value={draft.occupancy} onChange={(event) => update({ occupancy: event.target.value })} />
                    </label>
                  </div>
                  <label className="plan-row__description">
                    Description
                    <input value={draft.description} onChange={(event) => update({ description: event.target.value })} placeholder="Shown under the price on the apply form" />
                  </label>
                  <div className="plan-row__actions">
                    <label className="plan-row__toggle">
                      <input type="checkbox" checked={draft.active} onChange={(event) => update({ active: event.target.checked })} />
                      Offered on the apply form
                    </label>
                    <div className="plan-row__buttons">
                      {plan.active ? (
                        <button className="ghost-button compact-button" onClick={() => void retirePlan(plan.id, plan.name)}>Retire</button>
                      ) : null}
                      <button className="ghost-button compact-button" onClick={() => cancelPlanEdit(plan)}>Cancel</button>
                      <button className="primary-button compact-button" onClick={() => void savePlan(plan.id)}>Save</button>
                    </div>
                  </div>
                </article>
              );
            })}

            {newPlan ? (
              <article className="plan-row plan-row--new">
                <div className="plan-row__fields">
                  <label>
                    Name
                    <input value={newPlan.name} onChange={(event) => setNewPlan({ ...newPlan, name: event.target.value })} placeholder="e.g. Private room" />
                  </label>
                  <label>
                    Monthly (USD)
                    <input type="number" min="0" step="1" value={newPlan.price} onChange={(event) => setNewPlan({ ...newPlan, price: event.target.value })} />
                  </label>
                  <label>
                    1-month stay
                    <input type="number" min="0" step="1" value={newPlan.shortStayPrice} onChange={(event) => setNewPlan({ ...newPlan, shortStayPrice: event.target.value })} />
                  </label>
                  <label>
                    People
                    <input type="number" min="1" max="10" step="1" value={newPlan.occupancy} onChange={(event) => setNewPlan({ ...newPlan, occupancy: event.target.value })} />
                  </label>
                </div>
                <label className="plan-row__description">
                  Description
                  <input value={newPlan.description} onChange={(event) => setNewPlan({ ...newPlan, description: event.target.value })} placeholder="Shown under the price on the apply form" />
                </label>
                <div className="plan-row__actions">
                  <span className="plan-row__hint">New plans are offered on the apply form straight away.</span>
                  <div className="plan-row__buttons">
                    <button className="ghost-button compact-button" onClick={() => setNewPlan(null)}>Cancel</button>
                    <button className="primary-button compact-button" onClick={() => void createPlan()}>Add plan</button>
                  </div>
                </div>
              </article>
            ) : null}
          </div>
        </section>
        ) : null}

        {adminTab === 'settings' ? (
        <section className="panel admin-panel" id="admin-global">
          <div className="admin-panel__head">
            <div>
              <h2>Global settings</h2>
              <p>Pick one ProsperaSub.com café meal plan and one cleaning plan — they apply to every member automatically.</p>
            </div>
          </div>

          <div className="global-settings">
            <label className="global-settings__field">
              Global café / meal plan
              <select value={globalMealPlanId} onChange={(event) => setGlobalMealPlanId(event.target.value)}>
                <option value="">— No global meal plan —</option>
                {globalSettings?.mealOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                    {option.weeklyPriceCents != null ? ` — ${formatMoney(option.weeklyPriceCents)}/wk` : ''}
                    {option.mealsPerDay != null ? ` · ${option.mealsPerDay} meals/day` : option.mealsPerWeek != null ? ` · ${option.mealsPerWeek} meals/wk` : ''}
                    {' (ProsperaSub)'}
                  </option>
                ))}
                <option value="custom">✏️ Custom plan (enter your own price)</option>
              </select>
            </label>
            <button className="primary-button" disabled={isSavingGlobal} onClick={() => void saveGlobalMealPlan()}>
              {isSavingGlobal ? 'Saving…' : 'Apply to all members'}
            </button>
          </div>

          {globalMealPlanId === 'custom' ? (
            <div className="custom-plan-fields">
              <p className="custom-plan-hint">Define your real meal tariff — this overrides the ProsperaSub.com catalog and applies to everyone.</p>
              <div className="custom-plan-grid">
                <label className="global-settings__field">
                  Plan name
                  <input value={customMealName} onChange={(event) => setCustomMealName(event.target.value)} placeholder="e.g. ProsperaSub Meal Plan" />
                </label>
                <label className="global-settings__field">
                  Price per week (USD)
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={customMealPrice}
                    onChange={(event) => setCustomMealPrice(event.target.value)}
                    placeholder="135"
                  />
                </label>
                <label className="global-settings__field">
                  Meals
                  <input value={customMealMeals} onChange={(event) => setCustomMealMeals(event.target.value)} placeholder="3 meals/day" />
                </label>
              </div>
            </div>
          ) : null}

          {globalSettings?.mealPlan ? (
            <p className="global-settings__current">
              Meal plan applied to everyone: <strong>{globalSettings.mealPlan.name}</strong>
              {globalSettings.mealPlan.weeklyPriceCents != null ? ` · ${formatMoney(globalSettings.mealPlan.weeklyPriceCents)}/wk` : ''}
              {globalSettings.mealPlan.mealsLabel
                ? ` · ${globalSettings.mealPlan.mealsLabel}`
                : globalSettings.mealPlan.mealsPerDay != null
                  ? ` · ${globalSettings.mealPlan.mealsPerDay} meals/day`
                  : globalSettings.mealPlan.mealsPerWeek != null
                    ? ` · ${globalSettings.mealPlan.mealsPerWeek} meals/wk`
                    : ''}
            </p>
          ) : (
            <p className="global-settings__current">No global meal plan is set yet.</p>
          )}

          <div className="global-settings">
            <label className="global-settings__field">
              Global cleaning plan (ProsperaSub.com)
              <select value={globalCleaningPlanId} onChange={(event) => setGlobalCleaningPlanId(event.target.value)}>
                <option value="">— No global cleaning plan —</option>
                {globalSettings?.cleaningOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                    {option.pricePerCleaningCents != null ? ` — ${formatMoney(option.pricePerCleaningCents)}/cleaning` : ''}
                    {option.cleaningsPerMonth != null ? ` · ${option.cleaningsPerMonth}×/mo` : ''}
                  </option>
                ))}
              </select>
            </label>
            <button className="primary-button" disabled={isSavingGlobalCleaning} onClick={() => void saveGlobalCleaningPlan()}>
              {isSavingGlobalCleaning ? 'Saving…' : 'Apply to all members'}
            </button>
          </div>
          {globalSettings?.cleaningPlan ? (
            <p className="global-settings__current">
              Cleaning plan applied to everyone: <strong>{globalSettings.cleaningPlan.name}</strong>
              {globalSettings.cleaningPlan.serviceFrequency ? ` · ${globalSettings.cleaningPlan.serviceFrequency}` : ''}
            </p>
          ) : (
            <p className="global-settings__current">No global cleaning plan is set yet.</p>
          )}

          <div className="global-settings global-settings--batch">
            <label className="global-settings__field">
              Batch start date (shown on the landing)
              <input type="date" value={batchStartDate} onChange={(event) => setBatchStartDate(event.target.value)} />
            </label>
            <label className="global-settings__field">
              Badge label (optional — auto-built from the date if empty)
              <input value={batchLabel} onChange={(event) => setBatchLabel(event.target.value)} placeholder="e.g. First Batch · Starting September 1, 2026" />
            </label>
            <button className="primary-button" disabled={isSavingBatch} onClick={() => void saveBatch()}>
              {isSavingBatch ? 'Saving…' : 'Save batch start'}
            </button>
          </div>
          <p className="global-settings__current">
            {globalSettings?.batch?.startDate
              ? `Landing shows batch start: ${globalSettings.batch.startDate}${globalSettings.batch.label ? ` · "${globalSettings.batch.label}"` : ''}`
              : 'No batch start set — landing shows its default date.'}
          </p>

          <div className="global-settings global-settings--batch">
            <label className="global-settings__field">
              Affiliate reward, per person who joins (USD)
              <input
                type="number"
                min={1}
                step={1}
                value={affiliateReward}
                onChange={(event) => setAffiliateReward(event.target.value)}
                placeholder="200"
              />
            </label>
            <button className="primary-button compact-button" disabled={isSavingAffiliate} onClick={() => void saveAffiliateReward()}>
              {isSavingAffiliate ? 'Saving…' : 'Save reward'}
            </button>
          </div>
          <p className="global-settings__current">
            {/* Changing this rewrites the public page and every approval email
                sent from here on — it does not change what an affiliate who was
                already promised the old amount is owed. */}
            {globalSettings?.affiliate
              ? `The /affiliate page offers ${formatMoney(globalSettings.affiliate.rewardCents, globalSettings.affiliate.currency)} per person who joins.`
              : 'Affiliate reward not set — the page shows its default.'}
          </p>

          {globalMessage ? <p className="form-success">{globalMessage}</p> : null}
        </section>
        ) : null}

        {adminTab === 'designations' ? (
        <section className="panel admin-panel" id="admin-designations">
          <div className="admin-panel__head">
            <div>
              <h2>Designations</h2>
              <p>Assign apartment, meal plan, and cleaning plan. Users needing assignment are shown first.</p>
            </div>
          </div>

          <div className="designation-toolbar">
            <div className="designation-search">
              <Search size={16} />
              <input
                value={designationSearch}
                onChange={(event) => setDesignationSearch(event.target.value)}
                placeholder="Search by name or email…"
                aria-label="Search users to designate"
              />
            </div>
            <div className="designation-filter-bar" role="group" aria-label="Designation filters">
              {designationFilters.map((filter) => (
                <button
                  className={designationFilter === filter.id ? 'designation-filter designation-filter--active' : 'designation-filter'}
                  key={filter.id}
                  onClick={() => setDesignationFilter(filter.id)}
                >
                  <span>{filter.label}</span>
                  <strong>{designationCountFor(filter.id)}</strong>
                </button>
              ))}
            </div>
          </div>

          {/* A list, not a wall of forms. Eight cards each carrying three open
              dropdowns and its own full-width Save gave every row the weight of
              a task, whether it needed one or not — and the page never told you
              at a glance who was actually missing something. Rows read as
              answers; the form only appears on the one you're changing. */}
          <div className="assign-list">
            {allDesignationUsers.length === 0 ? <div className="empty-state">No users to designate yet.</div> : null}
            {allDesignationUsers.length > 0 && designationUsers.length === 0 ? (
              <div className="empty-state">No users match this search or filter.</div>
            ) : null}
            {designationUsers.map((user) => {
              const draft = designationDrafts[user.id] ?? emptyDesignationDraft;
              const complete = isDesignationComplete(user);
              const editing = editingDesignationId === user.id;

              return (
                <article className={`assign-row${editing ? ' assign-row--editing' : ''}${complete ? '' : ' assign-row--todo'}`} key={user.id}>
                  <div className="assign-row__person">
                    <span className="assign-row__avatar" aria-hidden="true">
                      {(user.fullName ?? user.email).slice(0, 2).toUpperCase()}
                    </span>
                    <span className="assign-row__id">
                      <strong>
                        {user.fullName ?? user.email}
                        {isNewUser(user.createdAt) ? <span className="badge-new">NEW</span> : null}
                      </strong>
                      <small>{user.email}</small>
                    </span>
                  </div>

                  {editing ? (
                    <div className="assign-row__form">
                      <label>
                        Apartment
                        <select
                          value={draft.apartmentName}
                          onChange={(event) => updateDesignationDraft(user.id, 'apartmentName', event.target.value)}
                        >
                          <option value="">— None —</option>
                          {optionNames(globalSettings?.apartmentOptions.map((option) => option.name) ?? [], draft.apartmentName).map((name) => (
                            <option key={name} value={name}>{name}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Meal plan
                        <select
                          value={draft.mealPlan}
                          onChange={(event) => updateDesignationDraft(user.id, 'mealPlan', event.target.value)}
                        >
                          <option value="">— None —</option>
                          {optionNames(globalSettings?.mealOptions.map((option) => option.name) ?? [], draft.mealPlan).map((name) => (
                            <option key={name} value={name}>{name}</option>
                          ))}
                        </select>
                        {/* Nested under the plan it belongs to, and only once
                            there is one — a start date for no meals is a
                            question about nothing. */}
                        {draft.mealPlan ? (
                          <span className="assign-row__sub">
                            <span>Deliveries start</span>
                            <input
                              type="date"
                              value={draft.mealStartDate}
                              onChange={(event) => updateDesignationDraft(user.id, 'mealStartDate', event.target.value)}
                              aria-label="First meal delivery"
                            />
                            <small>{draft.mealStartDate ? 'First delivery on this date.' : 'Empty starts today.'}</small>
                          </span>
                        ) : null}
                      </label>
                      <label>
                        Cleaning plan
                        <select
                          value={draft.cleaningPlan}
                          onChange={(event) => updateDesignationDraft(user.id, 'cleaningPlan', event.target.value)}
                        >
                          <option value="">— None —</option>
                          {optionNames(globalSettings?.cleaningOptions.map((option) => option.name) ?? [], draft.cleaningPlan).map((name) => (
                            <option key={name} value={name}>{name}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                  ) : (
                    <dl className="assign-row__values">
                      <div>
                        <dt>Apartment</dt>
                        <dd className={user.apartment ? undefined : 'assign-row__empty'}>{user.apartment ?? 'Not set'}</dd>
                      </div>
                      <div>
                        <dt>Meals</dt>
                        <dd className={user.mealPlan ? undefined : 'assign-row__empty'}>
                          {user.mealPlan ?? 'Not set'}
                          {user.mealPlan && user.mealStartDate ? (
                            <small>{mealStartLabel(user.mealStartDate)}</small>
                          ) : null}
                        </dd>
                      </div>
                      <div>
                        <dt>Cleaning</dt>
                        <dd className={user.cleaningPlan ? undefined : 'assign-row__empty'}>{user.cleaningPlan ?? 'Not set'}</dd>
                      </div>
                    </dl>
                  )}

                  <div className="assign-row__actions">
                    {editing ? (
                      <>
                        <button className="ghost-button compact-button" onClick={() => cancelDesignationEdit(user.id)}>
                          Cancel
                        </button>
                        <button className="primary-button compact-button" onClick={() => void saveDesignations(user.id)}>
                          Save
                        </button>
                      </>
                    ) : (
                      <>
                        <StatusBadge tone={complete ? 'good' : 'attention'}>{complete ? 'Assigned' : 'Needs assignment'}</StatusBadge>
                        <button className="ghost-button compact-button" onClick={() => setEditingDesignationId(user.id)}>
                          <Pencil size={14} />
                          {complete ? 'Edit' : 'Assign'}
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
        ) : null}

        {adminTab === 'residency' ? (() => {
          const q = residencySearch.trim().toLowerCase();
          const filteredReviews = residencyReviews
            .filter((r) => residencyFilter === 'ALL' || r.status === residencyFilter)
            .filter((r) => !q || (r.fullName ?? '').toLowerCase().includes(q) || r.email.toLowerCase().includes(q));
          return (
        <section className="panel admin-panel" id="admin-residency">
          <div className="admin-panel__head">
            <div>
              <h2>E-Residency reviews</h2>
              <p>Members apply on Prospera.co and upload proof here. Verify it or send it back for changes.</p>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <input placeholder="Search…" value={residencySearch} onChange={(event) => setResidencySearch(event.target.value)} style={{ minWidth: 180 }} />
              <div className="tab-row">
                {(['PENDING_REVIEW', 'VERIFIED', 'REJECTED', 'ALL'] as const).map((f) => (
                  <button key={f} className={residencyFilter === f ? 'tab-chip tab-chip--active' : 'tab-chip'} onClick={() => setResidencyFilter(f)}>
                    {f === 'PENDING_REVIEW' ? 'Pending' : f[0] + f.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="applicant-list">
            {filteredReviews.length === 0 ? <div className="empty-state">No E-Residency submissions in this view.</div> : null}
            {filteredReviews.map((review) => (
              <article className="applicant-card" key={review.userId}>
                <div className="admin-panel__head">
                  <div>
                    <strong>{review.fullName ?? review.email}</strong>
                    <div className="designation-card__email">{review.email}</div>
                    {review.submittedAt ? (
                      <small className="designation-card__joined">Submitted {new Date(review.submittedAt).toLocaleDateString()}</small>
                    ) : null}
                  </div>
                  <StatusBadge tone={review.status === 'VERIFIED' ? 'good' : review.status === 'REJECTED' ? 'danger' : 'attention'}>
                    {review.status === 'PENDING_REVIEW' ? 'Pending' : review.status === 'VERIFIED' ? 'Verified' : 'Rejected'}
                  </StatusBadge>
                </div>
                <div className="detail-box">
                  <div><span>Proof file</span><strong>{review.proofFileName ?? '—'}</strong></div>
                  {review.reviewNote ? <div><span>Note</span><strong>{review.reviewNote}</strong></div> : null}
                </div>
                <div className="button-row">
                  <button className="ghost-button" onClick={() => void viewResidencyProof(review)} disabled={!review.proofFileName}>
                    View proof
                  </button>
                  {review.status !== 'VERIFIED' ? (
                    <button className="primary-button" onClick={() => void reviewResidency(review.userId, 'VERIFIED')}>
                      Verify
                    </button>
                  ) : null}
                </div>
                {review.status !== 'VERIFIED' ? (
                  <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                    <input
                      style={{ flex: 1 }}
                      value={residencyRejectDrafts[review.userId] ?? ''}
                      onChange={(event) => setResidencyRejectDrafts((drafts) => ({ ...drafts, [review.userId]: event.target.value }))}
                      placeholder="Reason (optional)…"
                      aria-label="Rejection reason"
                    />
                    <button className="ghost-button" onClick={() => void reviewResidency(review.userId, 'REJECTED')}>
                      Reject
                    </button>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </section>
          );
        })() : null}
      </div>

      {proofView ? (
        <div className="modal-overlay" role="presentation" onClick={() => setProofView(null)}>
          <div className="proof-modal" role="dialog" aria-modal="true" aria-label="E-Residency proof" onClick={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <div>
                <h2>E-Residency proof</h2>
                <p>{proofView.review.fullName ?? proofView.review.email}</p>
              </div>
              <button className="icon-button" onClick={() => setProofView(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="proof-modal__viewer">
              {proofView.fileType === 'application/pdf' ? (
                <iframe src={proofView.src} title={proofView.fileName} />
              ) : (
                <img src={proofView.src} alt={proofView.fileName} />
              )}
            </div>
            {proofView.review.status !== 'VERIFIED' ? (
              <div className="button-row">
                <button
                  className="ghost-button"
                  onClick={() => { void reviewResidency(proofView.review.userId, 'REJECTED'); setProofView(null); }}
                >
                  Reject
                </button>
                <button
                  className="primary-button"
                  onClick={() => { void reviewResidency(proofView.review.userId, 'VERIFIED'); setProofView(null); }}
                >
                  Verify
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {resourceForm ? (
        <div className="modal-overlay" role="presentation" onClick={() => setResourceForm(null)}>
          <div className="profile-edit-modal" role="dialog" aria-modal="true" aria-label="Edit resource" onClick={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <div>
                <h2>{resourceForm.id ? 'Edit article' : 'New article'}</h2>
                <p>Shown to members in the Resource Hub.</p>
              </div>
              <button className="icon-button" onClick={() => setResourceForm(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="form-grid">
              <label>Title<input value={resourceForm.title} onChange={(event) => setResourceForm({ ...resourceForm, title: event.target.value })} placeholder="How to get E-Residency" /></label>
              <label>Category<input value={resourceForm.category} onChange={(event) => setResourceForm({ ...resourceForm, category: event.target.value })} placeholder="Getting started" /></label>
            </div>
            <label>Body<textarea value={resourceForm.body} onChange={(event) => setResourceForm({ ...resourceForm, body: event.target.value })} rows={10} placeholder="## Heading&#10;- bullet&#10;**bold**, [link](https://…)" /></label>
            <label className="checkbox-row">
              <input type="checkbox" checked={resourceForm.published} onChange={(event) => setResourceForm({ ...resourceForm, published: event.target.checked })} />
              Published (visible to members)
            </label>
            <button className="primary-button" onClick={() => void saveResource()}>Save article</button>
          </div>
        </div>
      ) : null}

      {vehicleForm ? (
        <div className="modal-overlay" role="presentation" onClick={() => setVehicleForm(null)}>
          <form
            className="profile-edit-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Edit vehicle"
            onClick={(event) => event.stopPropagation()}
            onSubmit={(event) => { event.preventDefault(); void saveVehicle(); }}
          >
            <div className="modal-head">
              <div>
                <h2>{vehicleForm.id ? 'Edit vehicle' : 'Add vehicle'}</h2>
                <p>Members can rent this car for free from their Home page.</p>
              </div>
              <button className="icon-button" type="button" onClick={() => setVehicleForm(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <label>Name<input value={vehicleForm.name} onChange={(event) => setVehicleForm({ ...vehicleForm, name: event.target.value })} placeholder="e.g. Toyota RAV4 (White)" autoFocus /></label>
            <label>Description<textarea value={vehicleForm.description} onChange={(event) => setVehicleForm({ ...vehicleForm, description: event.target.value })} rows={3} placeholder="Anything members should know — seats, fuel, quirks…" /></label>
            <label>Photo (optional)
              <input
                type="file"
                accept="image/*"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => setVehicleForm({ ...vehicleForm, photoBase64: String(reader.result), photoFileName: file.name, photoFileType: file.type });
                  reader.readAsDataURL(file);
                }}
              />
            </label>
            <label className="checkbox-row">
              <input type="checkbox" checked={vehicleForm.active} onChange={(event) => setVehicleForm({ ...vehicleForm, active: event.target.checked })} />
              Active (visible to members)
            </label>
            <button className="primary-button" type="submit">Save vehicle</button>
          </form>
        </div>
      ) : null}

      {eventForm ? (
        <div className="modal-overlay" role="presentation" onClick={() => setEventForm(null)}>
          <form
            className="profile-edit-modal"
            role="dialog"
            aria-modal="true"
            aria-label={eventForm.id ? 'Edit event' : 'New event'}
            onClick={(event) => event.stopPropagation()}
            onSubmit={(event) => { event.preventDefault(); void submitEvent(); }}
          >
            <div className="modal-head">
              <div>
                <h2>{eventForm.id ? 'Edit event' : 'New event'}</h2>
                <p>Members see published events in Community → Events.</p>
              </div>
              <button className="icon-button" type="button" onClick={() => setEventForm(null)} aria-label="Close"><X size={18} /></button>
            </div>

            <label>
              Title
              <input value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} required placeholder="e.g. Friday founder dinner" />
            </label>
            <label>
              Description
              <textarea value={eventForm.description} onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })} rows={3} placeholder="What is it, who's it for?" />
            </label>
            <label>
              Location
              <input value={eventForm.location} onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })} placeholder="e.g. Rooftop, Duna" />
            </label>
            <div className="form-grid">
              <label>
                Starts
                <input type="datetime-local" value={eventForm.startsAt} onChange={(e) => setEventForm({ ...eventForm, startsAt: e.target.value })} required />
              </label>
              <label>
                Ends (optional)
                <input type="datetime-local" value={eventForm.endsAt} onChange={(e) => setEventForm({ ...eventForm, endsAt: e.target.value })} />
              </label>
            </div>
            <label>
              Capacity — leave empty for unlimited
              <input type="number" min="1" value={eventForm.capacity} onChange={(e) => setEventForm({ ...eventForm, capacity: e.target.value })} placeholder="Unlimited" />
            </label>
            <label className="directory-optin">
              <input type="checkbox" checked={eventForm.published} onChange={(e) => setEventForm({ ...eventForm, published: e.target.checked })} />
              <span>
                <strong>Published</strong>
                <small>Members can see and RSVP. Publishing sends a one-time notification.</small>
              </span>
            </label>

            <button className="primary-button" type="submit">{eventForm.id ? 'Save event' : 'Create event'}</button>
          </form>
        </div>
      ) : null}

      {paymentDialog ? (
        <div className="modal-overlay" role="presentation" onClick={() => setPaymentDialog(null)}>
          <form
            className="profile-edit-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Send payment link"
            onClick={(event) => event.stopPropagation()}
            onSubmit={(event) => { event.preventDefault(); void submitPaymentDialog(); }}
          >
            <div className="modal-head">
              <div>
                <h2>{paymentDialog.app.status === 'PAYMENT_LINK_SENT' ? 'Resend payment link' : 'Send payment link'}</h2>
                <p>
                  {paymentDialog.app.fullName} gets an email with this link and the amount.
                  {paymentDialog.app.planName ? ` They picked ${paymentDialog.app.planName}${paymentDialog.app.stayDuration ? `, ${paymentDialog.app.stayDuration}` : ''}.` : ''}
                </p>
              </div>
              <button className="icon-button" type="button" onClick={() => setPaymentDialog(null)} aria-label="Close"><X size={18} /></button>
            </div>
            <label>
              Payment link
              <input
                type="url"
                required
                value={paymentDialog.link}
                onChange={(event) => setPaymentDialog({ ...paymentDialog, link: event.target.value })}
                placeholder="https://…"
              />
            </label>
            <label>
              Amount (USD)
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={paymentDialog.amount}
                onChange={(event) => setPaymentDialog({ ...paymentDialog, amount: event.target.value })}
              />
              {/* Becomes their monthly rate when the membership is activated,
                  which is what monthly billing invoices from. */}
              <small className="modal-hint">This becomes their monthly rate once their membership is activated.</small>
            </label>
            <button className="primary-button" type="submit">Send to {paymentDialog.app.email}</button>
          </form>
        </div>
      ) : null}

      {invoiceForm ? (
        <div className="modal-overlay" role="presentation" onClick={() => setInvoiceForm(null)}>
          <form
            className="profile-edit-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Create invoice"
            onClick={(event) => event.stopPropagation()}
            onSubmit={(event) => { event.preventDefault(); void submitInvoice(); }}
          >
            <div className="modal-head">
              <div>
                <h2>New invoice</h2>
                <p>Create a payment record for a member. They'll see it in their account.</p>
              </div>
              <button className="icon-button" type="button" onClick={() => setInvoiceForm(null)} aria-label="Close"><X size={18} /></button>
            </div>
            <label>
              Member
              <select value={invoiceForm.userId} onChange={(event) => setInvoiceForm({ ...invoiceForm, userId: event.target.value })} required>
                <option value="">— pick a member —</option>
                {(overview?.users ?? []).map((u) => (
                  <option key={u.id} value={u.id}>{u.fullName ?? u.email} · {u.email}</option>
                ))}
              </select>
            </label>
            <div className="form-grid">
              <label>Amount (USD)<input type="number" step="0.01" min="0" value={invoiceForm.amountCents} onChange={(event) => setInvoiceForm({ ...invoiceForm, amountCents: event.target.value })} required /></label>
              <label>Due date<input type="date" value={invoiceForm.dueDate} onChange={(event) => setInvoiceForm({ ...invoiceForm, dueDate: event.target.value })} required /></label>
            </div>
            <label>
              Description
              <input value={invoiceForm.description} onChange={(event) => setInvoiceForm({ ...invoiceForm, description: event.target.value })} placeholder="e.g. Rent — August 2026" required />
            </label>
            <label>
              Payment link (optional)
              <input value={invoiceForm.payUrl} onChange={(event) => setInvoiceForm({ ...invoiceForm, payUrl: event.target.value })} placeholder="Leave empty for bank transfer" />
              {/* Optional on purpose: an invoice settled by transfer still has
                  to be visible to the member, it just has nowhere to click. */}
            </label>
            <button className="primary-button" type="submit">Create invoice &amp; notify</button>
          </form>
        </div>
      ) : null}

      {/* Last in the tree so it sits above the page without being part of its
          layout — saving something no longer shoves the whole dashboard down. */}
      <Toast message={notice} onDismiss={dismissNotice} />
    </div>
  );
}

/** When the card last moved, from the timestamps each stage leaves behind. */
function stageEnteredAt(app: Applicant): string {
  switch (app.status) {
    case 'FIRST_APPROVED':
    case 'MEETING_SCHEDULED':
      return app.firstApprovedAt ?? app.createdAt;
    case 'MEETING_APPROVED':
    case 'APARTMENT_AVAILABLE':
    case 'NO_APARTMENT_AVAILABLE':
      return app.meetingApprovedAt ?? app.createdAt;
    case 'PAYMENT_LINK_SENT':
      return app.paymentLinkSentAt ?? app.createdAt;
    case 'PAYMENT_CONFIRMED':
      return app.paymentConfirmedAt ?? app.createdAt;
    case 'FIRST_REJECTED':
    case 'MEETING_REJECTED':
      return app.rejectedAt ?? app.createdAt;
    default:
      return app.createdAt;
  }
}

const DAY = 24 * 60 * 60 * 1000;
const daysSince = (iso: string) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / DAY));

/**
 * The facts that decide what to do with a card, which it didn't show: how long
 * ago they applied, how long the card has sat where it is, where they came
 * from, and when and on what plan they want to arrive. A card waiting on us for
 * more than five days is flagged — that is a lead going cold.
 */
function ApplicantFacts({ application }: { application: Applicant }) {
  const applied = daysSince(application.createdAt);
  const inStage = daysSince(stageEnteredAt(application));
  const waitingOnUs = ['SUBMITTED', 'MEETING_SCHEDULED', 'MEETING_APPROVED', 'PAYMENT_CONFIRMED'].includes(application.status);
  const stale = waitingOnUs && inStage > 5;
  const source = application.campaignCode
    ? `link: ${application.campaignCode}`
    : application.referralCode
      ? // A typed code that matched nobody is kept but credits no one —
        // worth seeing, since it usually means a typo of a real member's code.
        `referral: ${application.referralCode}${application.referredByUserId ? '' : ' (unknown code)'}`
      : application.heardVia
        ? `heard via: ${application.heardVia}`
        : null;
  const moveIn = application.moveInDate
    ? new Date(application.moveInDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    : null;
  const parts = [
    `Applied ${applied === 0 ? 'today' : `${applied}d ago`}`,
    source,
    moveIn ? `move-in ${moveIn}` : null,
    application.planName ? `${application.planName}${application.stayDuration ? ` · ${application.stayDuration}` : ''}` : null,
    application.rejectedAt ? (application.rejectionEmailSentAt ? 'decline email sent' : 'declined without email') : null,
  ].filter(Boolean);

  return (
    <small style={{ display: 'block', marginTop: 4 }}>
      {parts.join(' · ')}
      {' · '}
      <span style={stale ? { color: '#b45309', fontWeight: 500 } : undefined} title={stale ? 'Waiting on us for more than 5 days' : undefined}>
        {inStage === 0 ? 'in this stage since today' : `${inStage}d in this stage`}
      </span>
    </small>
  );
}
