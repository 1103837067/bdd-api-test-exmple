import { faker } from '@faker-js/faker';
import type { Pet, Category, Tag } from '../generated/Api';

export class PetFactory {
  static create(overrides?: Partial<Pet>): Pet {
    return {
      name: faker.animal.dog(),
      photoUrls: [faker.image.url()],
      id: faker.number.int({ min: 10000, max: 999999 }),
      category: this.createCategory(),
      tags: [this.createTag()],
      status: faker.helpers.arrayElement(['available', 'pending', 'sold'] as const),
      ...overrides,
    };
  }

  static createCategory(overrides?: Partial<Category>): Category {
    return {
      id: faker.number.int({ min: 1, max: 100 }),
      name: faker.commerce.department(),
      ...overrides,
    };
  }

  static createTag(overrides?: Partial<Tag>): Tag {
    return {
      id: faker.number.int({ min: 1, max: 1000 }),
      name: faker.word.noun(),
      ...overrides,
    };
  }

  static createBatch(count: number, overrides?: Partial<Pet>): Pet[] {
    return Array.from({ length: count }, () => this.create(overrides));
  }

  static createWithStatus(status: 'available' | 'pending' | 'sold'): Pet {
    return this.create({ status });
  }

  static createMinimal(): Pet {
    return {
      name: faker.animal.dog(),
      photoUrls: [faker.image.url()],
    };
  }

  static createWithTags(tagCount: number): Pet {
    const tags = Array.from({ length: tagCount }, () => this.createTag());
    return this.create({ tags });
  }
}

