import { FileText, Pencil, Search, Trash2, UserPlus, X } from 'lucide-react';
import { PhoneInput } from '../components/PhoneInput';
import { useEffect, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { statusLabel } from '../lib/statusLabels';
import { ADMIN_ROLES, type StatusTone } from '../data/dashboard';
import { apiRequest, errorText } from '../lib/api';
import { useEscapeToClose } from '../lib/useModalA11y';
import { formatCalendarDay } from '../lib/calendar-day';

type AdminOverviewUser = {
  id: string;
  fullName?: string | null;
  email: string;
  referralCode?: string | null;
  /** Which of our pages sent them to the signup form; null for every other way in. */
  signupSource?: string | null;
  role: string;
  membershipStatus?: string | null;
  residencyStatus: string;
  apartment?: string | null;
  mustChangePassword: boolean;
  createdAt: string;
};

type AdminOverview = {
  users: AdminOverviewUser[];
};

type UserDetail = {
  id: string;
  email: string;
  referralCode?: string | null;
  role: string;
  mustChangePassword: boolean;
  emailVerifiedAt?: string | null;
  createdAt: string;
  profile?: { fullName?: string | null; phone?: string | null; location?: string | null } | null;
  membership?: {
    status: string;
    startingDate?: string | null;
    /** The next invoice the monthly job will raise. */
    dueDate?: string | null;
    finishDate?: string | null;
    /** What they're billed each month. Null = not billed automatically. */
    monthlyAmountCents?: number | null;
    currency?: string | null;
  } | null;
  residencyApplication?: { status: string; stage: string; requiredNextSteps?: string[]; lastSyncedAt?: string | null } | null;
  subscriptionPlan?: { planName: string; status: string; renewalDate?: string | null } | null;
  communityPlans: Array<{
    id: string;
    planName: string;
    status: string;
    amountCents: number;
    currency: string;
    purchasedAt: string;
    startsAt?: string | null;
    endsAt?: string | null;
    renewalDate?: string | null;
    source: string;
  }>;
  assignedApartment?: { moveInDate?: string | null; apartment: { name: string; availability: string; description: string } } | null;
  meals: Array<{ id: string; day: string; meal: string }>;
  cleaningSchedules: Array<{ id: string; frequency?: string | null; notes?: string | null; nextCleaning?: string | null }>;
  payments: Array<{ id: string; amountCents: number; currency: string; status: string; dueDate: string; description: string }>;
  supportTickets: Array<{ id: string; subject: string; status: string; createdAt: string }>;
  referredApplications: Array<{ id: string; fullName: string; email: string; status: string; createdAt: string; referralCode?: string | null }>;
  referredBy: { userId: string; name: string; email: string; code: string | null } | null;
  summary: { paidTotalCents: number; openPayments: number; supportTickets: number };
};

/** Who brought whom, across everyone — the `/admin/invites` payload (served as /admin/referrals too). */
type ReferralsReport = {
  totals: { applications: number; withReferral: number; withoutReferral: number; referrers: number };
  referrers: Array<{
    userId: string;
    name: string;
    email: string;
    referralCode: string | null;
    total: number;
    onboarded: number;
    inProgress: number;
    rejected: number;
    lastAt: string | null;
    people: Array<{ applicationId: string; fullName: string; email: string; status: string; createdAt: string }>;
  }>;
};

type UserDrawerTab = 'account' | 'referrals' | 'residency' | 'housing' | 'plans' | 'payments' | 'meals' | 'support';
type UserFilterId = 'all' | 'current' | 'applicants' | 'affiliates' | 'past' | 'setup' | 'approved';

/** Must match the server's allowlist in Backend `auth/signup-source.ts`. */
const AFFILIATE_SIGNUP_SOURCE = 'affiliate-page';

const userDrawerTabs: Array<{ id: UserDrawerTab; label: string }> = [
  { id: 'account', label: 'Account' },
  { id: 'referrals', label: 'Referrals' },
  { id: 'residency', label: 'Residency' },
  { id: 'housing', label: 'Housing' },
  { id: 'plans', label: 'Plans' },
  { id: 'payments', label: 'Payments' },
  { id: 'meals', label: 'Meals' },
  { id: 'support', label: 'Support' },
];

const pastMembershipStatuses = new Set(['PAST_RESIDENT', 'PAST_MEMBER', 'FORMER_MEMBER', 'INACTIVE', 'CANCELLED', 'EXPIRED']);
const roleOptions = ['MEMBER', 'COMMUNITY_LEADER', 'MODERATOR', 'SUPER_ADMIN'];
const membershipStatusOptions = ['APPLICANT', 'APPROVED', 'ACTIVE_MEMBER', 'PAST_MEMBER', 'CANCELLED', 'SUSPENDED'];

type EditForm = { fullName: string; phone: string; location: string; membershipStatus: string; role: string; monthlyAmount: string; nextDueDate: string };

const userFilters: Array<{ id: UserFilterId; label: string; matches: (user: AdminOverviewUser) => boolean }> = [
  { id: 'all', label: 'All', matches: () => true },
  {
    id: 'current',
    label: 'Current residents',
    matches: (user) => Boolean(user.apartment) || user.membershipStatus === 'ACTIVE_MEMBER',
  },
  {
    id: 'applicants',
    label: 'Applicants',
    matches: (user) => user.membershipStatus === 'APPLICANT' || user.residencyStatus !== 'APPROVED',
  },
  {
    // Everyone who registered from /affiliate. The affiliate report lives in
    // Admin → Settings → Affiliates with their link and what they're owed;
    // this is the same people in the list where every other person is.
    id: 'affiliates',
    label: 'From affiliate page',
    matches: (user) => user.signupSource === AFFILIATE_SIGNUP_SOURCE,
  },
  {
    id: 'past',
    label: 'Past residents',
    matches: (user) => pastMembershipStatuses.has(user.membershipStatus ?? ''),
  },
  {
    id: 'setup',
    label: 'Setup required',
    matches: (user) => user.mustChangePassword,
  },
  {
    id: 'approved',
    label: 'Approved',
    matches: (user) => user.residencyStatus === 'APPROVED' || user.membershipStatus === 'APPROVED',
  },
];

function toneForStatus(status: string): StatusTone {
  if (status === 'ACTIVE_MEMBER' || status === 'APPROVED' || status === 'PAID') return 'good';
  if (status === 'SUBMITTED' || status === 'IN_PROGRESS' || status === 'PENDING' || status === 'NOT_STARTED') return 'attention';
  if (status.includes('REJECTED') || status === 'OVERDUE' || status === 'FAILED') return 'danger';
  return 'neutral';
}

// Shared with the status badges, so a role reads the same everywhere.
const roleLabel = statusLabel;

function formatMoney(cents: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(cents / 100);
}

/**
 * For timestamps — when something happened. Calendar days (move-in, due dates)
 * go through formatCalendarDay instead: they are stored at UTC midnight and
 * local formatting would show the day before to anyone west of UTC.
 */
function formatDate(value?: string | null) {
  return value ? new Date(value).toLocaleDateString() : '-';
}

const NEW_USER_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

function isNewUser(createdAt?: string | null) {
  if (!createdAt) return false;
  const created = new Date(createdAt).getTime();
  return Number.isFinite(created) && Date.now() - created <= NEW_USER_WINDOW_MS;
}

type AllUsersProps = {
  currentUserId?: string | null;
  currentUserRole?: string | null;
};

export function AllUsers({ currentUserId, currentUserRole }: AllUsersProps) {
  const [users, setUsers] = useState<AdminOverviewUser[]>([]);
  const [view, setView] = useState<'people' | 'referrals'>('people');
  const [report, setReport] = useState<ReferralsReport | null>(null);
  const [openReferrer, setOpenReferrer] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDrawerLoading, setIsDrawerLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [activeUserTab, setActiveUserTab] = useState<UserDrawerTab>('account');
  const [activeFilter, setActiveFilter] = useState<UserFilterId>('all');
  const [search, setSearch] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState<EditForm & { email: string }>({ email: '', fullName: '', phone: '', location: '', membershipStatus: 'ACTIVE_MEMBER', role: 'MEMBER', monthlyAmount: '', nextDueDate: '' });
  const [isCreating, setIsCreating] = useState(false);
  const [createdInvite, setCreatedInvite] = useState<{ to: string; setupUrl: string; temporaryPassword: string } | null>(null);
  useEscapeToClose(showAddForm, () => setShowAddForm(false));
  useEscapeToClose(Boolean(selectedUser), () => setSelectedUser(null));
  const [isSavingRole, setIsSavingRole] = useState(false);
  const isSuperAdmin = currentUserRole === 'SUPER_ADMIN';

  useEffect(() => {
    apiRequest<AdminOverview>('/admin/overview')
      .then((data) => setUsers(data.users))
      .catch((caught) => setError(errorText(caught, 'Could not load users.')))
      .finally(() => setIsLoading(false));
  }, []);

  // Loaded once and kept — the tab count needs it even while People is showing.
  useEffect(() => {
    apiRequest<ReferralsReport>('/admin/invites')
      .then(setReport)
      .catch((caught) => setError(errorText(caught, 'Could not load referrals.')));
  }, []);

  async function openUser(userId: string) {
    setIsDrawerLoading(true);
    setError(null);
    setNotice(null);
    setActiveUserTab('account');
    setIsEditing(false);
    try {
      setSelectedUser(await apiRequest<UserDetail>(`/admin/users/${userId}`));
    } catch (caught) {
      setError(errorText(caught, 'Could not load user detail.'));
    } finally {
      setIsDrawerLoading(false);
    }
  }

  /** Refresh the currently-open drawer after an inline action. */
  async function refreshSelected() {
    if (!selectedUser) return;
    try {
      setSelectedUser(await apiRequest<UserDetail>(`/admin/users/${selectedUser.id}`));
    } catch (caught) {
      setError(errorText(caught, 'Could not refresh user detail.'));
    }
  }

  async function reviewResidencyInline(decision: 'VERIFIED' | 'REJECTED', note?: string) {
    if (!selectedUser) return;
    try {
      await apiRequest(`/admin/users/${selectedUser.id}/residency/review`, {
        method: 'POST',
        body: JSON.stringify({ decision, note: note?.trim() || undefined }),
      });
      setNotice(`Residency ${decision === 'VERIFIED' ? 'verified' : 'rejected'}.`);
      await refreshSelected();
    } catch (caught) {
      setError(errorText(caught, 'Could not review residency.'));
    }
  }

  async function updateTicketInline(ticketId: string, body: { status?: string }) {
    try {
      await apiRequest(`/admin/support-tickets/${ticketId}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
      await refreshSelected();
    } catch (caught) {
      setError(errorText(caught, 'Could not update ticket.'));
    }
  }

  async function updatePaymentInline(paymentId: string, body: { status?: string }) {
    try {
      await apiRequest(`/admin/payments/${paymentId}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
      await refreshSelected();
    } catch (caught) {
      setError(errorText(caught, 'Could not update payment.'));
    }
  }

  function openAddForm() {
    setAddForm({ email: '', fullName: '', phone: '', location: '', membershipStatus: 'ACTIVE_MEMBER', role: 'MEMBER', monthlyAmount: '', nextDueDate: '' });
    setCreatedInvite(null);
    setError(null);
    setNotice(null);
    setShowAddForm(true);
  }

  async function createUser() {
    setIsCreating(true);
    setError(null);
    try {
      const result = await apiRequest<{ userId: string; invitation: { to: string; setupUrl: string; temporaryPassword: string } }>('/admin/users', {
        method: 'POST',
        body: JSON.stringify(addForm),
      });
      setCreatedInvite(result.invitation);
      setNotice(`Created ${addForm.fullName || addForm.email}.`);
      await refreshUsers();
    } catch (caught) {
      setError(errorText(caught, 'Could not create user.'));
    } finally {
      setIsCreating(false);
    }
  }

  async function refreshUsers() {
    try {
      const data = await apiRequest<AdminOverview>('/admin/overview');
      setUsers(data.users);
    } catch {
      /* keep existing list on refresh failure */
    }
  }

  /**
   * Change a member's role from the Account tab, without going through Edit.
   *
   * Granting admin is not the same kind of act as fixing someone's phone number,
   * so it doesn't live in the same form: it applies on its own and asks first.
   * The Super Admin gate is enforced on the server; this only decides what's
   * worth rendering.
   */
  async function changeRole(nextRole: string) {
    if (!selectedUser || nextRole === selectedUser.role) return;
    const who = selectedUser.profile?.fullName ?? selectedUser.email;
    const gaining = ADMIN_ROLES.includes(nextRole);
    const losing = ADMIN_ROLES.includes(selectedUser.role) && !gaining;
    const question = gaining
      ? `Give ${who} ${roleLabel(nextRole)} access? They will be able to see and act on every member's data.`
      : losing
        ? `Remove admin access from ${who}?`
        : `Change ${who}'s role to ${roleLabel(nextRole)}?`;
    if (!window.confirm(question)) return;

    setIsSavingRole(true);
    setError(null);
    setNotice(null);
    try {
      await apiRequest(`/admin/users/${selectedUser.id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: nextRole }),
      });
      setNotice(`${who} is now ${roleLabel(nextRole)}.`);
      await Promise.all([refreshSelected(), refreshUsers()]);
    } catch (caught) {
      setError(errorText(caught, 'Could not change the role.'));
    } finally {
      setIsSavingRole(false);
    }
  }

  function startEditing() {
    if (!selectedUser) return;
    setEditForm({
      fullName: selectedUser.profile?.fullName ?? '',
      phone: selectedUser.profile?.phone ?? '',
      location: selectedUser.profile?.location ?? '',
      membershipStatus: selectedUser.membership?.status ?? 'APPLICANT',
      role: selectedUser.role,
      // Money as whole units in the field, converted on save.
      monthlyAmount:
        selectedUser.membership?.monthlyAmountCents != null
          ? String(selectedUser.membership.monthlyAmountCents / 100)
          : '',
      nextDueDate: selectedUser.membership?.dueDate ? selectedUser.membership.dueDate.slice(0, 10) : '',
    });
    setIsEditing(true);
    setNotice(null);
    setError(null);
  }

  async function saveUser() {
    if (!selectedUser || !editForm) return;
    setIsSaving(true);
    setError(null);
    try {
      // Role isn't sent: it changes from the Account card, which confirms first.
      const { monthlyAmount, nextDueDate, role: _role, ...rest } = editForm;
      const updated = await apiRequest<UserDetail>(`/admin/users/${selectedUser.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          ...rest,
          // Empty means "don't bill this member automatically", which is a real
          // answer — so it's sent as null rather than left out.
          monthlyAmountCents: monthlyAmount.trim() === '' ? null : Math.round(Number(monthlyAmount) * 100),
          nextDueDate: nextDueDate.trim() === '' ? null : nextDueDate,
        }),
      });
      setSelectedUser(updated);
      setIsEditing(false);
      setNotice('User updated.');
      await refreshUsers();
    } catch (caught) {
      setError(errorText(caught, 'Could not update user.'));
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteUser() {
    if (!selectedUser) return;
    const label = selectedUser.profile?.fullName ?? selectedUser.email;
    if (!window.confirm(`Permanently delete ${label} and all their data? This cannot be undone.`)) return;
    setIsDeleting(true);
    setError(null);
    try {
      await apiRequest(`/admin/users/${selectedUser.id}`, { method: 'DELETE' });
      setSelectedUser(null);
      setNotice(`Deleted ${label}.`);
      await refreshUsers();
    } catch (caught) {
      setError(errorText(caught, 'Could not delete user.'));
    } finally {
      setIsDeleting(false);
    }
  }

  function toggleSelect(userId: string) {
    setSelectedIds((current) => (current.includes(userId) ? current.filter((id) => id !== userId) : [...current, userId]));
  }

  async function bulkDelete() {
    const deletable = selectedIds.filter((id) => id !== currentUserId);
    if (deletable.length === 0) return;
    if (!window.confirm(`Permanently delete ${deletable.length} account${deletable.length === 1 ? '' : 's'} and all their data? This cannot be undone.`)) return;
    setIsBulkDeleting(true);
    setError(null);
    try {
      const result = await apiRequest<{ deleted: number }>('/admin/users/bulk-delete', {
        method: 'POST',
        body: JSON.stringify({ userIds: deletable }),
      });
      setSelectedIds([]);
      setSelectedUser(null);
      setNotice(`Deleted ${result.deleted} account${result.deleted === 1 ? '' : 's'}.`);
      await refreshUsers();
    } catch (caught) {
      setError(errorText(caught, 'Could not delete selected users.'));
    } finally {
      setIsBulkDeleting(false);
    }
  }

  const activeFilterConfig = userFilters.find((filter) => filter.id === activeFilter) ?? userFilters[0];
  const query = search.trim().toLowerCase();
  const filteredUsers = users
    .filter(activeFilterConfig.matches)
    .filter((user) => !query || (user.fullName ?? '').toLowerCase().includes(query) || user.email.toLowerCase().includes(query));
  const selectableUsers = filteredUsers.filter((user) => user.id !== currentUserId);
  const allSelected = selectableUsers.length > 0 && selectableUsers.every((user) => selectedIds.includes(user.id));

  function toggleSelectAll() {
    setSelectedIds(allSelected ? [] : selectableUsers.map((user) => user.id));
  }
  const countForFilter = (filterId: UserFilterId) => {
    const filter = userFilters.find((item) => item.id === filterId);
    return filter ? users.filter(filter.matches).length : 0;
  };

  return (
    <div className="page-stack admin-page">
      <PageHeader
        title="All users"
        description="Review members, applicants, account setup, housing, payments, meals, and support state."
        action={
          <button className="primary-button" onClick={openAddForm}>
            <UserPlus size={16} />
            Add user
          </button>
        }
      />
      {error ? (
        <div className="app-alert" role="alert">
          <span>{error}</span>
          <button type="button" className="app-alert__close" onClick={() => setError(null)} aria-label="Dismiss">×</button>
        </div>
      ) : null}
      {notice ? <section className="panel"><p className="form-success">{notice}</p></section> : null}

      {/* Referrals live here rather than as a seventh sidebar entry: it's a view
          of the same people, just organised by who brought them. */}
      <nav className="tab-row admin-group-tabs" aria-label="Members sections">
        <button
          className={view === 'people' ? 'tab-chip tab-chip--active' : 'tab-chip'}
          onClick={() => setView('people')}
        >
          People
        </button>
        <button
          className={view === 'referrals' ? 'tab-chip tab-chip--active' : 'tab-chip'}
          onClick={() => setView('referrals')}
        >
          Referrals
          {report ? <strong className="tab-chip__count">{report.totals.withReferral}</strong> : null}
        </button>
      </nav>

      {showAddForm ? (
        <div className="modal-overlay" role="presentation" onClick={() => setShowAddForm(false)}>
        <section className="profile-edit-modal" role="dialog" aria-modal="true" aria-label="Add user" onClick={(event) => event.stopPropagation()}>
          <div className="admin-panel__head">
            <div>
              <h2>Add user</h2>
              <p>Manually create a member account. They receive a setup link to choose their own password.</p>
            </div>
            <button className="icon-button" onClick={() => setShowAddForm(false)} aria-label="Close add user">
              <X size={18} />
            </button>
          </div>

          {createdInvite ? (
            <div className="invite-box">
              <p className="form-success">Account created for {createdInvite.to}.</p>
              <div className="detail-box">
                <div><span>Setup link</span><strong>{createdInvite.setupUrl}</strong></div>
                <div><span>Temporary password</span><strong>{createdInvite.temporaryPassword}</strong></div>
              </div>
              <p className="custom-plan-hint">Share the setup link (and temporary password) with the new member so they can set their own password.</p>
              <div className="user-edit-actions">
                <button className="ghost-button compact-button" onClick={() => setShowAddForm(false)}>Done</button>
                <button className="primary-button compact-button" onClick={openAddForm}>Add another</button>
              </div>
            </div>
          ) : (
            <>
              <div className="user-edit-form">
                <label>
                  Email *
                  <input type="email" value={addForm.email} onChange={(event) => setAddForm({ ...addForm, email: event.target.value })} placeholder="name@example.com" />
                </label>
                <label>
                  Full name
                  <input value={addForm.fullName} onChange={(event) => setAddForm({ ...addForm, fullName: event.target.value })} placeholder="Full name" />
                </label>
                <label>
                  Phone
                  <PhoneInput value={addForm.phone} onChange={(phone) => setAddForm({ ...addForm, phone })} />
                </label>
                <label>
                  Location
                  <input value={addForm.location} onChange={(event) => setAddForm({ ...addForm, location: event.target.value })} placeholder="Location" />
                </label>
                <label>
                  Membership status
                  <select value={addForm.membershipStatus} onChange={(event) => setAddForm({ ...addForm, membershipStatus: event.target.value })}>
                    {membershipStatusOptions.map((status) => (
                      <option key={status} value={status}>{statusLabel(status)}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Role {isSuperAdmin ? '' : '(Super Admin only)'}
                  <select value={addForm.role} disabled={!isSuperAdmin} onChange={(event) => setAddForm({ ...addForm, role: event.target.value })}>
                    {roleOptions.map((role) => (
                      <option key={role} value={role}>{roleLabel(role)}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="user-edit-actions">
                <button className="ghost-button compact-button" onClick={() => setShowAddForm(false)} disabled={isCreating}>Cancel</button>
                <button className="primary-button compact-button" onClick={() => void createUser()} disabled={isCreating || !addForm.email.trim()}>
                  {isCreating ? 'Creating…' : 'Create user'}
                </button>
              </div>
            </>
          )}
        </section>
        </div>
      ) : null}
      {isLoading ? <section className="panel">Loading users...</section> : null}
      {isDrawerLoading ? <section className="panel">Loading user information...</section> : null}

      {view === 'referrals' ? (
        <section className="panel all-users-panel">
          {!report ? (
            <p>Loading referrals…</p>
          ) : (
            <>
              <div className="detail-box">
                <div><span>Applications</span><strong>{report.totals.applications}</strong></div>
                <div><span>Came via a referral</span><strong>{report.totals.withReferral}</strong></div>
                <div><span>Applied directly</span><strong>{report.totals.withoutReferral}</strong></div>
                <div><span>Members referring</span><strong>{report.totals.referrers}</strong></div>
              </div>

              {report.referrers.length === 0 ? (
                <div className="empty-state">Nobody has been referred yet.</div>
              ) : null}

              {/* Ranked by people actually onboarded, not raw applications —
                  otherwise whoever shares the link widest looks best regardless
                  of whether any of them joined. */}
              {report.referrers.map((referrer) => {
                const open = openReferrer === referrer.userId;
                return (
                  <div className="referrer-row" key={referrer.userId}>
                    <button
                      className="referrer-row__head"
                      onClick={() => setOpenReferrer(open ? null : referrer.userId)}
                      aria-expanded={open}
                    >
                      <span className="referrer-row__id">
                        <strong>{referrer.name}</strong>
                        <span>{referrer.email}{referrer.referralCode ? ` · ${referrer.referralCode}` : ''}</span>
                      </span>
                      <span className="referrer-row__stats">
                        <span className="referrer-stat referrer-stat--good"><strong>{referrer.onboarded}</strong> onboarded</span>
                        <span className="referrer-stat"><strong>{referrer.inProgress}</strong> in progress</span>
                        <span className="referrer-stat"><strong>{referrer.rejected}</strong> rejected</span>
                        <span className="referrer-stat referrer-stat--total"><strong>{referrer.total}</strong> total</span>
                      </span>
                    </button>
                    {open ? (
                      <div className="referrer-row__people">
                        {referrer.people.map((person) => (
                          <div className="admin-user-list-row" key={person.applicationId}>
                            <FileText size={18} />
                            <div>
                              <strong>{person.fullName}</strong>
                              <span>{person.email} · Applied {formatDate(person.createdAt)}</span>
                            </div>
                            <StatusBadge tone={toneForStatus(person.status)}>{person.status}</StatusBadge>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </>
          )}
        </section>
      ) : null}

      {view === 'people' ? (
      <section className="panel all-users-panel">
        <div className="designation-search all-users-search">
          <Search size={16} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email…"
            aria-label="Search users"
          />
        </div>
        <div className="user-filter-bar" aria-label="User filters">
          <div className="tab-row">
          {userFilters.map((filter) => (
            <button
              className={activeFilter === filter.id ? 'user-filter-button user-filter-button--active' : 'user-filter-button'}
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
            >
              <span>{filter.label}</span>
              <strong>{countForFilter(filter.id)}</strong>
            </button>
          ))}
          </div>
        </div>


        <div className="all-users-list">
          {filteredUsers.length === 0 ? <div className="empty-state user-filter-empty">No users match this search or filter.</div> : null}
          {filteredUsers.map((user) => (
            <div className={selectedIds.includes(user.id) ? 'all-user-item all-user-item--selected' : 'all-user-item'} key={user.id}>
              {isSuperAdmin ? (
                <input
                  type="checkbox"
                  className="all-user-check"
                  checked={selectedIds.includes(user.id)}
                  disabled={user.id === currentUserId}
                  onChange={() => toggleSelect(user.id)}
                  aria-label={`Select ${user.fullName ?? user.email}`}
                />
              ) : null}
              <button className="all-user-row" onClick={() => void openUser(user.id)}>
                <span className="all-user-avatar">{(user.fullName ?? user.email).slice(0, 2).toUpperCase()}</span>
                <span>
                  <strong>
                    {user.fullName ?? user.email}
                    {isNewUser(user.createdAt) ? <span className="badge-new">NEW</span> : null}
                    {/* Only for admins. Tagging every ordinary member "MEMBER"
                        would put a badge on almost every row and tell you
                        nothing — the point is spotting who has access. */}
                    {ADMIN_ROLES.includes(user.role) ? <span className="badge-role">{roleLabel(user.role)}</span> : null}
                    {/* Visible in every view, not only under the filter: an
                        admin looking at one person shouldn't have to switch
                        tabs to find out how they arrived. */}
                    {user.signupSource === AFFILIATE_SIGNUP_SOURCE ? <span className="badge-source">AFFILIATE</span> : null}
                  </strong>
                  <small>{user.email} · Joined {formatDate(user.createdAt)}</small>
                </span>
                <StatusBadge tone={toneForStatus(user.residencyStatus)}>{user.residencyStatus}</StatusBadge>
                <StatusBadge tone={user.mustChangePassword ? 'attention' : 'good'}>{user.mustChangePassword ? 'Setup required' : 'Ready'}</StatusBadge>
              </button>
            </div>
          ))}
        </div>

        {/* Pinned to the bottom of the screen while anything is selected, so the
            actions stay in reach however far down the list the selection goes. */}
        {isSuperAdmin && selectedIds.length > 0 ? (
          <div className="selection-bar" role="region" aria-label="Selected members">
            <strong className="selection-bar__count">{selectedIds.length} selected</strong>
            {!allSelected ? (
              <button className="selection-bar__clear" onClick={toggleSelectAll}>Select all</button>
            ) : null}
            <button className="compact-button drawer-delete" disabled={isBulkDeleting} onClick={() => void bulkDelete()}>
              <Trash2 size={15} />
              {isBulkDeleting ? 'Deleting…' : `Delete ${selectedIds.length}`}
            </button>
            <button className="selection-bar__clear" onClick={() => setSelectedIds([])}>Clear</button>
          </div>
        ) : null}
      </section>
      ) : null}

      {selectedUser ? (
        <div className="drawer-overlay" role="presentation" onClick={() => setSelectedUser(null)}>
          <aside className="user-drawer" role="dialog" aria-modal="true" aria-label="User information" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-sticky-header">
              <button className="icon-button drawer-close" onClick={() => setSelectedUser(null)} aria-label="Close user detail">
                <X size={18} />
              </button>

              <header className="drawer-header">
                <span className="all-user-avatar all-user-avatar--large">{(selectedUser.profile?.fullName ?? selectedUser.email).slice(0, 2).toUpperCase()}</span>
                <div>
                  <h1>{selectedUser.profile?.fullName ?? selectedUser.email}</h1>
                  <p>{selectedUser.email}</p>
                </div>
                <div className="status-stack">
                  <StatusBadge tone={toneForStatus(selectedUser.residencyApplication?.status ?? 'NOT_STARTED')}>{selectedUser.residencyApplication?.status ?? 'NOT_STARTED'}</StatusBadge>
                  <StatusBadge tone={selectedUser.mustChangePassword ? 'attention' : 'good'}>{selectedUser.mustChangePassword ? 'Setup required' : 'Password set'}</StatusBadge>
                </div>
              </header>

              <div className="drawer-actions">
                {!isEditing ? (
                  <button className="ghost-button compact-button" onClick={startEditing}>
                    <Pencil size={15} />
                    Edit
                  </button>
                ) : null}
                {isSuperAdmin && currentUserId !== selectedUser.id ? (
                  <button className="compact-button drawer-delete" disabled={isDeleting} onClick={() => void deleteUser()}>
                    <Trash2 size={15} />
                    {isDeleting ? 'Deleting…' : 'Delete account'}
                  </button>
                ) : null}
              </div>
            </div>

            <div className="drawer-scroll">
              <nav className="admin-user-tabs">
                {userDrawerTabs.map((tab) => (
                  <button
                    className={activeUserTab === tab.id ? 'admin-user-tab admin-user-tab--active' : 'admin-user-tab'}
                    key={tab.id}
                    onClick={() => setActiveUserTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>

              {activeUserTab === 'account' ? (
                <>
                  <section className="admin-user-stat-grid">
                    <article className="admin-user-stat"><span>Payments</span><strong>{selectedUser.payments.length}</strong><p>{selectedUser.summary.openPayments} open</p></article>
                    <article className="admin-user-stat"><span>Apartment</span><strong>{selectedUser.assignedApartment ? '✓' : '—'}</strong><p>{selectedUser.assignedApartment?.apartment.name ?? 'No assignment'}</p></article>
                    <article className="admin-user-stat"><span>Support</span><strong>{selectedUser.summary.supportTickets}</strong><p>Tickets</p></article>
                  </section>
                  {isEditing && editForm ? (
                    <section className="panel">
                      <h2>Edit user</h2>
                      <div className="user-edit-form">
                        <label>
                          Full name
                          <input value={editForm.fullName} onChange={(event) => setEditForm({ ...editForm, fullName: event.target.value })} placeholder="Full name" />
                        </label>
                        <label>
                          Phone
                          <PhoneInput value={editForm.phone} onChange={(phone) => setEditForm({ ...editForm, phone })} />
                        </label>
                        <label>
                          Location
                          <input value={editForm.location} onChange={(event) => setEditForm({ ...editForm, location: event.target.value })} placeholder="Location" />
                        </label>
                        <label>
                          Membership status
                          <select value={editForm.membershipStatus} onChange={(event) => setEditForm({ ...editForm, membershipStatus: event.target.value })}>
                            {membershipStatusOptions.map((status) => (
                              <option key={status} value={status}>{statusLabel(status)}</option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Monthly membership (USD)
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={editForm.monthlyAmount}
                            onChange={(event) => setEditForm({ ...editForm, monthlyAmount: event.target.value })}
                            placeholder="Leave empty for no automatic billing"
                          />
                        </label>
                        <label>
                          Next invoice due
                          <input
                            type="date"
                            value={editForm.nextDueDate}
                            onChange={(event) => setEditForm({ ...editForm, nextDueDate: event.target.value })}
                          />
                          {/* The job bills this date and rolls it forward a
                              month, so it always shows the next one owed. */}
                        </label>
                      </div>
                      <div className="user-edit-actions">
                        <button className="ghost-button compact-button" onClick={() => setIsEditing(false)} disabled={isSaving}>Cancel</button>
                        <button className="primary-button compact-button" onClick={() => void saveUser()} disabled={isSaving}>
                          {isSaving ? 'Saving…' : 'Save changes'}
                        </button>
                      </div>
                    </section>
                  ) : (
                    <section className="panel account-panel">
                      <div className="account-panel__head">
                        <h2>Account</h2>
                        {/* Two ways to change things live on this card, so say
                            which is which instead of leaving it to guesswork. */}
                        <p>
                          {isSuperAdmin && currentUserId !== selectedUser.id
                            ? 'Role saves as soon as you pick it. Name, contact, membership and billing change with Edit.'
                            : 'Name, contact, membership and billing change with Edit.'}
                        </p>
                      </div>
                      <div className="detail-box">
                        <div>
                          <span>Role</span>
                          {isSuperAdmin && currentUserId !== selectedUser.id ? (
                            <select
                              className="role-select"
                              value={selectedUser.role}
                              disabled={isSavingRole}
                              onChange={(event) => void changeRole(event.target.value)}
                              aria-label="Role"
                            >
                              {roleOptions.map((role) => (
                                <option key={role} value={role}>{roleLabel(role)}</option>
                              ))}
                            </select>
                          ) : (
                            <strong>
                              {roleLabel(selectedUser.role)}
                              {/* Says why the control isn't there. */}
                              <small className="role-hint">
                                {currentUserId === selectedUser.id ? 'your own role' : 'only a Super Admin can change it'}
                              </small>
                            </strong>
                          )}
                        </div>
                        <div><span>Membership</span><strong>{selectedUser.membership?.status ? statusLabel(selectedUser.membership.status) : '—'}</strong></div>
                        <div><span>Phone</span><strong>{selectedUser.profile?.phone || '—'}</strong></div>
                        <div><span>Location</span><strong>{selectedUser.profile?.location || '—'}</strong></div>
                        <div><span>Email verified</span><strong>{selectedUser.emailVerifiedAt ? 'Yes' : 'No'}</strong></div>
                        <div><span>Joined</span><strong>{formatDate(selectedUser.createdAt)}</strong></div>
                      </div>
                    </section>
                  )}
                </>
              ) : null}

              {activeUserTab === 'referrals' ? (
                <section className="panel admin-user-list-panel">
                  <h2>Referrals</h2>
                  <div className="detail-box">
                    <div><span>Referral code</span><strong>{selectedUser.referralCode ?? '-'}</strong></div>
                    <div><span>Apply link</span><strong>{selectedUser.referralCode ? `${window.location.origin}/?ref=${selectedUser.referralCode}` : '-'}</strong></div>
                    {/* The other direction. You could always see who someone
                        brought in; where they came from was invisible. */}
                    <div>
                      <span>Came in via</span>
                      <strong>
                        {selectedUser.referredBy
                          ? `${selectedUser.referredBy.name}${selectedUser.referredBy.code ? ` (${selectedUser.referredBy.code})` : ''}`
                          : 'Applied directly'}
                      </strong>
                    </div>
                    <div><span>Applicants referred</span><strong>{selectedUser.referredApplications.length}</strong></div>
                  </div>
                  {selectedUser.referredApplications.length === 0 ? <div className="empty-state">No referred applicants yet.</div> : null}
                  {selectedUser.referredApplications.map((application) => (
                    <div className="admin-user-list-row" key={application.id}>
                      <FileText size={18} />
                      <div><strong>{application.fullName}</strong><span>{application.email} · Applied {formatDate(application.createdAt)}</span></div>
                      <StatusBadge tone={toneForStatus(application.status)}>{application.status}</StatusBadge>
                    </div>
                  ))}
                </section>
              ) : null}

              {activeUserTab === 'residency' ? (
                <section className="panel">
                  <h2>E-Residency</h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <StatusBadge tone={toneForStatus(selectedUser.residencyApplication?.status ?? 'NOT_STARTED')}>
                      {selectedUser.residencyApplication?.status ?? 'NOT_STARTED'}
                    </StatusBadge>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{selectedUser.residencyApplication?.stage ?? 'Not started'}</span>
                  </div>
                  <div className="next-step-list">
                    {(selectedUser.residencyApplication?.requiredNextSteps?.length ? selectedUser.residencyApplication.requiredNextSteps : ['No required next steps.']).map((step) => (
                      <div className="next-step" key={step}>{step}</div>
                    ))}
                  </div>
                  {selectedUser.residencyApplication && selectedUser.residencyApplication.status !== 'VERIFIED' ? (
                    <div className="button-row" style={{ marginTop: 12 }}>
                      <button className="primary-button compact-button" onClick={() => void reviewResidencyInline('VERIFIED')}>
                        Verify
                      </button>
                      <button className="ghost-button compact-button" onClick={() => {
                        const note = window.prompt('Rejection reason (optional):') ?? undefined;
                        void reviewResidencyInline('REJECTED', note);
                      }}>
                        Reject
                      </button>
                    </div>
                  ) : null}
                </section>
              ) : null}

              {activeUserTab === 'housing' ? (
                <section className="panel">
                  <h2>Housing</h2>
                  <div className="detail-box">
                    <div><span>Apartment</span><strong>{selectedUser.assignedApartment?.apartment.name ?? '-'}</strong></div>
                    <div><span>Status</span><strong>{selectedUser.assignedApartment?.apartment.availability ?? '-'}</strong></div>
                    <div><span>Move-in</span><strong>{formatCalendarDay(selectedUser.assignedApartment?.moveInDate, '-')}</strong></div>
                  </div>
                </section>
              ) : null}

              {activeUserTab === 'plans' ? (
                <>
                  <section className="panel">
                    <h2>Subscription</h2>
                    <div className="detail-box">
                      <div><span>Plan</span><strong>{selectedUser.subscriptionPlan?.planName ?? '-'}</strong></div>
                      <div><span>Status</span><strong>{selectedUser.subscriptionPlan?.status ?? '-'}</strong></div>
                      <div><span>Renewal</span><strong>{formatDate(selectedUser.subscriptionPlan?.renewalDate)}</strong></div>
                      <div><span>Community plans</span><strong>{selectedUser.communityPlans.length}</strong></div>
                    </div>
                  </section>
                  <section className="panel admin-user-list-panel">
                    <h2>Community plans</h2>
                    <p>All Builders Node community plan purchases for this user.</p>
                    {selectedUser.communityPlans.length === 0 ? <div className="empty-state">No community plans purchased yet.</div> : null}
                    {selectedUser.communityPlans.map((plan) => (
                      <div className="admin-user-list-row" key={plan.id}>
                        <FileText size={18} />
                        <div><strong>{plan.planName}</strong><span>{plan.source} · Purchased {formatDate(plan.purchasedAt)} · {formatMoney(plan.amountCents, plan.currency)}</span></div>
                        <StatusBadge tone={toneForStatus(plan.status)}>{plan.status}</StatusBadge>
                      </div>
                    ))}
                  </section>
                </>
              ) : null}

              {activeUserTab === 'payments' ? (
                <section className="panel admin-user-list-panel">
                  <h2>Payments</h2>
                  <p>Total paid: {formatMoney(selectedUser.summary.paidTotalCents)}</p>
                  {selectedUser.payments.length === 0 ? <div className="empty-state">No payment records yet.</div> : null}
                  {selectedUser.payments.map((payment) => (
                    <div className="admin-user-list-row" key={payment.id}>
                      <FileText size={18} />
                      <div><strong>{payment.description}</strong><span>{formatMoney(payment.amountCents, payment.currency)} · Due {formatCalendarDay(payment.dueDate, '-')}</span></div>
                      <StatusBadge tone={toneForStatus(payment.status)}>{payment.status}</StatusBadge>
                      {payment.status !== 'PAID' ? (
                        <button className="primary-button compact-button" onClick={() => void updatePaymentInline(payment.id, { status: 'PAID' })}>
                          Mark paid
                        </button>
                      ) : (
                        <button className="ghost-button compact-button" onClick={() => void updatePaymentInline(payment.id, { status: 'DUE' })}>
                          Reopen
                        </button>
                      )}
                    </div>
                  ))}
                </section>
              ) : null}

              {activeUserTab === 'meals' ? (
                <section className="admin-user-grid">
                  <article className="panel">
                    <h2>Meals</h2>
                    {selectedUser.meals.length === 0 ? <div className="empty-state">No meals assigned.</div> : null}
                    {selectedUser.meals.map((meal) => <div className="next-step" key={meal.id}><strong>{meal.day}</strong><span>{meal.meal}</span></div>)}
                  </article>
                  <article className="panel">
                    <h2>Cleaning</h2>
                    {selectedUser.cleaningSchedules.length === 0 ? <div className="empty-state">No cleaning schedule.</div> : null}
                    {selectedUser.cleaningSchedules.map((cleaning) => <div className="next-step" key={cleaning.id}><strong>{cleaning.frequency ?? 'Cleaning'}</strong><span>{cleaning.notes ?? '-'}</span></div>)}
                  </article>
                </section>
              ) : null}

              {activeUserTab === 'support' ? (
                <section className="panel admin-user-list-panel">
                  <h2>Support</h2>
                  {selectedUser.supportTickets.length === 0 ? <div className="empty-state">No support tickets yet.</div> : null}
                  {selectedUser.supportTickets.map((ticket) => (
                    <div className="admin-user-list-row" key={ticket.id}>
                      <FileText size={18} />
                      <div><strong>{ticket.subject}</strong><span>Created {formatDate(ticket.createdAt)}</span></div>
                      <select
                        value={ticket.status}
                        onChange={(event) => void updateTicketInline(ticket.id, { status: event.target.value })}
                        aria-label="Change ticket status"
                      >
                        <option value="OPEN">Open</option>
                        <option value="IN_PROGRESS">In progress</option>
                        <option value="RESOLVED">Resolved</option>
                      </select>
                    </div>
                  ))}
                </section>
              ) : null}
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
