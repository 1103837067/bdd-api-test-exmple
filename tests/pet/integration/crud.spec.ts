import { test, expect } from '../../../src/fixtures/api.fixture';
import { PetFactory } from '../../../src/factories/pet.factory';
import { SchemaValidator } from '../../../src/utils/schema-validator';
import * as allure from 'allure-js-commons';

test.describe('宠物 CRUD 操作', () => {
  const createdPetIds: number[] = [];
  const validator = new SchemaValidator();

  test.afterEach(async ({ api }) => {
    // 清理本套件创建的所有 Pet
    for (const id of createdPetIds) {
      await api.pet.deletePet(id).catch(() => {
        // 忽略删除错误
      });
    }
    createdPetIds.length = 0;
  });

  test('应该成功创建新宠物', async ({ api }) => {
    allure.epic('宠物管理');
    allure.feature('CRUD 操作');
    allure.story('创建宠物');
    allure.tags('宠物', '创建', '正向用例');

    const newPet = PetFactory.create();

    await allure.step('创建新宠物', async () => {
      const response = await api.pet.addPet(newPet);
      const pet = response.data;
      
      if (pet.id) {
        createdPetIds.push(pet.id);
      }

      await allure.step('验证响应数据', () => {
        expect(pet.name).toBe(newPet.name);
        expect(pet.status).toBe(newPet.status);
        expect(pet.photoUrls).toEqual(newPet.photoUrls);
        expect(pet.id).toBeDefined();
      });

      await allure.step('验证 Schema', () => {
        validator.validateRequest('/pet', 'POST', newPet);
        validator.validateResponse('/pet', 'POST', 200, pet);
      });

      await allure.attachment('创建的宠物信息', JSON.stringify(pet, null, 2), {
        contentType: 'application/json',
      });
    });
  });

  test('应该根据 ID 获取宠物信息', async ({ api }) => {
    allure.epic('宠物管理');
    allure.feature('CRUD 操作');
    allure.story('查询宠物');
    allure.tags('宠物', '查询', '正向用例');

    let petId: number;

    await allure.step('准备：创建一个宠物', async () => {
      const response = await api.pet.addPet(PetFactory.create());
      petId = response.data.id!;
      createdPetIds.push(petId);
    });

    await allure.step('根据 ID 查询宠物', async (stepContext) => {
      await stepContext.parameter('宠物 ID', String(petId));
      const response = await api.pet.getPetById(petId);
      const pet = response.data;

      expect(pet.id).toBe(petId);
      validator.validateResponse('/pet/{petId}', 'GET', 200, pet);

      await allure.attachment('查询到的宠物信息', JSON.stringify(pet, null, 2), {
        contentType: 'application/json',
      });
    });
  });

  test('查询不存在的宠物应该返回 404', async ({ api }) => {
    allure.epic('宠物管理');
    allure.feature('CRUD 操作');
    allure.story('查询宠物 - 异常场景');
    allure.tags('宠物', '查询', '负向用例');

    await allure.step('尝试查询不存在的宠物', async (stepContext) => {
      const nonExistentId = 999999999;
      await stepContext.parameter('宠物 ID', String(nonExistentId));

      await expect(api.pet.getPetById(nonExistentId)).rejects.toThrow();
    });
  });

  test('应该成功更新宠物信息', async ({ api }) => {
    allure.epic('宠物管理');
    allure.feature('CRUD 操作');
    allure.story('更新宠物');
    allure.tags('宠物', '更新', '正向用例');

    let petId: number;
    const originalPet = PetFactory.create();

    await allure.step('准备：创建一个宠物', async () => {
      const response = await api.pet.addPet(originalPet);
      petId = response.data.id!;
      createdPetIds.push(petId);
    });

    await allure.step('更新宠物信息', async () => {
      const updatedPet = { ...originalPet, id: petId, name: '更新后的名称', status: 'sold' as const };
      await api.pet.updatePet(updatedPet);

      const response = await api.pet.getPetById(petId);
      const result = response.data;
      
      expect(result.name).toBe('更新后的名称');
      expect(result.status).toBe('sold');

      await allure.attachment('更新后的宠物信息', JSON.stringify(result, null, 2), {
        contentType: 'application/json',
      });
    });
  });

  test('应该成功删除宠物', async ({ api }) => {
    allure.epic('宠物管理');
    allure.feature('CRUD 操作');
    allure.story('删除宠物');
    allure.tags('宠物', '删除', '正向用例');

    let petId: number;

    await allure.step('准备：创建一个宠物', async () => {
      const response = await api.pet.addPet(PetFactory.create());
      petId = response.data.id!;
    });

    await allure.step('删除宠物', async (stepContext) => {
      await stepContext.parameter('宠物 ID', String(petId));
      await api.pet.deletePet(petId);
    });

    await allure.step('验证宠物已被删除', async () => {
      await expect(api.pet.getPetById(petId)).rejects.toThrow();
    });
  });
});

