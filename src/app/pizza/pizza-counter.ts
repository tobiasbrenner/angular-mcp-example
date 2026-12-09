import { Service, computed, declareExperimentalWebMcpTool, signal } from '@angular/core';
import * as z from 'zod';
import { jsonResult, textResult } from '../webmcp/tool-result';
import { parseToolInput, toInputSchema } from '../webmcp/zod-input';

export const MAX_PIZZAS_PER_ORDER = 10;

export const PizzaTopping = z.enum(['margherita', 'salami', 'funghi', 'veggie']);
export type PizzaTopping = z.infer<typeof PizzaTopping>;
export const PIZZA_TOPPINGS = PizzaTopping.options;

export const OrderPizzaInput = z.strictObject({
  count: z.number().int().min(1).max(MAX_PIZZAS_PER_ORDER).describe('Number of pizzas to order.'),
  topping: PizzaTopping.describe('The pizza topping.'),
});

export interface PizzaOrder {
  count: number;
  topping: PizzaTopping;
  orderedBy: 'human' | 'agent';
}

/**
 * Docs example: "Provide tools within services"
 * https://angular.dev/ai/webmcp#provide-tools-within-services
 *
 * `declareExperimentalWebMcpTool` registers the tools in the current injection
 * context (the root injector for this service) and unregisters them when that
 * context is destroyed. Note: root services are created lazily, so the tools
 * appear as soon as something injects `PizzaCounter` for the first time.
 */
@Service()
export class PizzaCounter {
  private readonly _orders = signal<readonly PizzaOrder[]>([
    { count: 4, topping: 'margherita', orderedBy: 'human' },
  ]);

  readonly orders = this._orders.asReadonly();
  readonly count = computed(() => this._orders().reduce((sum, order) => sum + order.count, 0));

  constructor() {
    declareExperimentalWebMcpTool({
      name: 'getPizzaCount',
      description:
        'Reads how many pizzas have been ordered for the meetup so far, grouped by topping.',
      annotations: { readOnlyHint: true },
      execute: () => jsonResult({ total: this.count(), byTopping: this.countByTopping() }),
    });

    declareExperimentalWebMcpTool({
      name: 'orderPizza',
      description: `Orders pizzas for the meetup. At most ${MAX_PIZZAS_PER_ORDER} pizzas per order.`,
      annotations: { consequentialHint: true },
      inputSchema: toInputSchema(OrderPizzaInput),
      execute: (args) => {
        const input = parseToolInput(OrderPizzaInput, args);
        if (!input.success) return input.error;

        const { count, topping } = input.data;
        this.order(count, topping, 'agent');
        return textResult(`Ordered ${count} × ${topping}. Total pizzas: ${this.count()}.`);
      },
    });
  }

  order(count: number, topping: PizzaTopping, orderedBy: PizzaOrder['orderedBy']): void {
    this._orders.update((orders) => [...orders, { count, topping, orderedBy }]);
  }

  private countByTopping(): Partial<Record<PizzaTopping, number>> {
    const result: Partial<Record<PizzaTopping, number>> = {};
    for (const { topping, count } of this._orders()) {
      result[topping] = (result[topping] ?? 0) + count;
    }
    return result;
  }
}
