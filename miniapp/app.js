App({
  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        env: 'test-1-d6g0l7kz6a6b42bf2',   // 云开发环境 ID
        traceUser: true,
      });
    }
  },
  globalData: {
    weddingDate: '2027-01-23 10:18:00',
    userInfo: null
  }
});
