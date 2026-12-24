const app = getApp();
const CLOUD = 'cloud://test-1-d6g0l7kz6a6b42bf2.7465-test-1-d6g0l7kz6a6b42bf2-1557035142/wedding/';

Page({
  data: {
    musicPlaying: false,
    cd: { days: '00', hours: '00', mins: '00', secs: '00' },
    cdSubtitle: '每一天，都在靠近我们的家',
    visitText: '',
    avatarUrl: '',
    signinName: '',
    signinAvatar: '',
    showAuth: true,
    flippedList: [],
    venue: '贵州省铜仁市松桃苗族自治县乌罗镇杨立掌组',
    photos: [
      { jpg: CLOUD + 'p1.jpg', caption: '海边，你轻托我的脸颊' },
      { jpg: CLOUD + 'p2.jpg', caption: '海风里，你从身后抱住我' },
      { jpg: CLOUD + 'p4.jpg', caption: '庭院绿意，一袭红旗袍' },
      { jpg: CLOUD + 'p5.jpg', caption: '红墙之下，古典大气' },
      { jpg: CLOUD + 'p6.jpg', caption: '大喜字下，古韵满满' },
      { jpg: CLOUD + 'p7.jpg', caption: '白帽薄纱，法式温柔' },
      { jpg: CLOUD + 'p8.jpg', caption: '城堡草坪，像童话一样' },
      { jpg: CLOUD + 'p9.jpg', caption: '林间白纱，清新复古' },
      { jpg: CLOUD + 'p10.jpg', caption: '轻扶帽檐，甜美温柔' },
      { jpg: CLOUD + 'w0.jpg', caption: '红墙囍灯，映着你的笑' },
      { jpg: CLOUD + 'w1.jpg', caption: '手持喜字，眉眼皆是喜' },
      { jpg: CLOUD + 'w2.jpg', caption: '团扇石榴，许你一生' },
      { jpg: CLOUD + 'w7.jpg', caption: '团扇半遮，人比花娇' },
      { jpg: CLOUD + 'w8.jpg', caption: '一袭红，惊艳了绿意' },
      { jpg: CLOUD + 'w9.jpg', caption: '红底喜服，郑重许你余生' },
      { jpg: CLOUD + 'w10.jpg', caption: '团扇倚颊，顾盼温柔' },
      { jpg: CLOUD + 'w11.jpg', caption: '白礼帽珍珠链，最温柔一眼' },
    ],
    story: [
      { img: CLOUD + 'story-school.jpg', title: '01 · 初次相遇', text: '初三那年，我们在一间教室，一句话也没说过。' },
      { img: CLOUD + 'story-firstdate.jpg', title: '02 · 第一次约会', text: '厦门正式约会，抓娃娃一发就中。' },
      { img: CLOUD + 'story-xiamen.jpg', title: '03 · 第一次旅行', text: '厦门，海风把命运吹向了彼此。' },
      { img: CLOUD + 'story-ferris.jpg', title: '04 · 重要纪念日', text: '深圳100天，摩天轮上的约定。' },
      { img: CLOUD + 'story-proposal1.jpg', title: '05 · 求婚时刻', text: '你抱着花，我许下一生。' },
      { img: CLOUD + 'p8.jpg', title: '06 · 决定共度一生', text: '从今天起，你就是我的余生。' },
    ],
    life: [
      { img: CLOUD + 'life-tea.jpg', cap: '一起吃早茶' },
      { img: CLOUD + 'life-bus.jpg', cap: '公交车的快乐' },
      { img: CLOUD + 'life-food1.jpg', cap: '自制辣子鸡' },
      { img: CLOUD + 'life-food2.jpg', cap: '酸汤火锅' },
      { img: CLOUD + 'life-ikea.jpg', cap: '一起逛宜家' },
      { img: CLOUD + 'life-wenheyou.jpg', cap: '文和友游玩' },
      { img: CLOUD + 'life-bay.jpg', cap: '深圳湾散步' },
      { img: CLOUD + 'life-pottery1.jpg', cap: '陶瓷店抓拍' },
      { img: CLOUD + 'life-meme.jpg', cap: '日常表情包' },
      { img: CLOUD + 'life-pottery2.jpg', cap: '逛陶瓷老店' },
      { img: CLOUD + 'story-date1.jpg', cap: '厦门元旦' },
      { img: CLOUD + 'story-date2.jpg', cap: '逛老图书店' },
      { img: CLOUD + 'story-proposal2.jpg', cap: '求婚礼物' },
      { img: CLOUD + 'story-proposal3.jpg', cap: '小猪礼物' },
      { img: CLOUD + 'story-zhuhai.jpg', cap: '珠海海边' },
      { img: CLOUD + 'story-gift.jpg', cap: '你准备的礼物' },
      { img: CLOUD + 'story-anniversary.jpg', cap: '100天晚餐' },
      { img: CLOUD + 'story-letter.jpg', cap: '写信封面' },
      { img: CLOUD + 'story-temple.jpg', cap: '求签晚霞' },
      { img: CLOUD + 'story-lot.jpg', cap: '大吉签' },
      { img: CLOUD + 'life-park1.jpg', cap: '深圳公园' },
      { img: CLOUD + 'life-park2.jpg', cap: '莲花山公园' },
    ],
    groomVow: '静静，遇见你，是我这辈子最好的运气。往后，我会牵着你的手，把平凡的每一天过成诗。余生很长，我想和你慢慢走。',
    brideVow: '亦富，谢谢你把我规划进你的每一个未来。从今天起，你在哪，家就在哪。往后余生，一起走。',
    blessName: '',
    blessMsg: '',
    blessings: [],
    timer: null,
    _audio: null,
    _heartTimer: null,
    _particleTimer: null
  },

  onLoad() {
    if (wx.getStorageSync('signedIn')) {
      this.setData({ showAuth: false });
    }
    this.initMusic();
    this.startParticles();
    this.startCountdown();
    this.initBlessings();
    this.recordVisit();
    this.initPhotoFlip();
    wx.showShareMenu({ withShareTicket: true, menus: ['shareAppMessage', 'shareTimeline'] });
  },

  onUnload() {
    if (this.data.timer) clearInterval(this.data.timer);
    if (this.data._audio) { this.data._audio.destroy(); }
    if (this.data._heartTimer) clearTimeout(this.data._heartTimer);
    if (this.data._particleTimer) clearTimeout(this.data._particleTimer);
  },

  // ===== 后台入口（点爱心5次进入访客统计） =====
  onAdminTap() {
    this._adminTaps = (this._adminTaps || 0) + 1;
    if (this._adminTimer) clearTimeout(this._adminTimer);
    this._adminTimer = setTimeout(() => { this._adminTaps = 0; }, 2000);
    if (this._adminTaps >= 5) {
      this._adminTaps = 0;
      wx.navigateTo({ url: '/pages/admin/admin' });
    }
  },

  // ===== 音乐 =====
  initMusic() {
    const audio = wx.createInnerAudioContext();
    audio.loop = true;
    audio.autoplay = false;
    audio.obeyMuteSwitch = false;
    this.data._audio = audio;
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
    if (!audio || !audio.src) { this.setData({ musicPlaying: false }); return; }
    if (this.data.musicPlaying) {
      audio.pause();
      this.setData({ musicPlaying: false });
    } else {
      audio.play();
      this.setData({ musicPlaying: true });
    }
  },

  // ===== 金色粒子 + 花瓣 =====
  startParticles() {
    const self = this;
    const query = wx.createSelectorQuery();
    query.select('#particleCanvas').fields({ node: true, size: true }).exec(res => {
      if (!res[0] || !res[0].node) return;
      const canvas = res[0].node;
      const ctx = canvas.getContext('2d');
      const dpr = wx.getSystemInfoSync().pixelRatio;
      canvas.width = res[0].width * dpr;
      canvas.height = res[0].height * dpr;
      ctx.scale(dpr, dpr);
      const W = res[0].width, H = res[0].height;
      const particles = [];
      for (let i = 0; i < 42; i++) {
        particles.push({
          x: Math.random() * W, y: Math.random() * H,
          s: Math.random() * 4 + 2,
          vy: Math.random() * 0.5 + 0.15,
          vx: (Math.random() - 0.5) * 0.4,
          o: Math.random() * 0.5 + 0.2,
          gold: Math.random() < 0.5,
          heart: Math.random() < 0.35,
        });
      }
      const loop = () => {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => {
          p.y += p.vy; p.x += p.vx + Math.sin(p.y * 0.01) * 0.4;
          if (p.y > H + 30) { p.y = -30; p.x = Math.random() * W; }
          ctx.globalAlpha = p.o;
          if (p.heart) {
            ctx.fillStyle = '#D98A8A';
            ctx.font = (p.s * 3) + 'px serif';
            ctx.fillText('❤', p.x, p.y);
          } else {
            ctx.fillStyle = p.gold ? '#B8944E' : '#F3DDE0';
            ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
          }
        });
        ctx.globalAlpha = 1;
        self.data._particleTimer = setTimeout(() => loop(), 50);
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

  // ===== 图片 3D 翻转入场 =====
  initPhotoFlip() {
    const observer = wx.createIntersectionObserver(this, { observeAll: true });
    observer.relativeToViewport().observe('.photo-card', (res) => {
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

  // ===== 照片预览 =====
  previewPhoto(e) {
    const idx = e.currentTarget.dataset.idx;
    wx.previewImage({
      current: this.data.photos[idx].jpg,
      urls: this.data.photos.map(p => p.jpg),
    });
  },

  // ===== 复制地址 =====
  copyAddress() {
    wx.setClipboardData({
      data: this.data.venue,
      success() { wx.showToast({ title: '已复制 ✓', icon: 'success' }); }
    });
  },

  // ===== 地图导航 =====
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

  async recordVisit() {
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
      this.setData({ visitText: '已有 ' + n + ' 位来宾 · 共同见证' });
    } catch (e) {
      this.setData({ visitText: '' });
    }
  },

  onChooseAvatar(e) {
    this.setData({ avatarUrl: e.detail.avatarUrl });
  },

  // ===== 签到留名 =====
  onSigninChooseAvatar(e) {
    this.setData({ signinAvatar: e.detail.avatarUrl });
    this.maybeAutoSubmit();
  },

  onSigninNameInput(e) {
    this.setData({ signinName: e.detail.value });
  },

  onSigninBlur(e) {
    if (e.detail && e.detail.value) this.setData({ signinName: e.detail.value });
    this.maybeAutoSubmit();
  },

  onSigninConfirm(e) {
    if (e.detail && e.detail.value) this.setData({ signinName: e.detail.value });
    this.maybeAutoSubmit();
  },

  maybeAutoSubmit() {
    const { signinName, signinAvatar, showAuth } = this.data;
    if (this._submitting || !showAuth) return;
    if (signinName.trim() && signinAvatar) {
      this._submitting = true;
      this.submitSignin();
    }
  },

  noop() {},

  skipSignin() {
    this.setData({ showAuth: false });
  },

  async submitSignin() {
    const { signinName, signinAvatar } = this.data;
    if (!signinName.trim()) {
      wx.showToast({ title: '请填写你的昵称', icon: 'none' });
      return;
    }
    try {
      let avatarFileID = '';
      if (signinAvatar) {
        const ext = (signinAvatar.split('.').pop() || 'png').toLowerCase();
        const cloudPath = 'avatars/' + Date.now() + '-' + Math.floor(Math.random() * 100000) + '.' + ext;
        try {
          const up = await wx.cloud.uploadFile({ cloudPath, filePath: signinAvatar });
          avatarFileID = up.fileID;
        } catch (e) {}
      }
      const res = await wx.cloud.callFunction({ name: 'signIn', data: { name: signinName.trim(), avatar: avatarFileID } });
      if (!res.result || !res.result.ok) {
        throw new Error((res.result && res.result.error) || '签到失败');
      }
      wx.setStorageSync('signedIn', true);
      this.setData({ showAuth: false });
      wx.showToast({ title: '欢迎你 ❤', icon: 'success' });
    } catch (e) {
      console.error('签到失败', e);
      this._submitting = false;
      wx.showToast({ title: '签到失败，请稍后再试', icon: 'none' });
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

  // ===== 分享 =====
  onShareAppMessage() {
    return {
      title: '杨亦富 ❤ 杨静静 | 婚礼请柬',
      desc: '2027年1月23日 · 腊月十六 · 期待您的见证',
      path: '/pages/index/index',
      imageUrl: '/images/cover.jpg',
    };
  },

  onShareTimeline() {
    return {
      title: '杨亦富 ❤ 杨静静 | 婚礼请柬',
    };
  },
});
