import { DatePipe, DecimalPipe, JsonPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ToolUsageTracker } from '../webmcp/tool-usage-tracker';

@Component({
  selector: 'app-usage-page',
  imports: [DatePipe, DecimalPipe, JsonPipe],
  templateUrl: './usage-page.html',
})
export class UsagePage {
  protected readonly tracker = inject(ToolUsageTracker);
}
