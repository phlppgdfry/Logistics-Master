import { Component, ChangeDetectionStrategy } from '@angular/core';
import { DashboardComponent } from './dashboard/dashboard.component';

@Component({
    selector: 'app-root',
    imports: [DashboardComponent],
    changeDetection: ChangeDetectionStrategy.Eager,
    template: `<app-dashboard></app-dashboard>`
})
export class AppComponent {}
