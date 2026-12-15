const app = getApp();

Page({
  data: {
    splashDone: false,
    musicPlaying: false,
    scrollPercent: 0,
    cd: { days: '00', hours: '00', mins: '00', secs: '00' },
    cdSubtitle: '每一天，都在靠近我们的家',
    visitText: '',
    avatarUrl: '',
    flippedList: [],
    venue: '贵州省铜仁市松桃苗族自治县乌罗镇杨立掌',
    photos: [
      { jpg: '/images/w2.jpg', caption: '团扇石榴，许你一生' },
      { jpg: '/images/w3.jpg', caption: '你轻吻我手背，从此一生' },
      { jpg: '/images/w4.jpg', caption: '白纱黑礼服，并肩即心安' },
      { jpg: '/images/w5.jpg', caption: '你捧花，我比心，眼里皆是你' },
      { jpg: '/images/w6.jpg', caption: '复古沙发，白花瓣，岁月静好' },
      { jpg: '/images/w8.jpg', caption: '一袭红，惊艳了绿意' },
      { jpg: '/images/w9.jpg', caption: '红底喜服，郑重许你余生' },
      { jpg: '/images/w11.jpg', caption: '白礼帽珍珠链，最温柔一眼' },
      { jpg: '/images/w0.jpg', caption: '红墙囍灯，映着你的笑' },
    ],
    groomVow: '静静，遇见你，是我这辈子最好的运气。往后，我会牵着你的手，把平凡的每一天过成诗。余生很长，我想和你慢慢走。',
    brideVow: '亦富，谢谢你把我规划进你的每一个未来。从今天起，你在哪，家就在哪。往后余生，一起走。',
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
    this.startAutoScroll();
    this.initPhotoFlip();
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
    if (this._autoScrollTimer) clearInterval(this._autoScrollTimer);
    if (this._autoResumeTimer) clearTimeout(this._autoResumeTimer);
  },

  // ===== 音乐 =====
  initMusic() {
    const audio = wx.createInnerAudioContext();
    audio.loop = true;
    audio.autoplay = true;           // 设置 src 后自动播放
    audio.obeyMuteSwitch = false;   // iOS 静音键时也出声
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
          ctx.fillStyle = '#C9A96E';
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

  // ===== 自动下滑 =====
  startAutoScroll() {
    if (this._autoScrollTimer) return;
    const info = wx.getSystemInfoSync();
    this._winH = info.windowHeight;
    wx.createSelectorQuery().select('.main-wrap').boundingClientRect(rect => {
      if (rect) this._maxScroll = Math.max(1, rect.height - this._winH);
      this._autoScrollTop = 0;
      this._autoScrollTimer = setInterval(() => {
        if (this._autoPaused) return;
        this._autoScrollTop += 2;
        if (this._maxScroll && this._autoScrollTop >= this._maxScroll) {
          this._autoScrollTop = 0;
        }
        wx.pageScrollTo({ scrollTop: this._autoScrollTop, duration: 40 });
      }, 40);
    }).exec();
  },

  pauseAutoScroll() {
    this._autoPaused = true;
    if (this._autoResumeTimer) clearTimeout(this._autoResumeTimer);
    this._autoResumeTimer = setTimeout(() => { this._autoPaused = false; }, 8000);
  },

  // ===== 图片翻转入场 =====
  initPhotoFlip() {
    const observer = wx.createIntersectionObserver(this);
    observer.relativeToViewport().observe('.photo-full', (res) => {
      if (res.intersectionRatio > 0 && res.dataset && res.dataset.idx !== undefined) {
        const idx = res.dataset.idx;
        if (!this.data.flippedList[idx]) {
          const flippedList = this.data.flippedList.slice();
          flippedList[idx] = true;
          this.setData({ flippedList });
        }
      }
    });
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
      latitude: 28.0728,
      longitude: 108.7782,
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
    const { blessName, blessMsg, avatarUrl } = this.data;
    if (!blessName.trim() || !blessMsg.trim()) {
      wx.showToast({ title: '请填写名字和祝福', icon: 'none' });
      return;
    }
    const time = this.fmtTime(new Date());
    try {
      const db = wx.cloud.database();
      let avatarFileID = '';
      if (avatarUrl) {
        const ext = (avatarUrl.split('.').pop() || 'png').toLowerCase();
        const cloudPath = 'avatars/' + Date.now() + '-' + Math.floor(Math.random() * 100000) + '.' + ext;
        try {
          const up = await wx.cloud.uploadFile({ cloudPath, filePath: avatarUrl });
          avatarFileID = up.fileID;
        } catch (e) {}
      }
      await db.collection('blessing').add({ data: { name: blessName, message: blessMsg, avatar: avatarFileID, createdAt: db.serverDate() } });
      this.setData({
        blessings: [{ name: blessName, msg: blessMsg, avatar: avatarFileID, time }, ...this.data.blessings],
        blessName: '', blessMsg: '', avatarUrl: ''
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
        avatar: b.avatar || '',
        time: this.fmtTime(b.createdAt ? new Date(b.createdAt) : new Date()),
      }));
      this.setData({ blessings });
    } catch (e) {
      this.setData({ blessings: [] });
    }
  },

  // ===== 头像 =====
  onChooseAvatar(e) {
    this.setData({ avatarUrl: e.detail.avatarUrl });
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
