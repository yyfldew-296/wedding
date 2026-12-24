// 云函数：访客统计（总次数/独立访客公开；每人明细仅管理员可见）
const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

// 管理员 openid 白名单（杨亦富）。杨静静打开后把她的 openid 加进来即可。
const ADMIN_OPENIDS = ['o5hto3ZsHoR-9n0Q9J7t_79If5CA'];

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const OPENID = wxContext.OPENID;
  const authorized = ADMIN_OPENIDS.includes(OPENID);

  try {
    // 所有访问记录（云函数可读 1000 条）
    const counterRes = await db.collection('counter').limit(1000).get();
    const visits = counterRes.data || [];

    // 按 openid 分组统计
    const map = {};
    visits.forEach(v => {
      const oid = v._openid || 'unknown';
      if (!map[oid]) map[oid] = { count: 0, lastVisit: null };
      map[oid].count++;
      const t = v.createdAt ? new Date(v.createdAt) : null;
      if (t && (!map[oid].lastVisit || t > map[oid].lastVisit)) map[oid].lastVisit = t;
    });

    // 祝福墙：openid -> 名字 + 头像
    const blessRes = await db.collection('blessing').limit(1000).get();
    const nameMap = {};
    const avatarMap = {};
    (blessRes.data || []).forEach(b => {
      if (b._openid) {
        if (b.name) nameMap[b._openid] = b.name;
        if (b.avatar) avatarMap[b._openid] = b.avatar;
      }
    });

    // 签到：openid -> 名字 + 头像（优先级高于祝福墙）
    try {
      const signRes = await db.collection('visitors').limit(1000).get();
      (signRes.data || []).forEach(v => {
        if (v.openid) {
          if (v.name) nameMap[v.openid] = v.name;
          if (v.avatar) avatarMap[v.openid] = v.avatar;
        }
      });
    } catch (e) {}

    const persons = Object.keys(map).map(oid => ({
      openid: oid,
      name: nameMap[oid] || '未留名',
      avatar: avatarMap[oid] || '',
      count: map[oid].count,
      lastVisit: map[oid].lastVisit ? map[oid].lastVisit.getTime() : null
    })).sort((a, b) => b.count - a.count);

    // 当前用户是否已签到
    let signedIn = false;
    try {
      const mySign = await db.collection('visitors').where({ openid: OPENID }).get();
      signedIn = mySign.data && mySign.data.length > 0;
    } catch (e) {}

    return {
      authorized,
      openid: OPENID,
      signedIn,
      totalVisits: visits.length,
      uniqueVisitors: persons.length,
      persons: authorized ? persons : null   // 明细仅管理员可见
    };
  } catch (e) {
    return { authorized, openid: OPENID, totalVisits: 0, uniqueVisitors: 0, persons: null, error: e.message || String(e) };
  }
};
