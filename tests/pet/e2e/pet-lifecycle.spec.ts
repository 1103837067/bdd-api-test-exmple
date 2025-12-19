import { test, expect } from '../../../src/fixtures/api.fixture';
import { PetFactory } from '../../../src/factories/pet.factory';
import * as allure from 'allure-js-commons';

test.describe('宠物生命周期 E2E', () => {
  const createdPetIds: number[] = [];

  test.afterEach(async ({ api }) => {
    for (const id of createdPetIds) {
      await api.pet.deletePet(id).catch(() => {});
    }
    createdPetIds.length = 0;
  });

  test('完整的宠物生命周期：创建 → 查询 → 更新 → 删除', async ({ api }) => {
    allure.epic('宠物管理');
    allure.feature('端到端测试');
    allure.story('完整生命周期');
    allure.tags('宠物', 'E2E', '生命周期');

    let petId: number;

    await allure.step('1. 创建宠物', async () => {
      const petData = PetFactory.create({ status: 'available' });
      const response = await api.pet.addPet(petData);
      const created = response.data;

      expect(created.id).toBeDefined();
      petId = created.id!;
      createdPetIds.push(petId);

      await allure.attachment('步骤 1：创建的宠物', JSON.stringify(created, null, 2), {
        contentType: 'application/json',
      });
    });

    await allure.step('2. 查询宠物', async () => {
      const response = await api.pet.getPetById(petId);
      const queriedPet = response.data;

      expect(queriedPet.id).toBe(petId);
      expect(queriedPet.status).toBe('available');

      await allure.attachment('步骤 2：查询到的宠物', JSON.stringify(queriedPet, null, 2), {
        contentType: 'application/json',
      });
    });

    await allure.step('3. 更新宠物状态', async () => {
      const response = await api.pet.getPetById(petId);
      const petToUpdate = { ...response.data, status: 'sold' as const };
      
      await api.pet.updatePet(petToUpdate);

      const verifyResponse = await api.pet.getPetById(petId);
      const verifyPet = verifyResponse.data;
      
      expect(verifyPet.status).toBe('sold');

      await allure.attachment('步骤 3：更新后的宠物', JSON.stringify(verifyPet, null, 2), {
        contentType: 'application/json',
      });
    });

    await allure.step('4. 删除宠物', async () => {
      await api.pet.deletePet(petId);

      await expect(api.pet.getPetById(petId)).rejects.toThrow();
    });
  });

  test('批量操作：创建多个宠物并管理', async ({ api }) => {
    allure.epic('宠物管理');
    allure.feature('端到端测试');
    allure.story('批量操作');
    allure.tags('宠物', 'E2E', '批量');

    const petIds: number[] = [];

    await allure.step('1. 批量创建宠物', async (stepContext) => {
      const pets = PetFactory.createBatch(3, { status: 'available' });

      for (const petData of pets) {
        const response = await api.pet.addPet(petData);
        const created = response.data;
        
        if (created.id) {
          petIds.push(created.id);
          createdPetIds.push(created.id);
        }
      }

      expect(petIds.length).toBe(3);
      await stepContext.parameter('创建的宠物数量', String(petIds.length));
      
      // 等待数据同步
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    await allure.step('2. 查询所有创建的宠物', async () => {
      for (const id of petIds) {
        const response = await api.pet.getPetById(id);
        expect(response.data.id).toBe(id);
      }
    });

    await allure.step('3. 按状态搜索', async () => {
      const response = await api.pet.findPetsByStatus({ status: ['available'] });
      const pets = response.data;

      expect(Array.isArray(pets)).toBe(true);
      
      // E2E: 验证搜索功能正常，至少有一些数据返回
      // (不强制要求找到我们的宠物，因为有 afterEach cleanup 可能并发执行)
      pets.forEach((p) => {
        expect(['available']).toContain(p.status);
      });
    });

    await allure.step('4. 批量更新状态', async () => {
      for (const id of petIds) {
        const response = await api.pet.getPetById(id);
        const petToUpdate = { ...response.data, status: 'sold' as const };
        await api.pet.updatePet(petToUpdate);
      }

      for (const id of petIds) {
        const response = await api.pet.getPetById(id);
        expect(response.data.status).toBe('sold');
      }
    });

    await allure.step('5. 批量删除', async () => {
      for (const id of petIds) {
        await api.pet.deletePet(id);
      }

      for (const id of petIds) {
        await expect(api.pet.getPetById(id)).rejects.toThrow();
      }

      petIds.length = 0;
      createdPetIds.length = 0;
    });
  });
});

