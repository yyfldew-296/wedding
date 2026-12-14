Page({
  data: {
    loading: true,
    authorized: false,
    openid: '',
    stats: null
  },

  onLoad() {
    this.loadStats();
  },

  async loadStats() {
    this.setData({ loading: true });
    try {
      const res = await wx.cloud.callFunction({ name: 'getStats' });
      const data = res.result || {};
      if (data.authorized) {
        const persons = (data.persons || []).map(p => ({
          openid: p.openid,
          name: p.name,
          avatar: p.avatar || '',
          count: p.count,
          lastVisitText: p.lastVisit ? this.fmtTime(new Date(p.lastVisit)) : '-'
        }));
        this.setData({
          loading: false,
          authorized: true,
          stats: {
            totalVisits: data.totalVisits,
            uniqueVisitors: data.uniqueVisitors,
            persons
          }
        });
      } else {
        this.setData({ loading: false, authorized: false, openid: data.openid || '' });
      }
    } catch (e) {
      this.setData({ loading: false, authorized: false, openid: '' });
    }
  },

  fmtTime(d) {
    const p = n => String(n).padStart(2, '0');
    return `${d.getMonth()+1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }
});
