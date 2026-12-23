import { Routes } from '@angular/router';
import { roleGuard, unauthenticatedGuard } from './guards/auth.guard';
import { AdminDashboardPage } from './pages/admin-dashboard/admin-dashboard.page';
import { EmployeeDashboardPage } from './pages/employee-dashboard/employee-dashboard.page';
import { LoginPage } from './pages/login/login.page';
import { PlaceholderPage } from './pages/placeholder/placeholder.page';
import { PortalLayout } from './shared/portal-layout/portal-layout.component';
import { BusManagementPage } from './pages/admin-management/bus-management/bus-management.page';
import { EmployeeManagementPage } from './pages/admin-management/employee-management/employee-management.page';
import { PricingManagementPage } from './pages/admin-management/pricing-management/pricing-management.page';
import { BusEnquiryPage } from './pages/employee-module/bus-enquiry/bus-enquiry.page';
import { BusDetailsPage } from './pages/employee-module/bus-details/bus-details.page';
import { TicketBookingPage } from './pages/employee-module/ticket-booking/ticket-booking.page';
import { BookingConfirmationPage } from './pages/employee-module/booking-confirmation/booking-confirmation.page';
import { TicketDetailsPage } from './pages/employee-module/ticket-details/ticket-details.page';
import { PrintTicketPage } from './pages/employee-module/print-ticket/print-ticket.page';
import { TicketCancellationPage } from './pages/employee-module/ticket-cancellation/ticket-cancellation.page';
import { SearchRecordsPage } from './pages/employee-module/search-records/search-records.page';
import { ChangePasswordPage } from './pages/employee-module/change-password/change-password.page';
import { LandingPage } from './pages/landing/landing.page';
import { AboutPage } from './pages/about/about.page';
import { OnlineBookingPage } from './pages/services/online-booking/online-booking.page';
import { PriceListPage } from './pages/services/price-list/price-list.page';
import { CancellationPolicyPage } from './pages/services/cancellation-policy/cancellation-policy.page';
import { FaqsPage } from './pages/services/faqs/faqs.page';

export const routes: Routes = [
  { path: '', component: LandingPage, pathMatch: 'full' },
  { path: 'about', component: AboutPage },
  { path: 'services/online-booking', component: OnlineBookingPage },
  { path: 'services/price-list', component: PriceListPage },
  { path: 'services/cancellation-policy', component: CancellationPolicyPage },
  { path: 'services/faqs', component: FaqsPage },
  { path: 'login', component: LoginPage, canActivate: [unauthenticatedGuard] },
  { path: 'admin/login', component: LoginPage, canActivate: [unauthenticatedGuard], data: { role: 'admin' } },
  { path: 'employee/login', component: LoginPage, canActivate: [unauthenticatedGuard], data: { role: 'employee' } },
  {
    path: 'admin',
    component: PortalLayout,
    canActivate: [roleGuard],
    data: { role: 'admin' },
    children: [
      { path: 'dashboard', component: AdminDashboardPage, data: { title: 'Dashboard' } },
      { path: 'buses', component: BusManagementPage, data: { title: 'Bus Management' } },
      { path: 'buses/create', component: BusManagementPage, data: { title: 'Add Bus' } },
      { path: 'buses/edit/:id', component: BusManagementPage, data: { title: 'Edit Bus' } },
      { path: 'employees', component: EmployeeManagementPage, data: { title: 'Employee Management' } },
      { path: 'employees/create', component: EmployeeManagementPage, data: { title: 'Add Employee' } },
      { path: 'employees/edit/:id', component: EmployeeManagementPage, data: { title: 'Edit Employee' } },
      { path: 'pricing', component: PricingManagementPage, data: { title: 'Price Management' } },
      { path: 'pricing/create', component: PricingManagementPage, data: { title: 'Add Price' } },
      { path: 'pricing/edit/:id', component: PricingManagementPage, data: { title: 'Edit Price' } },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  {
    path: 'employee',
    component: PortalLayout,
    canActivate: [roleGuard],
    data: { role: 'employee' },
    children: [
      { path: 'dashboard', component: EmployeeDashboardPage, data: { title: 'Dashboard' } },
      {
        path: 'enquiry',
        component: BusEnquiryPage,
        data: { title: 'Bus Enquiry' },
      },
      {
        path: 'bus-enquiry',
        redirectTo: 'enquiry',
        pathMatch: 'full',
      },
      {
        path: 'buses/:id',
        component: BusDetailsPage,
        data: { title: 'Bus Details' },
      },
      {
        path: 'booking',
        component: TicketBookingPage,
        data: { title: 'Ticket Booking' },
      },
      {
        path: 'ticket-booking',
        redirectTo: 'booking',
        pathMatch: 'full',
      },
      {
        path: 'booking/confirmation/:id',
        component: BookingConfirmationPage,
        data: { title: 'Booking Confirmation' },
      },
      {
        path: 'tickets/:id',
        component: TicketDetailsPage,
        data: { title: 'Ticket Details' },
      },
      {
        path: 'tickets/:id/print',
        component: PrintTicketPage,
        data: { title: 'Print Ticket' },
      },
      {
        path: 'ticket-cancellation',
        component: TicketCancellationPage,
        data: { title: 'Ticket Cancellation' },
      },
      {
        path: 'cancellation',
        component: TicketCancellationPage,
        data: { title: 'Ticket Cancellation' },
      },
      {
        path: 'search-records',
        component: SearchRecordsPage,
        data: { title: 'Search Records' },
      },
      {
        path: 'search',
        component: SearchRecordsPage,
        data: { title: 'Search Records' },
      },
      {
        path: 'change-password',
        component: ChangePasswordPage,
        data: { title: 'Change Password' },
      },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  { path: '**', redirectTo: '' },
];
