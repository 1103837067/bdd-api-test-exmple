import { test, expect } from '../../../src/fixtures/api.fixture';
import * as allure from 'allure-js-commons';

test.describe('商店库存操作', () => {
  test('应该能获取库存状态', async ({ api }) => {
    allure.epic('商店管理');
    allure.feature('库存管理');
    allure.story('获取库存');
    allure.tags('商店', '库存', '查询', '正向用例');

    await allure.step('获取库存', async (stepContext) => {
      const response = await api.store.getInventory();
      const inventory = response.data;

      expect(typeof inventory).toBe('object');
      expect(inventory).not.toBeNull();

      // 验证返回的是状态到数量的映射
      Object.entries(inventory).forEach(([status, count]) => {
        expect(typeof status).toBe('string');
        expect(typeof count).toBe('number');
        expect(count).toBeGreaterThanOrEqual(0);
      });

      await allure.attachment('库存数据', JSON.stringify(inventory, null, 2), {
        contentType: 'application/json',
      });
      await stepContext.parameter('状态数量', String(Object.keys(inventory).length));
    });
  });

  test('库存中应该包含有效的宠物状态', async ({ api }) => {
    allure.epic('商店管理');
    allure.feature('库存管理');
    allure.story('验证库存状态');
    allure.tags('商店', '库存', '验证');

    await allure.step('获取并验证库存状态', async (stepContext) => {
      const response = await api.store.getInventory();
      const inventory = response.data;

      const validStatuses = ['available', 'pending', 'sold'];
      const inventoryStatuses = Object.keys(inventory);

      // 检查是否包含至少一个有效状态
      const hasValidStatus = inventoryStatuses.some((status) =>
        validStatuses.includes(status)
      );

      expect(hasValidStatus).toBe(true);

      await stepContext.parameter('找到的状态', inventoryStatuses.join(', '));
    });
  });
});

