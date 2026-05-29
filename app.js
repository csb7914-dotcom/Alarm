/**
 * Windows Fluent Alarm & Clock - Core Application Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize App Modules
  ThemeManager.init();
  TabManager.init();
  SoundSynthesizer.init();
  TimeManager.init();
  AlarmManager.init();
  WorldClockManager.init();
  TimerManager.init();
  StopwatchManager.init();
});

/* ==========================================
   1. THEME MANAGER (다크/라이트 테마 제어)
   ========================================== */
const ThemeManager = {
  themeBtn: null,
  
  init() {
    this.themeBtn = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('theme') || 'dark';
    
    if (savedTheme === 'light') {
      document.body.classList.remove('dark-theme');
      this.updateButtonUI(false);
    } else {
      document.body.classList.add('dark-theme');
      this.updateButtonUI(true);
    }
    
    this.themeBtn.addEventListener('click', () => this.toggleTheme());
  },
  
  toggleTheme() {
    const isDark = document.body.classList.toggle('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    this.updateButtonUI(isDark);
  },
  
  updateButtonUI(isDark) {
    const icon = this.themeBtn.querySelector('.theme-icon');
    const text = this.themeBtn.querySelector('.theme-text');
    
    if (isDark) {
      icon.textContent = 'light_mode';
      text.textContent = '라이트 모드';
    } else {
      icon.textContent = 'dark_mode';
      text.textContent = '다크 모드';
    }
  }
};

/* ==========================================
   2. TAB MANAGER (사이드바 탭 전환)
   ========================================== */
const TabManager = {
  init() {
    const navItems = document.querySelectorAll('.nav-item');
    const panels = document.querySelectorAll('.tab-panel');
    
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        // Remove active class from all nav items and panels
        navItems.forEach(n => n.classList.remove('active'));
        panels.forEach(p => p.classList.remove('active'));
        
        // Add active class to current selection
        item.classList.add('active');
        const tabId = item.getAttribute('data-tab');
        document.getElementById(`tab-${tabId}`).classList.add('active');
      });
    });
  }
};

/* ==========================================
   3. SOUND SYNTHESIZER (Web Audio API 알람음)
   ========================================== */
const SoundSynthesizer = {
  audioCtx: null,
  activeSources: [],
  synthInterval: null,
  isPlaying: false,

  init() {
    // AudioContext will be initialized on first user interaction to satisfy browser policies.
  },

  lazyInit() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  },

  play(type, volume = 0.8) {
    this.lazyInit();
    if (this.isPlaying) this.stop();
    this.isPlaying = true;
    
    switch (type) {
      case 'chime':
        this.playChimePattern(volume);
        break;
      case 'cosmic':
        this.playCosmicPattern(volume);
        break;
      case 'classic':
        this.playClassicPattern(volume);
        break;
      case 'gentle':
        this.playGentlePattern(volume);
        break;
      default:
        this.playChimePattern(volume);
    }
  },

  stop() {
    this.isPlaying = false;
    if (this.synthInterval) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
    this.activeSources.forEach(source => {
      try { source.stop(); } catch(e) {}
    });
    this.activeSources = [];
  },

  // Sound Pattern 1: 맑은 아침 차임 (Chime)
  playChimePattern(volume) {
    const triggerChime = () => {
      if (!this.isPlaying) return;
      const now = this.audioCtx.currentTime;
      
      const freqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 (아름다운 C Major Chord)
      freqs.forEach((freq, index) => {
        const osc = this.audioCtx.createOscillator();
        const gainNode = this.audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + index * 0.15);
        
        gainNode.gain.setValueAtTime(0, now + index * 0.15);
        gainNode.gain.linearRampToValueAtTime(0.2 * volume, now + index * 0.15 + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + index * 0.15 + 1.8);
        
        osc.connect(gainNode);
        gainNode.connect(this.audioCtx.destination);
        
        osc.start(now + index * 0.15);
        osc.stop(now + index * 0.15 + 2.0);
        this.activeSources.push(osc);
      });
    };
    
    triggerChime();
    this.synthInterval = setInterval(triggerChime, 2500);
  },

  // Sound Pattern 2: 우주 신호음 (Cosmic Synth)
  playCosmicPattern(volume) {
    const triggerCosmic = () => {
      if (!this.isPlaying) return;
      const now = this.audioCtx.currentTime;
      
      const osc1 = this.audioCtx.createOscillator();
      const osc2 = this.audioCtx.createOscillator();
      const gainNode = this.audioCtx.createGain();
      
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(220, now); // A3
      osc1.frequency.exponentialRampToValueAtTime(880, now + 1.2); // Pitch sweep
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(440, now);
      // FM modulation simulation
      osc2.frequency.linearRampToValueAtTime(445, now + 0.6);
      osc2.frequency.linearRampToValueAtTime(435, now + 1.2);
      
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.3 * volume, now + 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
      
      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(this.audioCtx.destination);
      
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.5);
      osc2.stop(now + 1.5);
      
      this.activeSources.push(osc1, osc2);
    };
    
    triggerCosmic();
    this.synthInterval = setInterval(triggerCosmic, 1800);
  },

  // Sound Pattern 3: 클래식 전자음 (Retro Digital)
  playClassicPattern(volume) {
    const triggerClassic = () => {
      if (!this.isPlaying) return;
      const now = this.audioCtx.currentTime;
      
      // Beep Beep Beep Beep
      for (let i = 0; i < 4; i++) {
        const osc = this.audioCtx.createOscillator();
        const gainNode = this.audioCtx.createGain();
        
        osc.type = 'square';
        osc.frequency.setValueAtTime(2500, now + i * 0.25);
        
        gainNode.gain.setValueAtTime(0, now + i * 0.25);
        gainNode.gain.linearRampToValueAtTime(0.15 * volume, now + i * 0.25 + 0.02);
        gainNode.gain.setValueAtTime(0.15 * volume, now + i * 0.25 + 0.12);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + i * 0.25 + 0.15);
        
        osc.connect(gainNode);
        gainNode.connect(this.audioCtx.destination);
        
        osc.start(now + i * 0.25);
        osc.stop(now + i * 0.25 + 0.2);
        this.activeSources.push(osc);
      }
    };
    
    triggerClassic();
    this.synthInterval = setInterval(triggerClassic, 1500);
  },

  // Sound Pattern 4: 포근한 앰비언트 (Gentle Bells)
  playGentlePattern(volume) {
    const triggerGentle = () => {
      if (!this.isPlaying) return;
      const now = this.audioCtx.currentTime;
      
      const freqs = [329.63, 392.00, 493.88, 587.33]; // E4, G4, B4, D5 (Pentatonic E minor)
      freqs.forEach((freq, index) => {
        const osc = this.audioCtx.createOscillator();
        const gainNode = this.audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + index * 0.3);
        
        gainNode.gain.setValueAtTime(0, now + index * 0.3);
        gainNode.gain.linearRampToValueAtTime(0.25 * volume, now + index * 0.3 + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + index * 0.3 + 2.0);
        
        osc.connect(gainNode);
        gainNode.connect(this.audioCtx.destination);
        
        osc.start(now + index * 0.3);
        osc.stop(now + index * 0.3 + 2.2);
        this.activeSources.push(osc);
      });
    };
    
    triggerGentle();
    this.synthInterval = setInterval(triggerGentle, 3200);
  }
};

