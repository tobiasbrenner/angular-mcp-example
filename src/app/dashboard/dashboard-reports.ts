import { DestroyRef, Service, computed, inject, signal } from '@angular/core';
import { AttendeeRegistry } from '../meetup/attendee-registry';
import { TalkCatalog } from '../meetup/talk-catalog';
import { PizzaCounter } from '../pizza/pizza-counter';

export interface DashboardExport {
  exportedBy: 'human' | 'agent';
  exportedAt: string;
  csv: string;
}

/**
 * Not provided in root on purpose: it is provided on the `dashboard` route, so it lives
 * in the route's environment injector – exactly like the route's WebMCP tools.
 */
@Service({ autoProvided: false })
export class DashboardReports {
  private readonly attendees = inject(AttendeeRegistry);
  private readonly pizza = inject(PizzaCounter);
  private readonly talks = inject(TalkCatalog);

  readonly stats = computed(() => {
    const attendees = this.attendees.count();
    const pizzas = this.pizza.count();
    return {
      attendees,
      pizzaEaters: this.attendees.pizzaEaters(),
      pizzas,
      talks: this.talks.talks().length,
      slicesPerPizzaEater: this.attendees.pizzaEaters()
        ? (pizzas * 8) / this.attendees.pizzaEaters()
        : 0,
    };
  });

  readonly lastExport = signal<DashboardExport | null>(null);

  constructor() {
    inject(DestroyRef).onDestroy(() =>
      console.info(
        '[DashboardReports] route injector destroyed – route-level WebMCP tools are gone.',
      ),
    );
  }

  export(exportedBy: DashboardExport['exportedBy']): DashboardExport {
    const stats = this.stats();
    const csv = [
      'metric,value',
      `attendees,${stats.attendees}`,
      `pizza_eaters,${stats.pizzaEaters}`,
      `pizzas,${stats.pizzas}`,
      `talks,${stats.talks}`,
      `slices_per_pizza_eater,${stats.slicesPerPizzaEater.toFixed(1)}`,
    ].join('\n');

    const result: DashboardExport = { exportedBy, exportedAt: new Date().toISOString(), csv };
    this.lastExport.set(result);
    return result;
  }
}
