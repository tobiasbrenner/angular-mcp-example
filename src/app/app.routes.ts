import { Routes } from '@angular/router';
import { DashboardReports } from './dashboard/dashboard-reports';
import { provideDashboardTools } from './dashboard/dashboard-tools';

export const routes: Routes = [
  {
    path: '',
    title: 'Angular WebMCP Support',
    loadComponent: () => import('./home/home-page').then((m) => m.HomePage),
  },
  {
    path: 'talks',
    title: 'Talks',
    loadComponent: () => import('./talks/talks-page').then((m) => m.TalksPage),
  },
  {
    path: 'dashboard',
    title: 'Organizer dashboard',
    loadComponent: () => import('./dashboard/dashboard-page').then((m) => m.DashboardPage),
    // Example 2: route-scoped tools (and the route-scoped service they use).
    providers: [DashboardReports, provideDashboardTools()],
  },
  {
    path: 'pizza',
    title: 'Pizza tracker',
    loadComponent: () => import('./pizza/pizza-page').then((m) => m.PizzaPage),
  },
  {
    path: 'rsvp',
    title: 'RSVP',
    loadComponent: () => import('./rsvp/rsvp-page').then((m) => m.RsvpPage),
  },
  {
    path: 'attendees',
    title: 'Attendees',
    loadComponent: () => import('./attendees/attendees-page').then((m) => m.AttendeesPage),
  },
  {
    path: 'questions',
    title: 'Q&A',
    loadComponent: () => import('./questions/questions-page').then((m) => m.QuestionsPage),
  },
  {
    path: 'usage',
    title: 'Tool usage',
    loadComponent: () => import('./usage/usage-page').then((m) => m.UsagePage),
  },
  { path: '**', redirectTo: '' },
];
