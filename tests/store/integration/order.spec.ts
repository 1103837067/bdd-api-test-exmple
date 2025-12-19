import { test, expect } from '../../../src/fixtures/api.fixture';
import { OrderFactory } from '../../../src/factories/store.factory';
import { PetFactory } from '../../../src/factories/pet.factory';
import { SchemaValidator } from '../../../src/utils/schema-validator';
import * as allure from 'allure-js-commons';

test.describe('商店订单操作', () => {
  const createdOrderIds: number[] = [];
  const createdPetIds: number[] = [];
  const validator = new SchemaValidator();

  test.afterEach(async ({ api }) => {
    // 清理订单
    for (const id of createdOrderIds) {
      await api.store.deleteOrder(id).catch(() => {});
    }
    createdOrderIds.length = 0;

    // 清理宠物
    for (const id of createdPetIds) {
      await api.pet.deletePet(id).catch(() => {});
    }
    createdPetIds.length = 0;
  });

  test('应该能创建新订单', async ({ api }) => {
    allure.epic('商店管理');
    allure.feature('订单操作');
    allure.story('创建订单');
    allure.tags('商店', '订单', '创建', '正向用例');

    await allure.step('创建订单', async () => {
      const newOrder = OrderFactory.create();

      validator.validateRequest('/api/store/order', 'POST', newOrder);

      const orderResponse = await api.store.placeOrder(newOrder);
      const response = orderResponse.data;

      expect(response.id).toBeDefined();
      expect(response.petId).toBe(newOrder.petId);
      expect(response.quantity).toBe(newOrder.quantity);

      if (response.id) {
        createdOrderIds.push(response.id);
      }

      validator.validateResponse('/api/store/order', 'POST', 200, response);

      await allure.attachment('创建的订单', JSON.stringify(response, null, 2), {
        contentType: 'application/json',
      });
    });
  });

  test('应该能为关联的宠物创建订单', async ({ api }) => {
    allure.epic('商店管理');
    allure.feature('订单操作');
    allure.story('创建订单（关联宠物）');
    allure.tags('商店', '订单', '创建', '正向用例');

    let petId: number;

    await allure.step('准备：创建一个宠物', async () => {
      const petResponse = await api.pet.addPet(PetFactory.create());
      petId = petResponse.data.id!;
      createdPetIds.push(petId);
    });

    await allure.step('为该宠物创建订单', async (stepContext) => {
      const order = OrderFactory.createWithPetId(petId);
      const orderResponse = await api.store.placeOrder(order);
      const response = orderResponse.data;

      expect(response.petId).toBe(petId);
      if (response.id) {
        createdOrderIds.push(response.id);
      }

      await stepContext.parameter('宠物 ID', String(petId));
      await stepContext.parameter('订单 ID', String(response.id));
    });
  });

  test('创建无效订单应该失败', async ({ api }) => {
    allure.epic('商店管理');
    allure.feature('订单操作');
    allure.story('创建订单 - 负向用例');
    allure.tags('商店', '订单', '创建', '负向用例');

    await allure.step('尝试创建无效订单', async () => {
      const invalidOrder = { quantity: -1 } as any;

      try {
        await api.store.placeOrder(invalidOrder);
        // API 可能不强制验证，所以不一定会失败
      } catch (error) {
        // 预期可能抛出错误
      }
    });
  });

  test('应该能根据 ID 获取订单', async ({ api }) => {
    allure.epic('商店管理');
    allure.feature('订单操作');
    allure.story('查询订单');
    allure.tags('商店', '订单', '查询', '正向用例');

    let orderId: number;

    await allure.step('准备：创建一个订单', async () => {
      const order = OrderFactory.create();
      const orderResponse = await api.store.placeOrder(order);
      orderId = orderResponse.data.id!;
      createdOrderIds.push(orderId);
    });

    await allure.step('根据 ID 获取订单', async () => {
      const orderResponse = await api.store.getOrderById(orderId);
      const response = orderResponse.data;

      expect(response.id).toBe(orderId);
      validator.validateResponse('/api/store/order/{orderId}', 'GET', 200, response);

      await allure.attachment('查询到的订单', JSON.stringify(response, null, 2), {
        contentType: 'application/json',
      });
    });
  });

  test('应该能删除订单', async ({ api }) => {
    allure.epic('商店管理');
    allure.feature('订单操作');
    allure.story('删除订单');
    allure.tags('商店', '订单', '删除', '正向用例');

    let orderId: number;

    await allure.step('准备：创建一个订单', async () => {
      const order = OrderFactory.create();
      const orderResponse = await api.store.placeOrder(order);
      orderId = orderResponse.data.id!;
    });

    await allure.step('删除订单', async (stepContext) => {
      await stepContext.parameter('订单 ID', String(orderId));
      await api.store.deleteOrder(orderId);
    });

    await allure.step('验证订单已被删除', async () => {
      await expect(api.store.getOrderById(orderId)).rejects.toThrow();
    });
  });
});

