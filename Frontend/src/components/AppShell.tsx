import { ArrowLeft, Bell, LayoutGrid, LogOut, Menu, Moon, Pencil, Settings as SettingsIcon, Share2, ShieldCheck, Sun, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ADMIN_ROLES, allNavItems, isAdminPage, navSections, pageForPath, type NavItem, type PageId } from '../data/dashboard';
import { useAdminCounters, useMarkNotificationsRead, useNotifications } from '../lib/queries';
import { useEscapeToClose } from '../lib/useModalA11y';
import { ReferralModal } from './ReferralModal';

function formatWhen(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

type AppShellProps = {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  isDark: boolean;
  setIsDark: (value: boolean) => void;
  menuOpen: boolean;
  setMenuOpen: (value: boolean) => void;
  currentUserId?: string | null;
  currentUserRole?: string | null;
  currentUserLabel?: string | null;
  currentUserEmail?: string | null;
  referralCode?: string | null;
  onLogout?: () => void;
  children: ReactNode;
};

export function AppShell({
  activePage,
  setActivePage,
  isDark,
  setIsDark,
  menuOpen,
  setMenuOpen,
  currentUserId,
  currentUserRole,
  currentUserLabel,
  currentUserEmail,
  referralCode,
  onLogout,
  children,
}: AppShellProps) {
  const isAdmin = ADMIN_ROLES.includes(currentUserRole ?? '');
  const avatarInitial = currentUserLabel?.trim().charAt(0).toUpperCase() || '?';

  /**
   * Admin is a separate mode, not extra rows bolted onto the member sidebar.
   * Showing both areas at once made a ten-item rail where every label wrapped,
   * and left an admin permanently looking at navigation they weren't using.
   * You're in whichever area the current page belongs to; the avatar menu is
   * how you cross between them.
   */
  const inAdminMode = isAdmin && isAdminPage(activePage);
  const memberItems = navSections.find((section) => section.id === 'members')?.items ?? [];
  const adminItems = navSections.find((section) => section.id === 'admin')?.items ?? [];
  const navItems = inAdminMode ? adminItems : memberItems;

  // A grouped item (Inbox / Settings) owns several sub-pages — match on those too.
  const isNavActive = (item: NavItem) => (item.matches ?? [item.id]).includes(activePage);
  // Pages reached from the avatar menu rather than the nav have no nav label;
  // name them rather than falling back to a "Dashboard" that isn't there.
  const currentLabel =
    allNavItems.find(isNavActive)?.label ??
    ({ myProfile: 'Your profile', security: 'Settings', pass: 'Member pass' } as Partial<Record<PageId, string>>)[activePage] ??
    'Home';

  // Pending counts for the sidebar badges. Admin-only, refreshed on the same
  // cadence as notifications.
  //
  // Undefined means "we don't know" — a failed request must not render as 0, or
  // an admin reads a broken fetch as "nothing to do" and walks away from real
  // work. React Query keeps the last good counts through a failed refetch.
  const { data: attention } = useAdminCounters(isAdmin && Boolean(currentUserId));
  const badgeFor = (item: NavItem): number | null => {
    if (!item.badgeKeys?.length) return null;
    if (!attention) return null;
    return item.badgeKeys.reduce((sum, key) => sum + (attention[key] ?? 0), 0);
  };

  // Total waiting work, shown on the "Admin panel" entry. Without it, an admin
  // in member view would have no sign that a queue needs them — the sidebar
  // badges that used to say so aren't on screen in this mode.
  const adminPending = attention ? Object.values(attention).reduce((sum, n) => sum + n, 0) : null;

  const [accountOpen, setAccountOpen] = useState(false);
  const [referralOpen, setReferralOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  // Overflow sheet on mobile: the bottom bar holds five tabs, and the admin area
  // has six. The sheet lists all of them so nothing is reachable only from it.
  const [adminSheetOpen, setAdminSheetOpen] = useState(false);
  useEscapeToClose(adminSheetOpen, () => setAdminSheetOpen(false));

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const { data: notifications } = useNotifications(currentUserId);
  const notifItems = notifications?.items ?? [];
  const unread = notifications?.unread ?? 0;
  const markRead = useMarkNotificationsRead(currentUserId);

  useEffect(() => {
    if (!accountOpen) return;
    function onDocClick(event: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [accountOpen]);

  useEffect(() => {
    if (!notifOpen) return;
    function onDocClick(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [notifOpen]);

  // Polling, background pausing and refresh-on-return all come from the query
  // layer now (see useNotifications / useAdminCounters) — the hand-rolled
  // intervals and visibilitychange listeners this used to keep are gone.

  function toggleNotifications() {
    const opening = !notifOpen;
    setNotifOpen(opening);
    // Opening the panel marks everything read; the badge clears optimistically.
    if (opening && unread > 0 && currentUserId) markRead.mutate();
  }

  const inviteLink = referralCode ? `${window.location.origin}/?ref=${referralCode}` : '';

  function go(page: PageId) {
    setActivePage(page);
    setMenuOpen(false);
  }

  return (
    // Everything inside the signed-in app is somebody's personal data —
    // applicants' passports, payments, addresses, the admin's view of all of
    // it. Clarity records page text unless told otherwise, so the whole shell
    // is masked. index.html also skips loading Clarity when a session starts
    // on an app URL; this covers a visitor who signs in after it has loaded.
    <div className="app-shell" data-clarity-mask="true">
      <aside className={`sidebar ${menuOpen ? 'sidebar--open' : ''}`}>
        <div className="brand-row">
          <button
            className="brand-mark"
            onClick={() => go(isAdmin ? 'adminDashboard' : 'profile')}
            aria-label={isAdmin ? 'Go to admin dashboard' : 'Go to your home'}
          >
            <img src="/terminus-logo-small.svg" alt="" />
          </button>
          <div className="brand-copy">
            <strong>Builders Node</strong>
            <span>{inAdminMode ? 'Admin' : 'Community OS'}</span>
          </div>
          <button className="icon-button sidebar-close" onClick={() => setMenuOpen(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="nav-list" aria-label={inAdminMode ? 'Admin navigation' : 'Main navigation'}>
          <div className="nav-section">
            {navItems.map((item) => {
              const Icon = item.icon;
              const badge = badgeFor(item);
              return (
                <button
                  key={item.id}
                  className={isNavActive(item) ? 'nav-item nav-item--active' : 'nav-item'}
                  onClick={() => go(item.id)}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                  {badge !== null && badge > 0 ? (
                    <span className="nav-item__badge">{badge > 99 ? '99+' : badge}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </nav>
      </aside>

      {menuOpen ? <button className="scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} /> : null}

      <main className="main-area">
        <header className="top-menu">
          <div className="top-menu-left">
            <button className="top-menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Open menu">
              <Menu size={20} />
            </button>
            <div className="breadcrumb">
              <strong>{currentLabel}</strong>
            </div>
          </div>
          <div className="top-menu-actions">
            <div className="notif-menu" ref={notifRef}>
              <button
                className="top-icon-button"
                aria-label={`Notifications${unread > 0 ? ` (${unread} unread)` : ''}`}
                aria-expanded={notifOpen}
                onClick={() => void toggleNotifications()}
              >
                <Bell size={17} />
                {unread > 0 ? <span className="notif-badge">{unread > 9 ? '9+' : unread}</span> : null}
              </button>

              {notifOpen ? (
                <div className="notif-dropdown" role="menu">
                  <div className="notif-dropdown__head"><strong>Notifications</strong></div>
                  {notifItems.length === 0 ? (
                    <p className="notif-empty">You&apos;re all caught up.</p>
                  ) : (
                    <div className="notif-list">
                      {notifItems.map((n) => (
                        <button
                          key={n.id}
                          className={n.readAt ? 'notif-item' : 'notif-item notif-item--unread'}
                          onClick={() => {
                            setNotifOpen(false);
                            if (n.link) go(pageForPath(n.link) ?? 'profile');
                          }}
                        >
                          <span className={`notif-dot notif-dot--${n.type}`} />
                          <span className="notif-item__body">
                            <strong>{n.title}</strong>
                            {n.body ? <span>{n.body}</span> : null}
                            <time>{formatWhen(n.createdAt)}</time>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
            <div className="account-menu" ref={accountRef}>
              <button
                className="top-avatar"
                onClick={() => setAccountOpen((open) => !open)}
                aria-label="Account menu"
                aria-expanded={accountOpen}
              >
                <span>{avatarInitial}</span>
              </button>

              {accountOpen ? (
                <div className="account-dropdown" role="menu">
                  <div className="account-dropdown__head">
                    <div className="top-avatar account-dropdown__avatar"><span>{avatarInitial}</span></div>
                    <div className="account-dropdown__id">
                      <strong>{currentUserLabel ?? 'Your account'}</strong>
                      {currentUserEmail ? <span>{currentUserEmail}</span> : null}
                    </div>
                  </div>

                  {referralCode ? (
                    <button className="account-dropdown__invite" onClick={() => { setAccountOpen(false); setReferralOpen(true); }}>
                      <Share2 size={16} />
                      Invite &amp; earn
                    </button>
                  ) : null}

                  {/* Crossing between the two areas. The pending count is here so
                      an admin working in member view still sees a queue filling up. */}
                  {isAdmin ? (
                    <>
                      <div className="account-dropdown__sep" />
                      {inAdminMode ? (
                        <button
                          className="account-dropdown__item"
                          onClick={() => { setAccountOpen(false); go('profile'); }}
                        >
                          <ArrowLeft size={16} />
                          Member view
                        </button>
                      ) : (
                        <button
                          className="account-dropdown__item account-dropdown__item--admin"
                          onClick={() => { setAccountOpen(false); go('adminDashboard'); }}
                        >
                          <ShieldCheck size={16} />
                          Admin panel
                          {adminPending !== null && adminPending > 0 ? (
                            <span className="account-dropdown__count">{adminPending > 99 ? '99+' : adminPending}</span>
                          ) : null}
                        </button>
                      )}
                    </>
                  ) : null}

                  <div className="account-dropdown__sep" />

                  <button
                    className="account-dropdown__item"
                    onClick={() => { setAccountOpen(false); go('myProfile'); }}
                  >
                    <Pencil size={16} />
                    Your profile
                  </button>
                  <button className="account-dropdown__item" onClick={() => { setAccountOpen(false); go('security'); }}>
                    <SettingsIcon size={16} />
                    Settings
                  </button>
                  <button className="account-dropdown__item" onClick={() => setIsDark(!isDark)}>
                    {isDark ? <Sun size={16} /> : <Moon size={16} />}
                    {isDark ? 'Light mode' : 'Dark mode'}
                  </button>

                  {onLogout ? (
                    <>
                      <div className="account-dropdown__sep" />
                      <button className="account-dropdown__item account-dropdown__item--danger" onClick={() => { setAccountOpen(false); onLogout(); }}>
                        <LogOut size={16} />
                        Log out
                      </button>
                    </>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </header>
        <div className="main-content">{children}</div>
      </main>

      {/* Mobile bottom tab bar. It carries whichever area you're in — the member
          tabs, or the admin ones. Admin has six entries and the bar holds five,
          so the last slot opens a sheet with the full set. */}
      <nav className="bottom-nav" aria-label="Primary">
        {(inAdminMode ? navItems.slice(0, 4) : navItems).map((item) => {
          const Icon = item.icon;
          const active = isNavActive(item);
          return (
            <button
              key={item.id}
              className={active ? 'bottom-nav__item bottom-nav__item--active' : 'bottom-nav__item'}
              onClick={() => go(item.id)}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={20} />
              <span>{item.shortLabel ?? item.label}</span>
            </button>
          );
        })}
        {inAdminMode ? (
          <button
            className={adminItems.slice(4).some(isNavActive) ? 'bottom-nav__item bottom-nav__item--active' : 'bottom-nav__item'}
            onClick={() => setAdminSheetOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={adminSheetOpen}
          >
            <LayoutGrid size={20} />
            <span>More</span>
          </button>
        ) : null}
      </nav>

      {adminSheetOpen ? (
        <div className="admin-sheet-overlay" role="presentation" onClick={() => setAdminSheetOpen(false)}>
          <div className="admin-sheet" role="dialog" aria-modal="true" aria-label="Admin tools" onClick={(event) => event.stopPropagation()}>
            <div className="admin-sheet__handle" aria-hidden="true" />
            <div className="admin-sheet__grid">
              {adminItems.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item);
                return (
                  <button
                    key={item.id}
                    className={active ? 'admin-sheet__item admin-sheet__item--active' : 'admin-sheet__item'}
                    onClick={() => { setAdminSheetOpen(false); go(item.id); }}
                  >
                    <span className="admin-sheet__icon"><Icon size={22} /></span>
                    <span className="admin-sheet__label">{item.label}</span>
                  </button>
                );
              })}
              <button
                className="admin-sheet__item"
                onClick={() => { setAdminSheetOpen(false); go('profile'); }}
              >
                <span className="admin-sheet__icon"><ArrowLeft size={22} /></span>
                <span className="admin-sheet__label">Member view</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {referralOpen && currentUserId ? (
        <ReferralModal
          userId={currentUserId}
          inviteLink={inviteLink}
          referralCode={referralCode ?? ''}
          onClose={() => setReferralOpen(false)}
        />
      ) : null}
    </div>
  );
}
