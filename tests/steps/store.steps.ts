import { Given, When, Then, expect } from '../fixtures';
import { OrderFactory } from '../../src/factories/store.factory';

// Given 步骤
Given('系统中存在一个订单', async ({ api, store }) => {
  const orderData = OrderFactory.create();
  const response = await api.store.placeOrder(orderData);
  store.orderId = response.data.id;
  store.order = response.data;
});

// When 步骤
When('我创建一个新订单', async ({ api, store }) => {
  const orderData = OrderFactory.create();
  store.response = await api.store.placeOrder(orderData);
  store.orderId = store.response.data.id;
});

When('我根据 ID 查询该订单', async ({ api, store }) => {
  store.response = await api.store.getOrderById(store.orderId);
});

When('我删除该订单', async ({ api, store }) => {
  store.response = await api.store.deleteOrder(store.orderId);
});

// Then 步骤
Then('订单状态应该是 {string}', async ({ store }, status: string) => {
  expect(store.response.data.status).toBe(status);
});

Then('响应应该包含订单 ID', async ({ store }) => {
  expect(store.response.data.id).toBeDefined();
});

Then('返回的订单 ID 应该匹配', async ({ store }) => {
  expect(store.response.data.id).toBe(store.orderId);
});

// 库存相关步骤
When('我查询商店库存', async ({ api, store }) => {
  store.response = await api.store.getInventory();
});

Then('返回的数据应该是对象类型', async ({ store }) => {
  expect(typeof store.response.data).toBe('object');
});

Then('库存数据应该包含数值类型的库存数量', async ({ store }) => {
  const inventory = store.response.data;
  const values = Object.values(inventory);
  expect(values.length).toBeGreaterThan(0);
  values.forEach(value => {
    expect(typeof value).toBe('number');
  });
});
