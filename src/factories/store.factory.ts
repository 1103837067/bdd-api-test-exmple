import { faker } from '@faker-js/faker';
import type { Order } from '../generated/Api';

export class OrderFactory {
  static create(overrides?: Partial<Order>): Order {
    return {
      id: faker.number.int({ min: 1, max: 10 }),
      petId: faker.number.int({ min: 1, max: 1000 }),
      quantity: faker.number.int({ min: 1, max: 10 }),
      shipDate: faker.date.future().toISOString(),
      status: faker.helpers.arrayElement(['placed', 'approved', 'delivered'] as const),
      complete: faker.datatype.boolean(),
      ...overrides,
    };
  }

  static createWithPetId(petId: number): Order {
    return this.create({ petId });
  }

  static createWithStatus(status: 'placed' | 'approved' | 'delivered'): Order {
    return this.create({ status });
  }

  static createPlaced(petId?: number): Order {
    return this.create({
      petId,
      status: 'placed',
      complete: false,
    });
  }

  static createBatch(count: number, overrides?: Partial<Order>): Order[] {
    return Array.from({ length: count }, () => this.create(overrides));
  }

  static createMinimal(): Order {
    return {
      petId: faker.number.int({ min: 1, max: 1000 }),
      quantity: 1,
      status: 'placed',
    };
  }
}

