# language: zh-CN
@pet @integration
功能: 宠物搜索功能
  作为 API 用户
  我想要搜索宠物
  以便找到符合条件的宠物

  @positive @smoke
  场景: 根据状态查找宠物
    当 我查找状态为 "available" 的宠物
    那么 应该返回 200 状态码
    而且 返回的数据应该是数组类型

  @positive
  场景: 查找已售出的宠物
    当 我查找状态为 "sold" 的宠物
    那么 应该返回 200 状态码

  @negative
  场景: 使用无效状态查找宠物
    当 我查找状态为 "invalid_status" 的宠物
    那么 应该返回 200 状态码

  @negative
  场景: 查询不存在的宠物ID
    当 我查询ID为 999999 的宠物
    那么 应该返回 404 状态码
