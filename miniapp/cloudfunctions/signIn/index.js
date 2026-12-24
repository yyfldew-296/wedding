// 云函数：签到（写访客身份），服务端写入绕过客户端权限限制
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext();
  const name = (event.name || '').trim();
  const avatar = event.avatar || '';
  if (!name) return { ok: false, error: '名字为空' };
  try {
    // 确保集合存在（不存在则创建）
    try {
      await db.createCollection('visitors');
    } catch (e) {
      // 已存在则忽略
    }
    // 同一 openid 只保留一条（已存在则更新）
    const existing = await db.collection('visitors').where({ openid: OPENID }).get();
    if (existing.data && existing.data.length > 0) {
      await db.collection('visitors').doc(existing.data[0]._id).update({
        data: { name, avatar, updatedAt: db.serverDate() }
      });
    } else {
      await db.collection('visitors').add({
        data: { openid: OPENID, name, avatar, createdAt: db.serverDate() }
      });
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message || String(e) };
  }
};
