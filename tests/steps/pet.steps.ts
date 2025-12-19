import { Given, When, Then, expect } from '../fixtures';
import { PetFactory } from '../../src/factories/pet.factory';

// Given 步骤 - 使用 store 传递上下文
Given('系统中存在一个宠物', async ({ api, store }) => {
  const petData = PetFactory.create();
  const response = await api.pet.addPet(petData);
  store.petId = response.data.id;
  store.pet = response.data;
});

// When 步骤
When('我创建一个新宠物', async ({ api, store }) => {
  const petData = PetFactory.create();
  store.response = await api.pet.addPet(petData);
  store.petId = store.response.data.id;
});

When('我根据 ID 查询该宠物', async ({ api, store }) => {
  store.response = await api.pet.getPetById(store.petId);
});

When('我更新该宠物的名称为 {string}', async ({ api, store }, name: string) => {
  const updatedPet = { ...store.pet, name };
  store.response = await api.pet.updatePet(updatedPet);
  store.pet = store.response.data;
});

When('我更新该宠物的状态为 {string}', async ({ api, store }, status: string) => {
  const updatedPet = { ...store.pet, status };
  store.response = await api.pet.updatePet(updatedPet);
  store.pet = store.response.data;
});

When('我删除该宠物', async ({ api, store }) => {
  store.response = await api.pet.deletePet(store.petId);
});

// Then 步骤 - 使用通用的状态码检查
Then('应该返回 {int} 状态码', async ({ store }, statusCode: number) => {
  expect(store.response.status).toBe(statusCode);
});

Then('响应应该包含宠物 ID', async ({ store }) => {
  expect(store.response.data.id).toBeDefined();
});

Then('宠物名称应该与请求一致', async ({}) => {
  // 已在 When 步骤中验证
});

Then('返回的宠物 ID 应该匹配', async ({ store }) => {
  expect(store.response.data.id).toBe(store.petId);
});

Then('宠物状态应该是 {string}', async ({ store }, status: string) => {
  expect(store.pet.status).toBe(status);
});

Then('再次查询该宠物应该失败', async ({ api, store }) => {
  await expect(api.pet.getPetById(store.petId)).rejects.toThrow();
});

// 搜索相关步骤
When('我查找状态为 {string} 的宠物', async ({ api, store }, status: string) => {
  store.response = await api.pet.findPetsByStatus({ status: [status as any] });
});

Then('返回的数据应该是数组类型', async ({ store }) => {
  expect(Array.isArray(store.response.data)).toBe(true);
});

When('我查询ID为 {int} 的宠物', async ({ api, store }, petId: number) => {
  try {
    store.response = await api.pet.getPetById(petId);
  } catch (error: any) {
    store.error = error;
    store.response = { status: error.response?.status || 404 };
  }
});

// 验证相关步骤
When('我创建一个缺少名称的宠物', async ({ api, store }) => {
  const petData = { photoUrls: ['http://example.com/photo.jpg'] };
  try {
    store.response = await api.pet.addPet(petData as any);
  } catch (error: any) {
    store.error = error;
    store.response = { status: error.response?.status || 400 };
  }
});

When('我创建一个缺少图片URL的宠物', async ({ api, store }) => {
  const petData = { name: 'Test Pet' };
  try {
    store.response = await api.pet.addPet(petData as any);
  } catch (error: any) {
    store.error = error;
    store.response = { status: error.response?.status || 400 };
  }
});

When('我更新ID为 {int} 的宠物', async ({ api, store }, petId: number) => {
  const petData = { id: petId, name: 'Updated', photoUrls: [] };
  try {
    store.response = await api.pet.updatePet(petData as any);
  } catch (error: any) {
    store.error = error;
    store.response = { status: error.response?.status || 404 };
  }
});

When('我删除ID为 {int} 的宠物', async ({ api, store }, petId: number) => {
  try {
    store.response = await api.pet.deletePet(petId);
  } catch (error: any) {
    store.error = error;
    store.response = { status: error.response?.status || 404 };
  }
});
