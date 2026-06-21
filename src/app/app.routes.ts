import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./presentation/layout/layout').then(m => m.LayoutComponent),
        children: [
            {
                path: '',
                loadComponent: () => import('./presentation/dashboard/dashboard').then(m => m.Dashboard),
                pathMatch: 'full'
            },
            {
                path: 'events/directory',
                loadComponent: () => import('./presentation/events/directory/events-directory').then(m => m.EventsDirectoryComponent)
            },
            {
                path: 'reports',
                loadComponent: () => import('./presentation/reports/reports').then(m => m.ReportsComponent)
            },
            {
                path: 'bookings',
                loadComponent: () => import('./presentation/bookings/bookings').then(m => m.BookingsComponent)
            }
        ]
    },
    { path: '**', redirectTo: '' }
];
