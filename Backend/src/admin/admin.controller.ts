import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { AdminGuard } from './admin.guard';
import { AdminService } from './admin.service';
import { SuperAdminOnly } from './super-admin.decorator';

@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('overview')
  overview() {
    return this.admin.overview();
  }

  /** Counts only — what the sidebar badge polls. See AdminService.counters(). */
  @Get('counters')
  counters() {
    return this.admin.counters();
  }

  /** Who brought whom, with per-referrer counts. See AdminService.referrals(). */
  /**
   * Also served as /admin/invites: ad and privacy blockers drop browser
   * requests whose URL says "referral", "affiliate" or "campaign" — the
   * preflight reaches us, the real request never leaves the browser, and the
   * admin shows "Failed to fetch". The client uses the neutral names; the old
   * ones stay for anything already pointing at them.
   */
  @Get(['referrals', 'invites'])
  referrals() {
    return this.admin.referrals();
  }

  @Post('applications/:applicationId/send-credentials')
  sendCredentials(@Param('applicationId') applicationId: string) {
    return this.admin.sendCredentials(applicationId);
  }

  @SuperAdminOnly()
  @Post('applications/:applicationId/activate')
  activateMembership(@Param('applicationId') applicationId: string) {
    return this.admin.activateMembership(applicationId);
  }

  @Post('applications/:applicationId/note')
  setApplicationNote(@Param('applicationId') applicationId: string, @Body() body: { note?: string }) {
    return this.admin.setApplicationNote(applicationId, body.note);
  }

  /**
   * `notify: false` approves without the booking email, or declines without
   * the decline email — see AdminService.firstCheck.
   */
  @Post('applications/:applicationId/first-check')
  firstCheck(
    @Param('applicationId') applicationId: string,
    @Body() body: { approved: boolean; notify?: boolean },
  ) {
    return this.admin.firstCheck(applicationId, body.approved, { notify: body.notify });
  }

  /** Follow-up email for an approved applicant who hasn't booked their call. */
  @Post('applications/:applicationId/remind-meeting')
  remindMeeting(@Param('applicationId') applicationId: string) {
    return this.admin.remindMeeting(applicationId);
  }

  /** Conversation → Meeting. A marker only; nothing is sent. */
  @Post('applications/:applicationId/meeting-scheduled')
  markMeetingScheduled(@Param('applicationId') applicationId: string) {
    return this.admin.markMeetingScheduled(applicationId);
  }

  @Post('applications/:applicationId/online-meeting-check')
  onlineMeetingCheck(
    @Param('applicationId') applicationId: string,
    @Body() body: { approved: boolean; notify?: boolean },
  ) {
    return this.admin.onlineMeetingCheck(applicationId, body.approved, { notify: body.notify });
  }

  /** The link and the amount it asks for; both remembered for a resend. */
  @Post('applications/:applicationId/send-payment-link')
  sendPaymentLink(
    @Param('applicationId') applicationId: string,
    @Body() body: { paymentLink?: string; amountCents?: number },
    @Req() request: Request & { adminAccess?: { role: string } },
  ) {
    return this.admin.sendPaymentLink(applicationId, body ?? {}, request.adminAccess);
  }

  @SuperAdminOnly()
  @Post('applications/:applicationId/confirm-payment')
  confirmPayment(@Param('applicationId') applicationId: string) {
    return this.admin.confirmPayment(applicationId);
  }

  @Get('apartments')
  listApartments() {
    return this.admin.listApartments();
  }

  @Post('apartments')
  createApartment(
    @Body() body: { name?: string; description?: string; priceCents?: number; currency?: string; availability?: string; bedrooms?: number; bathrooms?: number; squareFeet?: number; unitTypeId?: string },
  ) {
    return this.admin.createApartment(body);
  }

  @Get('unit-types')
  listUnitTypes() {
    return this.admin.listUnitTypes();
  }

  @Post('unit-types')
  createUnitType(@Body() body: { name?: string; priceCents?: number; bedrooms?: number; bathrooms?: number; squareFeet?: number; description?: string }) {
    return this.admin.createUnitType(body);
  }

  @Patch('unit-types/:typeId')
  updateUnitType(@Param('typeId') typeId: string, @Body() body: { name?: string; priceCents?: number; bedrooms?: number; bathrooms?: number; squareFeet?: number | null; description?: string }) {
    return this.admin.updateUnitType(typeId, body);
  }

  @Delete('unit-types/:typeId')
  deleteUnitType(@Param('typeId') typeId: string) {
    return this.admin.deleteUnitType(typeId);
  }

  @Patch('apartments/:apartmentId')
  updateApartment(
    @Param('apartmentId') apartmentId: string,
    @Body() body: { name?: string; description?: string; availability?: string; unitTypeId?: string | null; priceCents?: number; currency?: string; bedrooms?: number; bathrooms?: number; squareFeet?: number | null },
  ) {
    return this.admin.updateApartment(apartmentId, body);
  }

  @Delete('apartments/:apartmentId')
  deleteApartment(@Param('apartmentId') apartmentId: string) {
    return this.admin.deleteApartment(apartmentId);
  }

  @Post('apartments/:apartmentId/assign')
  assignResident(@Param('apartmentId') apartmentId: string, @Body() body: { userId?: string; moveInDate?: string }) {
    return this.admin.assignResident(apartmentId, body.userId, body.moveInDate);
  }

  @Post('apartments/:apartmentId/unassign')
  unassignResident(@Param('apartmentId') apartmentId: string, @Body() body: { userId?: string }) {
    return this.admin.unassignResident(apartmentId, body.userId);
  }

  @Get('residency-reviews')
  listResidencyReviews() {
    return this.admin.listResidencyReviews();
  }

  @Get('notifications')
  listRecentNotifications(@Query('limit') limit?: string, @Query('offset') offset?: string) {
    // Both are parsed loosely and clamped in the service — a bad query string
    // should give the first page, not a 500.
    return this.admin.listRecentNotifications(
      limit ? Number(limit) : undefined,
      offset ? Number(offset) : undefined,
    );
  }

  @Post('notifications')
  composeNotification(@Body() body: {
    audience?: 'member' | 'all-members';
    userId?: string;
    type?: 'info' | 'success' | 'warning';
    title?: string;
    message?: string;
    link?: string;
  }, @Req() request: Request & { adminAccess?: { role: string } }) {
    return this.admin.composeNotification(body, request.adminAccess);
  }

  @Get('support-tickets')
  listSupportTickets(@Query('status') status?: string) {
    return this.admin.listSupportTickets(status);
  }

  @Post('support-tickets/:ticketId/reply')
  replyToTicket(@Param('ticketId') ticketId: string, @Body() body: { message?: string }) {
    return this.admin.replyToTicket(ticketId, body.message);
  }

  @Patch('support-tickets/:ticketId')
  updateSupportTicket(
    @Param('ticketId') ticketId: string,
    @Body() body: { status?: string; adminNote?: string },
  ) {
    return this.admin.updateSupportTicket(ticketId, body);
  }

  @Get('payments')
  listPayments(@Query('status') status?: string) {
    return this.admin.listPayments(status);
  }

  @SuperAdminOnly()
  @Post('payments')
  createPayment(@Body() body: { userId?: string; amountCents?: number; currency?: string; dueDate?: string; description?: string; status?: string; payUrl?: string }) {
    return this.admin.createPayment(body);
  }

  @SuperAdminOnly()
  @Patch('payments/:paymentId')
  updatePayment(
    @Param('paymentId') paymentId: string,
    @Body() body: { status?: string; adminNote?: string },
  ) {
    return this.admin.updatePayment(paymentId, body);
  }

  @Post('users/:userId/residency/review')
  reviewResidency(@Param('userId') userId: string, @Body() body: { decision?: string; note?: string }) {
    return this.admin.reviewResidency(userId, body.decision, body.note);
  }

  @Get('settings/global')
  globalSettings() {
    return this.admin.getGlobalSettings();
  }

  /**
   * Dry-run preview for a global-plan change — returns { affectedMembers, sampleEmails }
   * so the admin sees "This will affect N members" before hitting Apply.
   */
  @Get('settings/global/affected-members')
  globalPlanAffected() {
    return this.admin.previewGlobalPlanAffected();
  }

  @SuperAdminOnly()
  @Put('settings/global/meal-plan')
  setGlobalMealPlan(
    @Body() body: { planId?: string; custom?: { name?: string; weeklyPriceCents?: number; mealsLabel?: string } },
  ) {
    return this.admin.setGlobalMealPlan(body.planId, body.custom);
  }

  @SuperAdminOnly()
  @Put('settings/global/cleaning-plan')
  setGlobalCleaningPlan(@Body() body: { planId?: string }) {
    return this.admin.setGlobalCleaningPlan(body.planId);
  }

  @SuperAdminOnly()
  @Put('settings/global/batch')
  setBatch(@Body() body: { startDate?: string; label?: string }) {
    return this.admin.setBatch(body);
  }

  /** What an affiliate earns per person who joins through them. */
  @SuperAdminOnly()
  @Put(['settings/global/affiliate-reward', 'settings/global/partner-reward'])
  setAffiliateReward(@Body() body: { rewardCents?: number; currency?: string }) {
    return this.admin.setAffiliateReward(body);
  }

  @Post('users/:userId/designations')
  designateUser(
    @Param('userId') userId: string,
    @Body() body: {
      apartmentName?: string;
      mealPlan?: string;
      mealPlanId?: string;
      mealStartDate?: string;
      cleaningPlan?: string;
      cleaningPlanId?: string;
    },
  ) {
    return this.admin.designateUser(userId, body);
  }

  @Patch('users/:userId/role')
  updateUserRole(
    @Param('userId') userId: string,
    @Body() body: { role?: string },
    // userId matters here: a Super Admin must not be able to demote themselves.
    @Req() request: Request & { adminAccess?: { userId?: string; role: string; via: 'key' | 'session' } },
  ) {
    return this.admin.updateUserRole(userId, body.role, request.adminAccess);
  }

  /**
   * One member's full record — what the Members drawer opens with. The route
   * had been dropped while the drawer was unreachable; the drawer is back, so
   * clicking a member answered "Cannot GET /admin/users/:id".
   */
  @Get('users/:userId')
  userDetail(@Param('userId') userId: string) {
    return this.admin.userDetail(userId);
  }

  @Patch('users/:userId')
  updateUser(
    @Param('userId') userId: string,
    @Body() body: { fullName?: string; phone?: string; location?: string; membershipStatus?: string; role?: string; monthlyAmountCents?: number | null; nextDueDate?: string | null },
    @Req() request: Request & { adminAccess?: { userId?: string; role: string; via: 'key' | 'session' } },
  ) {
    return this.admin.updateUser(userId, body, request.adminAccess);
  }

  @Post('users')
  createUser(
    @Body() body: { email?: string; fullName?: string; phone?: string; location?: string; role?: string; membershipStatus?: string },
    @Req() request: Request & { adminAccess?: { userId?: string; role: string; via: 'key' | 'session' } },
  ) {
    return this.admin.createUser(body, request.adminAccess);
  }

  @Post('applications/bulk-delete')
  deleteApplications(
    @Body() body: { applicationIds?: string[] },
    @Req() request: Request & { adminAccess?: { userId?: string; role: string; via: 'key' | 'session' } },
  ) {
    return this.admin.deleteApplications(body.applicationIds ?? [], request.adminAccess);
  }

  /**
   * Delete the application itself, leaving any account alone. The two are
   * separate rows — see AdminService.deleteApplication.
   */
  @Delete('applications/:applicationId')
  deleteApplication(
    @Param('applicationId') applicationId: string,
    @Req() request: Request & { adminAccess?: { userId?: string; role: string; via: 'key' | 'session' } },
  ) {
    return this.admin.deleteApplication(applicationId, request.adminAccess);
  }

  @Post('users/bulk-delete')
  deleteUsers(
    @Body() body: { userIds?: string[] },
    @Req() request: Request & { adminAccess?: { userId?: string; role: string; via: 'key' | 'session' } },
  ) {
    return this.admin.deleteUsers(body.userIds ?? [], request.adminAccess);
  }

  @Delete('users/:userId')
  deleteUser(
    @Param('userId') userId: string,
    @Req() request: Request & { adminAccess?: { userId?: string; role: string; via: 'key' | 'session' } },
  ) {
    return this.admin.deleteUser(userId, request.adminAccess);
  }
}
