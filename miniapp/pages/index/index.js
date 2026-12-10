const app = getApp();

Page({
  data: {
    splashDone: false,
    musicPlaying: false,
    scrollPercent: 0,
    cd: { days: '00', hours: '00', mins: '00', secs: '00' },
    venue: '贵州省铜仁市松桃苗族自治县乌罗镇杨立掌',
    photos: [
      { jpg: '/images/PQ4A5052.jpg', caption: '遇见你的那天，风都是甜的' },
      { jpg: '/images/PQ4A5087.jpg', caption: '你笑起来，就是我的整个春天' },
      { jpg: '/images/PQ4A5117.jpg', caption: '牵起手，就再也不想松开' },
      { jpg: '/images/PQ4A5153.jpg', caption: '目光所及，都是你' },
      { jpg: '/images/PQ4A5184.jpg', caption: '白纱、西装，和一生的约定' },
      { jpg: '/images/PQ4A5216.jpg', caption: '你是我镜头里唯一的主角' },
      { jpg: '/images/PQ4A5237.jpg', caption: '这一刻，全世界都安静了' },
      { jpg: '/images/PQ4A5263.jpg', caption: '从今往后，请多指教' },
      { jpg: '/images/PQ4A5292.jpg', caption: '我把你写进余生' },
      { jpg: '/images/PQ4A5305.jpg', caption: '两个人，一颗心' },
      { jpg: '/images/PQ4A5356.jpg', caption: '最温柔的一眼' },
      { jpg: '/images/PQ4A5422.jpg', caption: '执子之手，与子偕老' },
      { jpg: '/images/PQ4A5451.jpg', caption: '你比风景更让我心动' },
      { jpg: '/images/PQ4A5506.jpg', caption: '慢慢靠近，慢慢变老' },
      { jpg: '/images/PQ4A5554.jpg', caption: '一生所爱，一目了然' },
      { jpg: '/images/PQ4A5600.jpg', caption: '我们的故事，从「囍」开始' },
    ],
    timeline: [
      { date: '2024年10月4日 · 18:12', title: '💫 命运相遇', desc: '茫茫人海中，我们遇见了彼此。那一刻的怦然心动，是此生最美的意外。' },
      { date: '2024年11月25日 · 18:49', title: '💕 甜蜜相恋', desc: '牵起彼此的手，许下相守的诺言。从这一天起，心有所属，爱有所归。', heart: true },
      { date: '2025年 · 相隔千里的每一天', title: '💻 他在深圳，她在心里', desc: '他在深圳写代码，她在老家默默成长。每晚的视频通话，把一千公里的距离变成零。' },
      { date: '2026年', title: '💍 开始筹备我们的未来', desc: '选车、拍婚纱照、规划路线、设计婚礼——每一件小事都在说同一句话：我们准备好了。', heart: true },
      { date: '2026年12月', title: '🚗 第一辆属于我们的车', desc: '一辆属于我们两个人的SUV。它不只是车——是我们在路上的小家，是想走就走的自由。' },
      { date: '2027年1月23日', title: '💒 步入婚姻', desc: '在家人和朋友的见证下，在生养我们的贵州山里，我们成为彼此生命中最重要的人。', heart: true },
    ],
    groomVow: '静静，我是一个写代码的人。不擅长说漂亮话，但我把我们的每一天都记得很精确——2024年10月4日18:12遇见你，2024年11月25日18:49爱上你。我在深圳加班到深夜的时候，想到你在等我，就觉得一切都值得。我没什么大本事，但我会用一辈子，写一段只属于我们的程序，它只有一个功能：让你每天都比昨天更幸福一点点。',
    brideVow: '亦富，谢谢你出现在我的生命里。你总说自己不浪漫，可你会记住我们相遇的每一分钟，会在加班后给我打视频，会默默存钱，计划着带我走遍全国。从今天起，你在哪，家就在哪。不管是深圳的出租屋，还是路上的SUV——有你的地方，就是我的家。',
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
    // TODO: 替换为你们的婚礼音乐链接
    audio.src = 'https://music.163.com/song/media/outer/url?id=5252847.mp3';
    audio.loop = true;
    audio.autoplay = false;
    this.data._audio = audio;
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
        this.setData({ cd: { days: '00', hours: '00', mins: '00', secs: '00' } });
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

  submitBlessing() {
    const { blessName, blessMsg } = this.data;
    if (!blessName.trim() || !blessMsg.trim()) {
      wx.showToast({ title: '请填写名字和祝福', icon: 'none' });
      return;
    }
    const now = new Date();
    const time = `${now.getMonth()+1}/${now.getDate()} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
    const blessings = [{ name: blessName, msg: blessMsg, time }, ...this.data.blessings];
    this.setData({ blessings, blessName: '', blessMsg: '' });
    // 存本地
    wx.setStorageSync('wedding_blessings', blessings);
    wx.showToast({ title: '祝福已送出 💝', icon: 'success' });
  },

  initBlessings() {
    const saved = wx.getStorageSync('wedding_blessings') || [];
    if (saved.length === 0) {
      // 预设示例祝福
      this.setData({ blessings: [
        { name: '妈妈', msg: '亦富、静静，看着你们走到今天，妈妈心里高兴。以后的日子，两个人好好的。', time: '6/3 10:30' },
        { name: '爸爸', msg: '儿子，成家了就是大人了。对静静好一点，好好过日子。', time: '6/3 10:31' },
        { name: '深圳的同事阿杰', msg: '老杨终于结婚了！从代码到婚礼，一路看着你们走过来。祝你们新婚快乐！', time: '6/3 10:32' },
        { name: '静静的闺蜜', msg: '静静要幸福！你找到了一个把你写进代码里的男人——这比任何情书都浪漫 💕', time: '6/3 10:33' },
      ]});
    } else {
      this.setData({ blessings: saved });
    }
  },

  // ===== 分享 =====
  onShareAppMessage() {
    return {
      title: '杨亦富 ❤ 杨静静 | 婚礼请柬',
      desc: '2027年1月23日 · 腊月十六 · 诚邀您的见证',
      path: '/pages/index/index',
    };
  },

  onShareTimeline() {
    return {
      title: '杨亦富 ❤ 杨静静 | 婚礼请柬',
    };
  },
});
