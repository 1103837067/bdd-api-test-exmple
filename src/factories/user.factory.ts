import { faker } from '@faker-js/faker';
import type { User } from '../generated/Api';

export class UserFactory {
  static create(overrides?: Partial<User>): User {
    const username = faker.internet.username().toLowerCase();
    return {
      id: faker.number.int({ min: 1, max: 999999 }),
      username,
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      email: faker.internet.email({ firstName: username }),
      password: faker.internet.password({ length: 12 }),
      phone: faker.phone.number(),
      userStatus: faker.number.int({ min: 0, max: 2 }),
      ...overrides,
    };
  }

  static createWithUsername(username: string): User {
    return this.create({ username });
  }

  static createBatch(count: number, overrides?: Partial<User>): User[] {
    return Array.from({ length: count }, () => this.create(overrides));
  }

  static createMinimal(): User {
    return {
      username: faker.internet.username().toLowerCase(),
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      email: faker.internet.email(),
      password: faker.internet.password(),
    };
  }

  static createForLogin(): User & { plainPassword: string } {
    const password = faker.internet.password({ length: 12 });
    return {
      ...this.create({ password }),
      plainPassword: password,
    };
  }
}

