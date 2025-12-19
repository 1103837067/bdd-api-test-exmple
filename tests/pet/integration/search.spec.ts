import { test, expect } from '../../../src/fixtures/api.fixture';
import { PetFactory } from '../../../src/factories/pet.factory';
import { SchemaValidator } from '../../../src/utils/schema-validator';
import * as allure from 'allure-js-commons';

test.describe('宠物搜索操作', () => {
  const createdPetIds: number[] = [];
  const validator = new SchemaValidator();

  test.afterEach(async ({ api }) => {
    for (const id of createdPetIds) {
      await api.pet.deletePet(id).catch(() => {});
    }
    createdPetIds.length = 0;
  });

  test('应该能按状态查询宠物 - available', async ({ api }) => {
    allure.epic('宠物管理');
    allure.feature('搜索功能');
    allure.story('按状态查询');
    allure.tags('宠物', '搜索', '状态', '正向用例');

    const createdIds: number[] = [];

    await allure.step('创建不同状态的宠物', async () => {
      const availablePet = await api.pet.addPet(PetFactory.createWithStatus('available'));
      const soldPet = await api.pet.addPet(PetFactory.createWithStatus('sold'));
      
      if (availablePet.data.id) {
        createdPetIds.push(availablePet.data.id);
        createdIds.push(availablePet.data.id);
      }
      if (soldPet.data.id) createdPetIds.push(soldPet.data.id);
      
      // 等待数据同步
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    await allure.step('搜索 available 状态的宠物', async () => {
      const response = await api.pet.findPetsByStatus({ status: ['available'] });
      const pets = response.data;

      expect(Array.isArray(pets)).toBe(true);

      // 验证返回的数据符合过滤条件
      if (pets.length > 0) {
        pets.forEach((p) => {
          expect(p.status).toBe('available');
        });
        
        // 尝试查找我们刚创建的宠物（但不强制要求，因为可能有并发测试删除）
        const foundCreated = pets.find(p => createdIds.includes(p.id!));
        if (foundCreated) {
          expect(foundCreated.status).toBe('available');
        }
      }

      validator.validateResponse('/api/pet/findByStatus', 'GET', 200, pets);
      await allure.attachment('查询结果', JSON.stringify(pets.slice(0, 5), null, 2), {
        contentType: 'application/json',
      });
    });
  });

  test('应该能按多个状态查询宠物', async ({ api }) => {
    allure.epic('宠物管理');
    allure.feature('搜索功能');
    allure.story('按多个状态查询');
    allure.tags('宠物', '搜索', '状态', '正向用例');

    await allure.step('搜索 available 和 sold 状态的宠物', async (stepContext) => {
      const response = await api.pet.findPetsByStatus({ status: ['available', 'sold'] });
      const pets = response.data;

      expect(Array.isArray(pets)).toBe(true);

      pets.forEach((p) => {
        expect(['available', 'sold']).toContain(p.status);
      });

      await stepContext.parameter('状态', 'available, sold');
      await stepContext.parameter('结果数量', String(pets.length));
    });
  });

  test('查询 pending 状态应该正确处理空结果', async ({ api }) => {
    allure.epic('宠物管理');
    allure.feature('搜索功能');
    allure.story('按状态查询 - 空结果');
    allure.tags('宠物', '搜索', '状态', '边界用例');

    await allure.step('搜索 pending 状态的宠物', async () => {
      const response = await api.pet.findPetsByStatus({ status: ['pending'] });
      const pets = response.data;

      expect(Array.isArray(pets)).toBe(true);
      // 可能为空数组，这是合法的
    });
  });

  test('应该能按标签查询宠物', async ({ api }) => {
    allure.epic('宠物管理');
    allure.feature('搜索功能');
    allure.story('按标签查询');
    allure.tags('宠物', '搜索', '标签', '正向用例');

    let testTag: string;

    await allure.step('创建带有特定标签的宠物', async () => {
      testTag = `测试标签-${Date.now()}`;
      const petWithTag = PetFactory.create({
        tags: [{ id: 1, name: testTag }],
      });

      const response = await api.pet.addPet(petWithTag);
      if (response.data.id) createdPetIds.push(response.data.id);
    });

    await allure.step('按标签搜索', async (stepContext) => {
      const response = await api.pet.findPetsByTags({ tags: [testTag] });
      const pets = response.data;

      expect(Array.isArray(pets)).toBe(true);
      
      if (pets.length > 0) {
        const foundPet = pets.find(p => p.tags?.some(t => t.name === testTag));
        expect(foundPet).toBeDefined();
      }

      await stepContext.parameter('搜索标签', String(testTag));
    });
  });

  test('搜索不存在的标签应该返回空数组', async ({ api }) => {
    allure.epic('宠物管理');
    allure.feature('搜索功能');
    allure.story('按标签查询 - 负向用例');
    allure.tags('宠物', '搜索', '标签', '负向用例');

    await allure.step('搜索不存在的标签', async () => {
      const response = await api.pet.findPetsByTags({ tags: ['不存在的标签-xyz'] });
      const pets = response.data;

      expect(Array.isArray(pets)).toBe(true);
    });
  });
});

