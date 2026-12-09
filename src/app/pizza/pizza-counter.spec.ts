import { TestBed } from '@angular/core/testing';
import { FakeModelContext, flushRegistrations } from '../../testing/fake-model-context';
import { setupWebMcpTest, teardownWebMcpTest } from '../../testing/webmcp-test-setup';
import { PizzaCounter } from './pizza-counter';

describe('PizzaCounter tools', () => {
  let context: FakeModelContext;
  let pizza: PizzaCounter;

  beforeEach(async () => {
    context = await setupWebMcpTest();
  });

  afterEach(() => teardownWebMcpTest());

  it('registers its tools only once the root service is created', async () => {
    expect(await context.toolNames()).toEqual([]);

    pizza = TestBed.inject(PizzaCounter);
    await flushRegistrations();

    expect(await context.toolNames()).toEqual(['getPizzaCount', 'orderPizza']);
  });

  it('orders pizza on behalf of the agent', async () => {
    pizza = TestBed.inject(PizzaCounter);
    await flushRegistrations();

    expect(await context.call('orderPizza', { count: 3, topping: 'veggie' })).toBe(
      'Ordered 3 × veggie. Total pizzas: 7.',
    );
    expect(pizza.orders().at(-1)).toEqual({ count: 3, topping: 'veggie', orderedBy: 'agent' });
    expect(JSON.parse(await context.call('getPizzaCount'))).toEqual({
      total: 7,
      byTopping: { margherita: 4, veggie: 3 },
    });
  });

  it('rejects invalid orders', async () => {
    pizza = TestBed.inject(PizzaCounter);
    await flushRegistrations();

    const result = await context.call('orderPizza', { count: 100, topping: 'pineapple' });

    expect(result).toContain('Invalid input');
    expect(result).toContain('at count');
    expect(result).toContain('at topping');
    expect(pizza.count()).toBe(4);
  });
});
