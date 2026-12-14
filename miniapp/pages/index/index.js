const app = getApp();

Page({
  data: {
    splashDone: false,
    musicPlaying: false,
    scrollPercent: 0,
    cd: { days: '00', hours: '00', mins: '00', secs: '00' },
    cdSubtitle: '每一天，都在靠近我们的家',
    visitText: '',
    lotDone: false,
    lotShaking: false,
    avatarUrl: '',
    venue: '贵州省铜仁市松桃苗族自治县乌罗镇杨立掌',
    story: [
      { img: '/images/story-school.jpg', title: '初三 · 那年', text: '初三那年，我们在一间教室，一句话也没说过。', dot: '' },
      { img: '/images/story-letter.jpg', title: '十年 · 无联系', text: '两条平行线，各自走了十年，没有任何联系。', dot: 'break' },
      { img: '/images/story-xiamen.jpg', title: '厦门 · 命运转弯', text: '2024.10.04 18:12，她推门进来的那一秒，命运转了弯。我把回程的高铁改签了。', dot: 'heart' },
      { img: '/images/story-lot.jpg', title: '庙里 · 大吉', text: '庙里求签，我求得一支「大吉」——「我想跟她有一段姻缘。」', dot: 'seal', lot: true },
      { img: '/images/story-gift.jpg', title: '温柔 · 心动', text: '递过去的那杯椰子水，让她第一次觉得：这个人，可以依赖。', dot: '' },
      { img: '/images/story-anniversary.jpg', title: '相爱 · 100天', text: '2024.11.25，我们在一起。此后每一天，都是纪念日。', dot: '' },
    ],
    photos: [
      { jpg: '/images/PQ4A5215.jpg', caption: '你一笑，我的世界就亮了' },
      { jpg: '/images/PQ4A5229.jpg', caption: '十指相扣，余生都是你' },
      { jpg: '/images/PQ4A5237.jpg', caption: '目光所及，都是温柔的你' },
      { jpg: '/images/PQ4A5238.jpg', caption: '白纱与西装，是最美的约定' },
      { jpg: '/images/PQ4A5244.jpg', caption: '你是镜头里，唯一的主角' },
      { jpg: '/images/PQ4A5251.jpg', caption: '安静的一刻，也是心动的一刻' },
      { jpg: '/images/PQ4A5290.jpg', caption: '从今往后，请多指教' },
      { jpg: '/images/PQ4A5292.jpg', caption: '把你写进余生的每一页' },
      { jpg: '/images/PQ4A5313.jpg', caption: '两个人，一颗心' },
      { jpg: '/images/PQ4A5356.jpg', caption: '执子之手，与子偕老' },
      { jpg: '/images/PQ4A5444.jpg', caption: '慢慢靠近，慢慢到老' },
      { jpg: '/images/PQ4A5483.jpg', caption: '你比风景更让我心动' },
      { jpg: '/images/PQ4A5545.jpg', caption: '一生所爱，一目了然' },
      { jpg: '/images/PQ4A5558.jpg', caption: '我们的故事，从「囍」开始' },
    ],
    timeline: [
      { date: '初三', title: '同窗那年', desc: '同一间教室，一句话也没说过。', heart: true },
      { date: '十年', title: '无联系', desc: '两条平行线，各自走了十年，没有任何联系。' },
      { date: '2024.10.04', title: '厦门重逢', desc: '她推门进来的那一秒，命运转了弯。', heart: true },
      { date: '2024.11.25', title: '相爱', desc: '从「在一起」开始，心有所属。' },
      { date: '2027.01.23', title: '成家', desc: '在亲友见证下，结为夫妻。' },
    ],
    groomVow: '静静，初三那年我们没说过一句话，可十年后厦门重逢的那一刻，我就知道——这次不能再错过了。庙里那支「大吉」签，是我这辈子最虔诚的一次许愿。往后我会像那天递椰子水一样，把所有的温柔都给你。余生，换我来守护你。',
    brideVow: '亦富，谢谢你十年后重新走进我的生命。你总说自己不浪漫，可你会改签车票、会记得每一个细节、会把最好的都留给我。从今天起，你在哪，家就在哪。往后余生，一起走。',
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

  // ===== 求签互动 =====
  drawLot() {
    if (this.data.lotDone) return;
    this.setData({ lotShaking: true });
    setTimeout(() => {
      this.setData({ lotShaking: false, lotDone: true });
    }, 1200);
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
