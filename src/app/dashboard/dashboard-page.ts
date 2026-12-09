import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { DashboardReports } from './dashboard-reports';

@Component({
  selector: 'app-dashboard-page',
  imports: [DecimalPipe],
  templateUrl: './dashboard-page.html',
})
export class DashboardPage {
  protected readonly reports = inject(DashboardReports);
}
