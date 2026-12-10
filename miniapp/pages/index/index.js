const app = getApp();

Page({
  data: {
    splashDone: false,
    musicPlaying: false,
    scrollPercent: 0,
    cd: { days: '00', hours: '00', mins: '00', secs: '00' },
    cdSubtitle: '每一天，都在靠近我们的家',
    visitText: '',
    venue: '贵州省铜仁市松桃苗族自治县乌罗镇杨立掌',
    photos: [
      { jpg: '/images/PQ4A5101.jpg', caption: '遇见你，是我一生最好的运气' },
      { jpg: '/images/PQ4A5215.jpg', caption: '你一笑，我的世界就亮了' },
      { jpg: '/images/PQ4A5229.jpg', caption: '十指相扣，余生都是你' },
      { jpg: '/images/PQ4A5237.jpg', caption: '目光所及，都是温柔的你' },
      { jpg: '/images/PQ4A5238.jpg', caption: '白纱与西装，是最美的约定' },
      { jpg: '/images/PQ4A5244.jpg', caption: '你是镜头里，唯一的主角' },
      { jpg: '/images/PQ4A5251.jpg', caption: '安静的一刻，也是心动的一刻' },
      { jpg: '/images/PQ4A5290.jpg', caption: '从今往后，请多指教' },
      { jpg: '/images/PQ4A5292.jpg', caption: '把你写进余生的每一页' },
      { jpg: '/images/PQ4A5444.jpg', caption: '两颗心，从此是一个家' },
      { jpg: '/images/PQ4A5483.jpg', caption: '执子之手，与子偕老' },
      { jpg: '/images/PQ4A5545.jpg', caption: '慢慢靠近，慢慢到老' },
      { jpg: '/images/PQ4A5558.jpg', caption: '我们的故事，从「囍」开始' },
    ],
    timeline: [
      { date: '2024.10.04', title: '遇见 · 一眼万年', desc: '茫茫人海里，我们遇见了彼此。', heart: true },
      { date: '2024.11.25', title: '相爱 · 心有所属', desc: '牵起手，从此心里有了彼此。' },
      { date: '2025', title: '相伴 · 平淡最真', desc: '一起走过的日子，都是最好的时光。' },
      { date: '2026', title: '筹备 · 我们的未来', desc: '选车、拍婚纱照、规划路线——我们准备好了。', heart: true },
      { date: '2027.01.23', title: '成家 · 结为夫妻', desc: '在亲友见证下，成为彼此生命里最重要的人。' },
    ],
    groomVow: '静静，遇见你之前，我从没想过，一个人可以这么重要。我不大会说漂亮话，但我记得关于你的每一个日子，会牵着你的手，把往后平凡的每一天，都过成我们喜欢的样子。余生很长，我想和你慢慢走。',
    brideVow: '亦富，谢谢你出现在我的生命里，把我规划进你的每一个未来。从今天起，你在哪，家就在哪。往后余生，风风雨雨，我们一起走，一起把日子过成诗。',
    blessName: '',
    blessMsg: '',
    blessings: [],
    timer: null,
    _audio: null,
    _heartTimer: null
  },

  onLoad() {
    setTimeout(() => this.setData({ splashDone: true }), 1500);
    this.initMusic();
    this.startHeartRain();
    this.startCountdown();
    this.initBlessings();
    this.recordVisit();
    // 开启分享
    wx.showShareMenu({ withShareTicket: true, menus: ['shareAppMessage', 'shareTimeline'] });
  },

  onPageScroll(e) {
    if (!this._maxScroll) {
      const info = wx.getSystemInfoSync();
      this._winH = info.windowHeight;
      wx.createSelectorQuery().select('.main-wrap').boundingClientRect(rect => {
        if (rect) this._maxScroll = Math.max(1, rect.height - this._winH);
      }).exec();
    }
    if (this._maxScroll) {
      this.setData({ scrollPercent: Math.min(100, Math.round(e.scrollTop / this._maxScroll * 100)) });
    }
  },

  onUnload() {
    if (this.data.timer) clearInterval(this.data.timer);
    if (this.data._audio) { this.data._audio.destroy(); }
    if (this.data._heartTimer) clearTimeout(this.data._heartTimer);
  },

  // ===== 音乐 =====
  initMusic() {
    const audio = wx.createInnerAudioContext();
    audio.loop = true;
    audio.autoplay = false;
    this.data._audio = audio;
    // 背景音乐：云存储文件（动态取临时链接，避免硬编码会过期的 URL）
    const fileID = 'cloud://test-1-d6g0l7kz6a6b42bf2.7465-test-1-d6g0l7kz6a6b42bf2-1557035142/music/bgm.mp3';
    wx.cloud.getTempFileURL({
      fileList: [fileID],
      success: (res) => {
        const url = res.fileList && res.fileList[0] && res.fileList[0].tempFileURL;
        audio.src = url || 'https://yyfloveyjj.cn/music/bgm.mp3';
      },
      fail: () => {
        audio.src = 'https://yyfloveyjj.cn/music/bgm.mp3';
      }
    });
  },

  toggleMusic() {
    const audio = this.data._audio;
    if (this.data.musicPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    this.setData({ musicPlaying: !this.data.musicPlaying });
  },

  // ===== 爱心雨 =====
  startHeartRain() {
    const self = this;
    const query = wx.createSelectorQuery();
    query.select('#heartCanvas').fields({ node: true, size: true }).exec(res => {
      if (!res[0] || !res[0].node) return;
      const canvas = res[0].node;
      const ctx = canvas.getContext('2d');
      const dpr = wx.getSystemInfoSync().pixelRatio;
      canvas.width = res[0].width * dpr;
      canvas.height = res[0].height * dpr;
      ctx.scale(dpr, dpr);
      const W = res[0].width, H = res[0].height;
      const hearts = [];
      for (let i = 0; i < 18; i++) {
        hearts.push({
          x: Math.random() * W, y: Math.random() * H,
          s: Math.random() * 14 + 8,
          vy: Math.random() * 0.5 + 0.2,
          vx: (Math.random() - 0.5) * 0.3,
          o: Math.random() * 0.25 + 0.08,
        });
      }
      const loop = () => {
        ctx.clearRect(0, 0, W, H);
        hearts.forEach(h => {
          h.y += h.vy; h.x += h.vx + Math.sin(h.y * 0.02) * 0.2;
          if (h.y > H + 20) { h.y = -20; h.x = Math.random() * W; }
          ctx.globalAlpha = h.o;
          ctx.fillStyle = '#d47060';
          ctx.font = `${h.s}px serif`;
          ctx.fillText('❤', h.x, h.y);
        });
        ctx.globalAlpha = 1;
        self.data._heartTimer = setTimeout(() => loop(), 50);
      };
      loop();
    });
  },

  // ===== 倒计时 =====
  startCountdown() {
    const weddingDate = new Date('2027-01-23T10:18:00');
    const tick = () => {
      const diff = weddingDate - new Date();
      if (diff <= 0) {
        this.setData({ cd: { days: '00', hours: '00', mins: '00', secs: '00' }, cdSubtitle: '就是今天 · 我们结婚啦 🎉' });
        if (this.data.timer) clearInterval(this.data.timer);
        return;
      }
      this.setData({
        cd: {
          days: String(Math.floor(diff / 86400000)).padStart(2, '0'),
          hours: String(Math.floor((diff / 3600000) % 24)).padStart(2, '0'),
          mins: String(Math.floor((diff / 60000) % 60)).padStart(2, '0'),
          secs: String(Math.floor((diff / 1000) % 60)).padStart(2, '0'),
        }
      });
    };
    tick();
    this.data.timer = setInterval(tick, 1000);
  },

  // ===== 照片预览（小程序原生） =====
  previewPhoto(e) {
    const idx = e.currentTarget.dataset.idx;
    wx.previewImage({
      current: this.data.photos[idx].jpg,
      urls: this.data.photos.map(p => p.jpg),
    });
  },

  // ===== 复制地址（小程序原生API） =====
  copyAddress() {
    wx.setClipboardData({
      data: this.data.venue,
      success() { wx.showToast({ title: '已复制 ✓', icon: 'success' }); }
    });
  },

  // ===== 地图导航（小程序原生地图） =====
  openMap() {
    wx.openLocation({
      latitude: 28.05,
      longitude: 108.95,
      name: '杨亦富 & 杨静静 婚礼',
      address: this.data.venue,
      scale: 15,
    });
  },

  // ===== 祝福墙 =====
  onNameInput(e) { this.setData({ blessName: e.detail.value }); },
  onMsgInput(e) { this.setData({ blessMsg: e.detail.value }); },

  fmtTime(d) {
    const p = n => String(n).padStart(2, '0');
    return `${d.getMonth()+1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`;
  },

  // ===== 来访记录（云开发） =====
  async recordVisit() {
    // 每次启动小程序记一次（云端按 openid 自动区分「同一个人」）
    if (app.globalData.visitCounted) { this.loadVisitCount(); return; }
    app.globalData.visitCounted = true;
    try {
      const db = wx.cloud.database();
      await db.collection('counter').add({ data: { createdAt: db.serverDate() } });
      this.loadVisitCount();
    } catch (e) {
      this.setData({ visitText: '' });
    }
  },

  async loadVisitCount() {
    try {
      const res = await wx.cloud.callFunction({ name: 'getStats' });
      const data = res.result || {};
      const n = data.uniqueVisitors || 0;
      this.setData({ visitText: '已有 ' + n + ' 位来宾 · 共同见证我们的幸福' });
    } catch (e) {
      this.setData({ visitText: '' });
    }
  },

  async submitBlessing() {
    const { blessName, blessMsg } = this.data;
    if (!blessName.trim() || !blessMsg.trim()) {
      wx.showToast({ title: '请填写名字和祝福', icon: 'none' });
      return;
    }
    const time = this.fmtTime(new Date());
    try {
      const db = wx.cloud.database();
      await db.collection('blessing').add({ data: { name: blessName, message: blessMsg, createdAt: db.serverDate() } });
      this.setData({
        blessings: [{ name: blessName, msg: blessMsg, time }, ...this.data.blessings],
        blessName: '', blessMsg: ''
      });
      wx.showToast({ title: '祝福已送出 💝', icon: 'success' });
    } catch (e) {
      wx.showToast({ title: '送出失败，请稍后再试', icon: 'none' });
    }
  },

  async initBlessings() {
    try {
      const db = wx.cloud.database();
      const res = await db.collection('blessing').orderBy('createdAt', 'desc').limit(50).get();
      const blessings = res.data.map(b => ({
        name: b.name,
        msg: b.message,
        time: this.fmtTime(b.createdAt ? new Date(b.createdAt) : new Date()),
      }));
      this.setData({ blessings });
    } catch (e) {
      this.setData({ blessings: [] });
    }
  },

  // ===== 管理入口（点底部囍 5 次进入访客统计） =====
  onEndXiTap() {
    this._xiTaps = (this._xiTaps || 0) + 1;
    if (this._xiTimer) clearTimeout(this._xiTimer);
    this._xiTimer = setTimeout(() => { this._xiTaps = 0; }, 2000);
    if (this._xiTaps >= 5) {
      this._xiTaps = 0;
      wx.navigateTo({ url: '/pages/admin/admin' });
    }
  },

  // ===== 分享 =====
  onShareAppMessage() {
    return {
      title: '杨亦富 ❤ 杨静静 | 婚礼请柬',
      desc: '2027年1月23日 · 腊月十六 · 诚邀您的见证',
      path: '/pages/index/index',
      imageUrl: '/images/PQ4A5238.jpg',
    };
  },

  onShareTimeline() {
    return {
      title: '杨亦富 ❤ 杨静静 | 婚礼请柬',
    };
  },
});
