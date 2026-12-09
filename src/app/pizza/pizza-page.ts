import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, max, min, required } from '@angular/forms/signals';
import { MAX_PIZZAS_PER_ORDER, PIZZA_TOPPINGS, PizzaCounter, PizzaTopping } from './pizza-counter';

@Component({
  selector: 'app-pizza-page',
  imports: [FormField, FormRoot],
  templateUrl: './pizza-page.html',
})
export class PizzaPage {
  protected readonly pizza = inject(PizzaCounter);
  protected readonly toppings = PIZZA_TOPPINGS;

  private readonly order = signal<{ count: number; topping: PizzaTopping }>({
    count: 1,
    topping: 'margherita',
  });

  protected readonly orderForm = form(
    this.order,
    (f) => {
      required(f.count);
      min(f.count, 1, { message: 'Order at least one pizza.' });
      max(f.count, MAX_PIZZAS_PER_ORDER, {
        message: `At most ${MAX_PIZZAS_PER_ORDER} pizzas per order.`,
      });
    },
    {
      submission: {
        action: async (order) => {
          const { count, topping } = order().value();
          this.pizza.order(count, topping, 'human');
          return undefined;
        },
      },
    },
  );
}