/* ==========================================
   4. TIME MANAGER (실시간 날짜/시계 및 동기화)
   ========================================== */
const TimeManager = {
  dateEl: null,
  timeEl: null,
  homeTimeEl: null,
  homeDateEl: null,
  
  init() {
    this.dateEl = document.getElementById('live-date');
    this.timeEl = document.getElementById('live-time');
    this.homeTimeEl = document.getElementById('home-world-time');
    this.homeDateEl = document.getElementById('home-world-date');
    
    this.updateClocks();
    setInterval(() => this.updateClocks(), 1000);
  },
  
  updateClocks() {
    const now = new Date();
    
    // Core digital clock format (21:00:05)
    const optionsDate = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
    const dateStr = now.toLocaleDateString('ko-KR', optionsDate);
    const timeStr = now.toLocaleTimeString('ko-KR', { hour12: false });
    
    if (this.dateEl) this.dateEl.textContent = dateStr;
    if (this.timeEl) this.timeEl.textContent = timeStr;
    
    // World Clock - Home Location Card (Seoul)
    const homeHours = String(now.getHours()).padStart(2, '0');
    const homeMinutes = String(now.getMinutes()).padStart(2, '0');
    const homeAmpmStr = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    const homeDayStr = now.toLocaleDateString('ko-KR', { weekday: 'long' });
    
    if (this.homeTimeEl) this.homeTimeEl.textContent = `${homeHours}:${homeMinutes}`;
    if (this.homeDateEl) this.homeDateEl.textContent = `${homeAmpmStr}, ${homeDayStr}`;
    
    // Perform real-time alarm checking every second
    AlarmManager.tick(now);
    
    // Dynamic updates for user added world clocks
    WorldClockManager.updateClocks(now);
    
    // Dynamic updates for running timers
    TimerManager.tick();
  }
};

/* ==========================================
   5. ALARM MANAGER (알람 생성, 스토리지, 작동)
   ========================================== */
const AlarmManager = {
  alarms: [],
  activeTriggeredAlarm: null,
  snoozedAlarmsQueue: [],
  
  // DOM Elements
  listContainer: null,
  btnAddAlarm: null,
  modal: null,
  form: null,
  
  init() {
    this.listContainer = document.getElementById('alarms-list');
    this.btnAddAlarm = document.getElementById('btn-add-alarm');
    this.modal = document.getElementById('modal-alarm');
    this.form = document.getElementById('form-alarm');
    
    // Populate Form Selects (Hour/Minute)
    this.populateSelects();
    
    // Load existing alarms
    this.loadAlarms();
    this.render();
    
    // Event Listeners
    this.btnAddAlarm.addEventListener('click', () => this.openAddModal());
    this.form.addEventListener('submit', (e) => this.saveAlarm(e));
    
    // Volume slider display updater
    const volInput = document.getElementById('alarm-volume');
    const volVal = document.getElementById('alarm-volume-val');
    volInput.addEventListener('input', (e) => {
      volVal.textContent = e.target.value + '%';
    });
    
    // Day Buttons inside modal
    const dayButtons = this.form.querySelectorAll('.day-btn');
    dayButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        btn.classList.toggle('active');
      });
    });
    
    // Modal Close buttons
    const closeBtns = document.querySelectorAll('.modal-close, .btn-cancel');
    closeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modalId = btn.getAttribute('data-modal');
        if (modalId === 'modal-alarm') this.closeModal();
      });
    });
    
    // Trigger Overlay Buttons
    document.getElementById('btn-alarm-dismiss').addEventListener('click', () => this.dismissTriggeredAlarm());
    document.getElementById('btn-alarm-snooze').addEventListener('click', () => this.snoozeTriggeredAlarm());
  },
  
  populateSelects() {
    const hrSelect = document.getElementById('alarm-hour');
    const minSelect = document.getElementById('alarm-minute');
    
    for (let i = 0; i < 24; i++) {
      const opt = document.createElement('option');
      opt.value = i;
      opt.textContent = String(i).padStart(2, '0');
      hrSelect.appendChild(opt);
    }
    
    for (let i = 0; i < 60; i++) {
      const opt = document.createElement('option');
      opt.value = i;
      opt.textContent = String(i).padStart(2, '0');
      minSelect.appendChild(opt);
    }
  },
  
  loadAlarms() {
    const raw = localStorage.getItem('alarms');
    this.alarms = raw ? JSON.parse(raw) : [];
  },
  
  saveToStorage() {
    localStorage.setItem('alarms', JSON.stringify(this.alarms));
  },
  
  openAddModal() {
    this.form.reset();
    document.getElementById('alarm-id').value = '';
    document.getElementById('alarm-modal-title').textContent = '새 알람 추가';
    
    // Reset day selector active states
    this.form.querySelectorAll('.day-btn').forEach(btn => btn.classList.remove('active'));
    
    // Pre-populate with current hour and minute
    const now = new Date();
    document.getElementById('alarm-hour').value = now.getHours();
    document.getElementById('alarm-minute').value = now.getMinutes();
    
    // Reset volume slider & snooze duration
    document.getElementById('alarm-volume').value = 80;
    document.getElementById('alarm-volume-val').textContent = '80%';
    document.getElementById('alarm-snooze-duration').value = 5;
    
    this.modal.classList.add('active');
  },
  
  openEditModal(alarm) {
    document.getElementById('alarm-id').value = alarm.id;
    document.getElementById('alarm-modal-title').textContent = '알람 편집';
    document.getElementById('alarm-hour').value = alarm.hour;
    document.getElementById('alarm-minute').value = alarm.minute;
    document.getElementById('alarm-label').value = alarm.label;
    document.getElementById('alarm-sound').value = alarm.sound || 'chime';
    
    // Map volume and snooze
    const vol = alarm.volume !== undefined ? alarm.volume : 0.8;
    document.getElementById('alarm-volume').value = vol * 100;
    document.getElementById('alarm-volume-val').textContent = Math.round(vol * 100) + '%';
    document.getElementById('alarm-snooze-duration').value = alarm.snoozeDuration !== undefined ? alarm.snoozeDuration : 5;
    
    // Set active days
    const dayButtons = this.form.querySelectorAll('.day-btn');
    dayButtons.forEach(btn => {
      const day = parseInt(btn.getAttribute('data-day'));
      if (alarm.repeatDays.includes(day)) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
    
    this.modal.classList.add('active');
  },
  
  closeModal() {
    this.modal.classList.remove('active');
  },
  
  saveAlarm(e) {
    e.preventDefault();
    
    const id = document.getElementById('alarm-id').value;
    const hour = parseInt(document.getElementById('alarm-hour').value);
    const minute = parseInt(document.getElementById('alarm-minute').value);
    const label = document.getElementById('alarm-label').value.trim() || '알람';
    const sound = document.getElementById('alarm-sound').value;
    const volume = parseFloat(document.getElementById('alarm-volume').value) / 100;
    const snoozeDuration = parseInt(document.getElementById('alarm-snooze-duration').value);
    
    // Gather repeat days
    const repeatDays = [];
    this.form.querySelectorAll('.day-btn.active').forEach(btn => {
      repeatDays.push(parseInt(btn.getAttribute('data-day')));
    });
    
    if (id) {
      // Edit existing
      const index = this.alarms.findIndex(a => a.id === id);
      if (index !== -1) {
        this.alarms[index] = { ...this.alarms[index], hour, minute, label, repeatDays, sound, volume, snoozeDuration };
      }
    } else {
      // Create new
      const newAlarm = {
        id: 'alarm-' + Date.now(),
        hour,
        minute,
        label,
        repeatDays,
        sound,
        volume,
        snoozeDuration,
        active: true
      };
      this.alarms.push(newAlarm);
    }
    
    // Sort alarms by time chronologically
    this.alarms.sort((a, b) => (a.hour * 60 + a.minute) - (b.hour * 60 + b.minute));
    
    this.saveToStorage();
    this.closeModal();
    this.render();
  },
  
  deleteAlarm(id) {
    this.alarms = this.alarms.filter(a => a.id !== id);
    this.saveToStorage();
    this.render();
  },
  
  toggleActive(id, state) {
    const alarm = this.alarms.find(a => a.id === id);
    if (alarm) {
      alarm.active = state;
      // If toggling on, remove any active snooze entries for it
      if (state) {
        this.snoozedAlarmsQueue = this.snoozedAlarmsQueue.filter(q => q.alarmId !== id);
      }
      this.saveToStorage();
      this.render();
    }
  },
  
  render() {
    this.listContainer.innerHTML = '';
    
    if (this.alarms.length === 0) {
      this.listContainer.innerHTML = `
        <div class="empty-state">
          <span class="material-symbols-outlined empty-icon">notifications_off</span>
          <p>설정된 알람이 없습니다. 상단의 '알람 추가' 버튼을 눌러 새 알람을 만들어 보세요.</p>
        </div>
      `;
      return;
    }
    
    this.alarms.forEach(alarm => {
      const card = document.createElement('div');
      card.className = `alarm-card ${alarm.active ? '' : 'off'}`;
      
      const displayHour = String(alarm.hour).padStart(2, '0');
      const displayMin = String(alarm.minute).padStart(2, '0');
      const ampm = alarm.hour >= 12 ? '오후' : '오전';
      
      // Construct repeat days label text
      let repeatText = '한 번만 울림';
      if (alarm.repeatDays.length === 7) {
        repeatText = '매일';
      } else if (alarm.repeatDays.length > 0) {
        const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
        repeatText = alarm.repeatDays.map(d => dayNames[d]).join(', ') + '요일 반복';
      }
      
      // Volume & Snooze Info Text
      const volText = Math.round((alarm.volume !== undefined ? alarm.volume : 0.8) * 100) + '%';
      const snoozeText = (alarm.snoozeDuration !== undefined ? alarm.snoozeDuration : 5) + '분 스눕';
      const metaText = `음량 ${volText} · ${snoozeText}`;
      
      card.innerHTML = `
        <div class="alarm-info">
          <div class="alarm-time-wrapper">
            <span class="alarm-ampm">${ampm}</span>
            <span class="alarm-time">${displayHour}:${displayMin}</span>
          </div>
          <div class="alarm-label">${alarm.label} <span style="font-size: 11px; color: var(--text-muted); margin-left: 8px;">(${metaText})</span></div>
          <div class="alarm-repeat">${repeatText}</div>
        </div>
        <div class="alarm-controls">
          <label class="switch">
            <input type="checkbox" class="toggle-alarm-btn" ${alarm.active ? 'checked' : ''}>
            <span class="slider"></span>
          </label>
          <button class="btn-icon btn-edit-alarm" title="편집">
            <span class="material-symbols-outlined">edit</span>
          </button>
          <button class="btn-icon btn-delete-alarm" title="삭제" style="color: var(--color-danger)">
            <span class="material-symbols-outlined">delete</span>
          </button>
        </div>
      `;
      
      // Events mapping
      card.querySelector('.toggle-alarm-btn').addEventListener('change', (e) => {
        this.toggleActive(alarm.id, e.target.checked);
      });
      
      card.querySelector('.btn-edit-alarm').addEventListener('click', () => {
        this.openEditModal(alarm);
      });
      
      card.querySelector('.btn-delete-alarm').addEventListener('click', () => {
        this.deleteAlarm(alarm.id);
      });
      
      this.listContainer.appendChild(card);
    });
  },
  
  // Real-time ticking logic
  tick(now) {
    const currentHour = now.getHours();
    const currentMin = now.getMinutes();
    const currentSec = now.getSeconds();
    const currentDay = now.getDay();
    
    // We only trigger precisely at second 0 of the minute
    if (currentSec === 0) {
      // 1. Check standard scheduled alarms
      this.alarms.forEach(alarm => {
        if (!alarm.active) return;
        
        const isTimeMatch = alarm.hour === currentHour && alarm.minute === currentMin;
        const isDayMatch = alarm.repeatDays.length === 0 || alarm.repeatDays.includes(currentDay);
        
        if (isTimeMatch && isDayMatch) {
          this.trigger(alarm);
        }
      });
      
      // 2. Check snoozed queue
      const snoozesToTrigger = this.snoozedAlarmsQueue.filter(s => s.triggerTime <= now.getTime());
      snoozesToTrigger.forEach(snooze => {
        const originalAlarm = this.alarms.find(a => a.id === snooze.alarmId);
        if (originalAlarm) {
          // Trigger the snooze alert
          this.trigger({
            ...originalAlarm,
            label: `[일시중지됨] ${originalAlarm.label}`
          });
        }
        // Remove from queue
        this.snoozedAlarmsQueue = this.snoozedAlarmsQueue.filter(s => s.alarmId !== snooze.alarmId);
      });
    }
  },
  
  trigger(alarm) {
    // Prevent double triggering if already active
    if (this.activeTriggeredAlarm) return;
    
    this.activeTriggeredAlarm = alarm;
    
    // Set text overlay values
    const overlay = document.getElementById('alarm-trigger-screen');
    const labelEl = document.getElementById('trigger-label');
    const timeEl = document.getElementById('trigger-time');
    
    labelEl.textContent = alarm.label;
    timeEl.textContent = `${String(alarm.hour).padStart(2, '0')}:${String(alarm.minute).padStart(2, '0')}`;
    
    // Activate overlay screen
    overlay.classList.add('active');
    
    // Play custom synthesized sound with specific alarm volume
    SoundSynthesizer.play(alarm.sound || 'chime', alarm.volume !== undefined ? alarm.volume : 0.8);
    
    // Standard desktop browser notifications
    if (Notification.permission === 'granted') {
      new Notification(`알람: ${alarm.label}`, {
        body: `${String(alarm.hour).padStart(2, '0')}:${String(alarm.minute).padStart(2, '0')} 알람이 울립니다.`,
        icon: 'https://cdn-icons-png.flaticon.com/512/1827/1827379.png',
        tag: 'alarm-notify'
      });
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  },
  
  dismissTriggeredAlarm() {
    if (!this.activeTriggeredAlarm) return;
    
    // Stop synthesis
    SoundSynthesizer.stop();
    
    // Turn off overlay
    document.getElementById('alarm-trigger-screen').classList.remove('active');
    
    // If it was a one-time alarm (no repeating days), turn it off automatically
    const alarm = this.alarms.find(a => a.id === this.activeTriggeredAlarm.id);
    if (alarm && alarm.repeatDays.length === 0) {
      this.toggleActive(alarm.id, false);
    }
    
    this.activeTriggeredAlarm = null;
  },
  
  snoozeTriggeredAlarm() {
    if (!this.activeTriggeredAlarm) return;
    
    // Stop sound
    SoundSynthesizer.stop();
    
    // Turn off overlay
    document.getElementById('alarm-trigger-screen').classList.remove('active');
    
    // Add to snooze queue (triggered dynamically based on settings)
    const snoozeMinutes = this.activeTriggeredAlarm.snoozeDuration || 5; 
    const triggerTimeMs = Date.now() + snoozeMinutes * 60 * 1000;
    
    // Remove if there's already a snooze for this alarm
    this.snoozedAlarmsQueue = this.snoozedAlarmsQueue.filter(q => q.alarmId !== this.activeTriggeredAlarm.id);
    
    this.snoozedAlarmsQueue.push({
      alarmId: this.activeTriggeredAlarm.id,
      triggerTime: triggerTimeMs
    });
    
    // Notify user
    alert(`'${this.activeTriggeredAlarm.label}' 알람이 ${snoozeMinutes}분 동안 일시 중지되었습니다.`);
    
    this.activeTriggeredAlarm = null;
  }
};

/* ==========================================
   6. WORLD CLOCK MANAGER (세계 지도 시계 관리)
   ========================================== */
const WorldClockManager = {
  clocks: [],
  container: null,
  btnAddWorld: null,
  modal: null,
  form: null,
  select: null,
  
  // Static global cities data with timezone offsets
  cities: [
    { name: '도쿄, 일본', zone: 'Asia/Tokyo', offsetText: 'GMT+9', offset: 9 },
    { name: '베이징, 중국', zone: 'Asia/Shanghai', offsetText: 'GMT+8', offset: 8 },
    { name: '런던, 영국', zone: 'Europe/London', offsetText: 'GMT+1 (서머타임 자동 적용)', offset: 1 },
    { name: '파리, 프랑스', zone: 'Europe/Paris', offsetText: 'GMT+2', offset: 2 },
    { name: '뉴욕, 미국', zone: 'America/New_York', offsetText: 'GMT-4', offset: -4 },
    { name: '로스앤젤레스, 미국', zone: 'America/Los_Angeles', offsetText: 'GMT-7', offset: -7 },
    { name: '시드니, 호주', zone: 'Australia/Sydney', offsetText: 'GMT+10', offset: 10 },
    { name: '두바이, 아랍에미리트', zone: 'Asia/Dubai', offsetText: 'GMT+4', offset: 4 },
    { name: '카이로, 이집트', zone: 'Africa/Cairo', offsetText: 'GMT+3', offset: 3 },
    { name: '싱가포르', zone: 'Asia/Singapore', offsetText: 'GMT+8', offset: 8 }
  ],
  
  init() {
    this.container = document.getElementById('world-clocks-list');
    this.btnAddWorld = document.getElementById('btn-add-world');
    this.modal = document.getElementById('modal-world');
    this.form = document.getElementById('form-world');
    this.select = document.getElementById('world-city-select');
    
    this.populateCitiesDropdown();
    this.loadClocks();
    
    this.btnAddWorld.addEventListener('click', () => {
      this.modal.classList.add('active');
    });
    
    this.form.addEventListener('submit', (e) => this.addCity(e));
    
    // Handle close actions
    const closeBtns = this.modal.querySelectorAll('.modal-close, .btn-cancel');
    closeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.modal.classList.remove('active');
      });
    });
  },
  
  populateCitiesDropdown() {
    this.cities.forEach((city, index) => {
      const opt = document.createElement('option');
      opt.value = index;
      opt.textContent = `${city.name} (${city.offsetText})`;
      this.select.appendChild(opt);
    });
  },
  
  loadClocks() {
    const raw = localStorage.getItem('worldclocks');
    this.clocks = raw ? JSON.parse(raw) : [];
    this.render();
  },
  
  saveClocks() {
    localStorage.setItem('worldclocks', JSON.stringify(this.clocks));
  },
  
  addCity(e) {
    e.preventDefault();
    const cityIndex = parseInt(this.select.value);
    
    if (isNaN(cityIndex)) return;
    
    const cityData = this.cities[cityIndex];
    
    // Avoid duplicates
    if (this.clocks.some(c => c.zone === cityData.zone)) {
      alert('이미 추가된 도시입니다.');
      return;
    }
    
    this.clocks.push(cityData);
    this.saveClocks();
    this.modal.classList.remove('active');
    this.select.value = '';
    this.render();
  },
  
  removeCity(zone) {
    this.clocks = this.clocks.filter(c => c.zone !== zone);
    this.saveClocks();
    this.render();
  },
  
  updateClocks(now) {
    // Dynamic updates for added world clocks
    this.clocks.forEach(clock => {
      const card = document.getElementById(`wcard-${clock.zone.replace(/\//g, '-')}`);
      if (!card) return;
      
      const timeStr = this.getLocalTimeStr(clock.zone, now);
      const dateStr = this.getLocalDateStr(clock.zone, now);
      
      card.querySelector('.world-time').textContent = timeStr;
      card.querySelector('.world-date').textContent = dateStr;
    });
  },
  
  // Util: Get time string for a specific IANA timezone
  getLocalTimeStr(ianaZone, baseDate) {
    try {
      const formatter = new Intl.DateTimeFormat('ko-KR', {
        timeZone: ianaZone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      return formatter.format(baseDate);
    } catch (e) {
      // Fallback in case of lack of timezone support
      return '--:--';
    }
  },
  
  getLocalDateStr(ianaZone, baseDate) {
    try {
      const formatter = new Intl.DateTimeFormat('ko-KR', {
        timeZone: ianaZone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        weekday: 'long'
      });
      return formatter.format(baseDate);
    } catch (e) {
      return '';
    }
  },
  
  render() {
    this.container.innerHTML = '';
    
    if (this.clocks.length === 0) {
      this.container.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1; width: 100%;">
          <span class="material-symbols-outlined empty-icon">language</span>
          <p>등록된 세계 시계가 없습니다. 상단의 '도시 추가' 버튼을 눌러 관심 있는 세계의 시각을 추적해 보세요.</p>
        </div>
      `;
      return;
    }
    
    this.clocks.forEach(clock => {
      const elId = `wcard-${clock.zone.replace(/\//g, '-')}`;
      const card = document.createElement('div');
      card.className = 'world-card-small';
      card.id = elId;
      
      const now = new Date();
      const timeStr = this.getLocalTimeStr(clock.zone, now);
      const dateStr = this.getLocalDateStr(clock.zone, now);
      
      card.innerHTML = `
        <div>
          <h3 class="city-name">${clock.name}</h3>
          <div class="world-time">${timeStr}</div>
          <div class="world-date">${dateStr}</div>
        </div>
        <div class="world-card-footer">
          <span class="timezone-offset">${clock.offsetText}</span>
        </div>
        <button class="btn-icon btn-delete-world" title="삭제" style="color: var(--color-danger)">
          <span class="material-symbols-outlined">delete</span>
        </button>
      `;
      
      card.querySelector('.btn-delete-world').addEventListener('click', () => {
        this.removeCity(clock.zone);
      });
      
      this.container.appendChild(card);
    });
  }
};

/* ==========================================
   7. TIMER MANAGER (타이머 카운트다운 구현)
   ========================================== */
const TimerManager = {
  activeTimers: [],
  container: null,
  btnAddTimer: null,
  modal: null,
  form: null,
  
  init() {
    this.container = document.getElementById('timers-list');
    this.btnAddTimer = document.getElementById('btn-add-timer');
    this.modal = document.getElementById('modal-timer');
    this.form = document.getElementById('form-timer');
    
    this.populatePickerSelects();
    this.loadTimers();
    
    this.btnAddTimer.addEventListener('click', () => {
      this.openAddModal();
    });
    
    this.form.addEventListener('submit', (e) => this.addCustomTimer(e));
    
    // Quick presets handler
    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const sec = parseInt(btn.getAttribute('data-seconds'));
        const label = btn.textContent + ' 타이머';
        this.createTimer(sec, label);
      });
    });
    
    // Handle modal close
    const closeBtns = this.modal.querySelectorAll('.modal-close, .btn-cancel');
    closeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.modal.classList.remove('active');
      });
    });
  },
  
  populatePickerSelects() {
    const hrSelect = document.getElementById('timer-hour');
    const minSelect = document.getElementById('timer-minute');
    const secSelect = document.getElementById('timer-second');
    
    for (let i = 0; i < 24; i++) {
      const opt = document.createElement('option');
      opt.value = i;
      opt.textContent = String(i).padStart(2, '0');
      hrSelect.appendChild(opt);
    }
    
    for (let i = 0; i < 60; i++) {
      const opt = document.createElement('option');
      opt.value = i;
      opt.textContent = String(i).padStart(2, '0');
      minSelect.appendChild(opt);
      secSelect.appendChild(opt.cloneNode(true));
    }
    
    hrSelect.value = 0;
    minSelect.value = 5; // Default 5 mins
    secSelect.value = 0;
  },
  
  openAddModal() {
    this.form.reset();
    document.getElementById('timer-hour').value = 0;
    document.getElementById('timer-minute').value = 5;
    document.getElementById('timer-second').value = 0;
    this.modal.classList.add('active');
  },
  
  loadTimers() {
    const raw = localStorage.getItem('timers');
    const saved = raw ? JSON.parse(raw) : [];
    // Convert loaded timers into active running states
    this.activeTimers = saved.map(t => ({
      id: t.id,
      totalSeconds: t.totalSeconds,
      remainingSeconds: t.remainingSeconds,
      label: t.label,
      running: false // Pause by default on reload
    }));
    this.render();
  },
  
  saveTimers() {
    localStorage.setItem('timers', JSON.stringify(this.activeTimers));
  },
  
  createTimer(seconds, label) {
    const newTimer = {
      id: 'timer-' + Date.now(),
      totalSeconds: seconds,
      remainingSeconds: seconds,
      label: label || '타이머',
      running: true // start running immediately
    };
    
    this.activeTimers.push(newTimer);
    this.saveTimers();
    this.render();
  },
  
  addCustomTimer(e) {
    e.preventDefault();
    
    const hrs = parseInt(document.getElementById('timer-hour').value);
    const mins = parseInt(document.getElementById('timer-minute').value);
    const secs = parseInt(document.getElementById('timer-second').value);
    const label = document.getElementById('timer-label').value.trim() || '타이머';
    
    const totalSec = hrs * 3600 + mins * 60 + secs;
    
    if (totalSec <= 0) {
      alert('0초 초과의 시간을 설정해 주세요.');
      return;
    }
    
    this.createTimer(totalSec, label);
    this.modal.classList.remove('active');
  },
  
  deleteTimer(id) {
    this.activeTimers = this.activeTimers.filter(t => t.id !== id);
    this.saveTimers();
    this.render();
  },
  
  toggleTimer(id) {
    const timer = this.activeTimers.find(t => t.id === id);
    if (timer) {
      timer.running = !timer.running;
      this.saveTimers();
      this.render();
    }
  },
  
  resetTimer(id) {
    const timer = this.activeTimers.find(t => t.id === id);
    if (timer) {
      timer.remainingSeconds = timer.totalSeconds;
      timer.running = false;
      this.saveTimers();
      this.render();
    }
  },
  
  // Run once per second from core loop
  tick() {
    let changed = false;
    this.activeTimers.forEach(timer => {
      if (timer.running && timer.remainingSeconds > 0) {
        timer.remainingSeconds--;
        changed = true;
        
        // Timer completed!
        if (timer.remainingSeconds === 0) {
          timer.running = false;
          this.triggerTimerAlert(timer);
        }
      }
    });
    
    if (changed) {
      this.saveTimers();
      this.updateProgressUIs();
    }
  },
  
  triggerTimerAlert(timer) {
    // Play complete sound
    SoundSynthesizer.play('chime');
    
    setTimeout(() => {
      alert(`[타이머 종료] '${timer.label}' 타이머의 시간이 다 되었습니다!`);
      SoundSynthesizer.stop();
    }, 100);
    
    this.render();
  },
  
  // Format seconds to hh:mm:ss
  formatTime(totalSec) {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    
    let str = '';
    if (hrs > 0) {
      str += String(hrs).padStart(2, '0') + ':';
    }
    str += String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
    return str;
  },
  
  updateProgressUIs() {
    this.activeTimers.forEach(timer => {
      const card = document.getElementById(timer.id);
      if (!card) return;
      
      const timeStr = this.formatTime(timer.remainingSeconds);
      card.querySelector('.timer-ring-time').textContent = timeStr;
      
      // Update SVG Circular progress offset
      const progressRing = card.querySelector('.timer-ring-progress');
      const ratio = timer.remainingSeconds / timer.totalSeconds;
      const offset = 377 * (1 - ratio);
      progressRing.style.strokeDashoffset = offset;
    });
  },
  
  render() {
    this.container.innerHTML = '';
    
    if (this.activeTimers.length === 0) {
      this.container.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1; width: 100%;">
          <span class="material-symbols-outlined empty-icon">hourglass_disabled</span>
          <p>동작 중인 타이머가 없습니다. 프리셋을 선택하거나 직접 타이머를 추가해 보세요.</p>
        </div>
      `;
      return;
    }
    
    this.activeTimers.forEach(timer => {
      const card = document.createElement('div');
      card.className = 'timer-card';
      card.id = timer.id;
      
      const ratio = timer.remainingSeconds / timer.totalSeconds;
      const offset = 377 * (1 - ratio);
      
      const playIcon = timer.running ? 'pause' : 'play_arrow';
      const playTitle = timer.running ? '일시정지' : '시작';
      
      card.innerHTML = `
        <div class="timer-card-header">
          <span class="timer-card-title">${timer.label}</span>
          <button class="btn-icon btn-delete-timer" title="삭제" style="color: var(--color-danger)">
            <span class="material-symbols-outlined">delete</span>
          </button>
        </div>
        
        <div class="timer-ring-container">
          <svg class="timer-ring-svg">
            <circle class="timer-ring-bg" cx="70" cy="70" r="60"></circle>
            <circle class="timer-ring-progress" cx="70" cy="70" r="60" style="stroke-dashoffset: ${offset};"></circle>
          </svg>
          <div class="timer-ring-time">${this.formatTime(timer.remainingSeconds)}</div>
        </div>
        
        <div class="timer-card-controls">
          <button class="btn btn-secondary btn-reset" title="초기화">
            <span class="material-symbols-outlined">replay</span>
          </button>
          <button class="btn btn-accent btn-play-pause" title="${playTitle}">
            <span class="material-symbols-outlined">${playIcon}</span>
          </button>
        </div>
      `;
      
      // Events mapping
      card.querySelector('.btn-delete-timer').addEventListener('click', () => this.deleteTimer(timer.id));
      card.querySelector('.btn-play-pause').addEventListener('click', () => this.toggleTimer(timer.id));
      card.querySelector('.btn-reset').addEventListener('click', () => this.resetTimer(timer.id));
      
      this.container.appendChild(card);
    });
  }
};

/* ==========================================
   8. STOPWATCH MANAGER (0.01초 정밀 랩 카운트)
   ========================================== */
const StopwatchManager = {
  running: false,
  startTime: 0,
  elapsedTime: 0,
  timerInterval: null,
  
  laps: [],
  lastLapTime: 0,
  
  // DOM Elements
  displayEl: null,
  btnStart: null,
  btnLap: null,
  btnReset: null,
  lapListEl: null,
  lapTableEl: null,
  
  init() {
    this.displayEl = document.getElementById('stopwatch-time');
    this.btnStart = document.getElementById('btn-stopwatch-start');
    this.btnLap = document.getElementById('btn-stopwatch-lap');
    this.btnReset = document.getElementById('btn-stopwatch-reset');
    this.lapListEl = document.getElementById('lap-list');
    this.lapTableEl = document.getElementById('lap-table');
    
    this.btnStart.addEventListener('click', () => this.toggle());
    this.btnLap.addEventListener('click', () => this.recordLap());
    this.btnReset.addEventListener('click', () => this.reset());
  },
  
  toggle() {
    if (this.running) {
      // Pause
      this.running = false;
      this.elapsedTime += Date.now() - this.startTime;
      clearInterval(this.timerInterval);
      
      // Update Button
      this.btnStart.innerHTML = '<span class="material-symbols-outlined">play_arrow</span>시작';
      this.btnStart.className = 'btn btn-accent';
      this.btnLap.disabled = true;
    } else {
      // Start
      this.running = true;
      this.startTime = Date.now();
      this.timerInterval = setInterval(() => this.update(), 10);
      
      // Update Button
      this.btnStart.innerHTML = '<span class="material-symbols-outlined">pause</span>일시정지';
      this.btnStart.className = 'btn btn-secondary';
      this.btnLap.disabled = false;
    }
  },
  
  update() {
    const currentElapsed = this.elapsedTime + (Date.now() - this.startTime);
    this.displayEl.innerHTML = this.formatFormattedMs(currentElapsed);
  },
  
  formatFormattedMs(msTotal) {
    const totalCentiseconds = Math.floor(msTotal / 10);
    const centiseconds = totalCentiseconds % 100;
    const totalSeconds = Math.floor(totalCentiseconds / 100);
    const seconds = totalSeconds % 60;
    const totalMinutes = Math.floor(totalSeconds / 60);
    const minutes = totalMinutes % 60;
    const hours = Math.floor(totalMinutes / 60);
    
    let str = '';
    if (hours > 0) {
      str += String(hours).padStart(2, '0') + ':';
    }
    str += String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
    return `${str}<span class="ms">.${String(centiseconds).padStart(2, '0')}</span>`;
  },
  
  // Standard pure text helper for lists
  formatTextMs(msTotal) {
    const totalCentiseconds = Math.floor(msTotal / 10);
    const centiseconds = totalCentiseconds % 100;
    const totalSeconds = Math.floor(totalCentiseconds / 100);
    const seconds = totalSeconds % 60;
    const totalMinutes = Math.floor(totalSeconds / 60);
    const minutes = totalMinutes % 60;
    const hours = Math.floor(totalMinutes / 60);
    
    let str = '';
    if (hours > 0) {
      str += String(hours).padStart(2, '0') + ':';
    }
    str += String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0') + '.' + String(centiseconds).padStart(2, '0');
    return str;
  },
  
  recordLap() {
    if (!this.running) return;
    
    const currentTotal = this.elapsedTime + (Date.now() - this.startTime);
    const lapTime = currentTotal - this.lastLapTime;
    
    this.laps.push({
      number: this.laps.length + 1,
      lapTime: lapTime,
      totalTime: currentTotal
    });
    
    this.lastLapTime = currentTotal;
    this.renderLaps();
  },
  
  reset() {
    this.running = false;
    this.startTime = 0;
    this.elapsedTime = 0;
    this.lastLapTime = 0;
    this.laps = [];
    clearInterval(this.timerInterval);
    
    this.displayEl.innerHTML = '00:00:00<span class="ms">.00</span>';
    
    // Reset Buttons
    this.btnStart.innerHTML = '<span class="material-symbols-outlined">play_arrow</span>시작';
    this.btnStart.className = 'btn btn-accent';
    this.btnLap.disabled = true;
    
    this.renderLaps();
  },
  
  renderLaps() {
    this.lapListEl.innerHTML = '';
    
    if (this.laps.length === 0) {
      this.lapTableEl.style.display = 'none';
      return;
    }
    
    this.lapTableEl.style.display = 'table';
    
    // Identify fastest and slowest lap (if at least 2 laps exist)
    let fastestId = -1;
    let slowestId = -1;
    
    if (this.laps.length >= 2) {
      let min = Infinity;
      let max = -Infinity;
      
      this.laps.forEach(lap => {
        if (lap.lapTime < min) {
          min = lap.lapTime;
          fastestId = lap.number;
        }
        if (lap.lapTime > max) {
          max = lap.lapTime;
          slowestId = lap.number;
        }
      });
    }
    
    // Render descending (newest lap first)
    const reversedLaps = [...this.laps].reverse();
    
    reversedLaps.forEach(lap => {
      const row = document.createElement('tr');
      
      if (lap.number === fastestId) {
        row.className = 'lap-fastest';
      } else if (lap.number === slowestId) {
        row.className = 'lap-slowest';
      }
      
      const fastSlowLabel = lap.number === fastestId ? ' (최단)' : (lap.number === slowestId ? ' (최장)' : '');
      
      row.innerHTML = `
        <td>랩 ${lap.number}${fastSlowLabel}</td>
        <td>${this.formatTextMs(lap.lapTime)}</td>
        <td>${this.formatTextMs(lap.totalTime)}</td>
      `;
      this.lapListEl.appendChild(row);
    });
  }
};
