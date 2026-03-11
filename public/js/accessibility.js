// Accessibility scripts for High Contrast, Large Fonts, and Speech-to-Text

document.addEventListener('DOMContentLoaded', () => {
  const highContrastBtn = document.getElementById('highContrastToggle');
  const largeFontBtn = document.getElementById('largeFontToggle');
  const focusModeBtn = document.getElementById('focusModeToggle');
  const speechBtn = document.getElementById('speech-to-text-btn');
  const taskInput = document.getElementById('new-task-title');

  // Initialization from localStorage
  const applySettings = () => {
    // Focus Mode
    if (localStorage.getItem('focusMode') === 'true') {
      document.documentElement.setAttribute('data-focus', 'true');
      if (focusModeBtn) focusModeBtn.setAttribute('aria-pressed', 'true');
    }

    // High Contrast
    if (localStorage.getItem('highContrast') === 'true') {
      document.documentElement.setAttribute('data-contrast', 'high');
      if (highContrastBtn) highContrastBtn.setAttribute('aria-pressed', 'true');
    }
    
    // Large Font
    if (localStorage.getItem('largeFont') === 'true') {
      document.documentElement.setAttribute('data-font', 'large');
      if (largeFontBtn) largeFontBtn.setAttribute('aria-pressed', 'true');
    }

    // Color Theme
    const savedTheme = localStorage.getItem('appTheme') || 'default';
    document.documentElement.setAttribute('data-app-theme', savedTheme);
    document.querySelectorAll('.theme-dot').forEach(dot => {
      dot.classList.toggle('active', dot.dataset.theme === savedTheme);
    });
  };

  // High contrast toggle
  if (highContrastBtn) {
    highContrastBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-contrast');
      if (current === 'high') {
        document.documentElement.removeAttribute('data-contrast');
        localStorage.setItem('highContrast', 'false');
        highContrastBtn.setAttribute('aria-pressed', 'false');
      } else {
        document.documentElement.setAttribute('data-contrast', 'high');
        localStorage.setItem('highContrast', 'true');
        highContrastBtn.setAttribute('aria-pressed', 'true');
      }
    });
  }

  // Large font toggle
  if (largeFontBtn) {
    largeFontBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-font');
      if (current === 'large') {
        document.documentElement.removeAttribute('data-font');
        localStorage.setItem('largeFont', 'false');
        largeFontBtn.setAttribute('aria-pressed', 'false');
      } else {
        document.documentElement.setAttribute('data-font', 'large');
        localStorage.setItem('largeFont', 'true');
        largeFontBtn.setAttribute('aria-pressed', 'true');
      }
    });
  }

  // Focus Mode toggle
  if (focusModeBtn) {
    focusModeBtn.addEventListener('click', () => {
      const isFocus = document.documentElement.getAttribute('data-focus') === 'true';
      if (isFocus) {
        document.documentElement.removeAttribute('data-focus');
        localStorage.setItem('focusMode', 'false');
        focusModeBtn.setAttribute('aria-pressed', 'false');
      } else {
        document.documentElement.setAttribute('data-focus', 'true');
        localStorage.setItem('focusMode', 'true');
        focusModeBtn.setAttribute('aria-pressed', 'true');
      }
    });
  }

  // Theme Selector logic
  document.querySelectorAll('.theme-dot').forEach(dot => {
    dot.addEventListener('click', () => {
      const theme = dot.dataset.theme;
      document.documentElement.setAttribute('data-app-theme', theme);
      localStorage.setItem('appTheme', theme);
      document.querySelectorAll('.theme-dot').forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
    });
  });

  // OS Dark mode preference
  const preferDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const applyTheme = (e) => {
    if (e.matches) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  };
  applyTheme(preferDarkQuery);
  preferDarkQuery.addEventListener('change', applyTheme);

  // Apply all saved settings on load
  applySettings();

  // Web Speech API for Speech-to-Text Setup
  if (speechBtn && taskInput) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        document.querySelectorAll('.speech-btn').forEach(btn => {
           if (btn.classList.contains('listening')) btn.setAttribute('aria-label', 'Listening...');
        });
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (window.lastSpeakTarget === 'desc') {
          const descInput = document.getElementById('new-task-description');
          if (descInput) descInput.value = descInput.value ? `${descInput.value} ${transcript}` : transcript;
        } else {
          taskInput.value = taskInput.value ? `${taskInput.value} ${transcript}` : transcript;
        }
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'not-allowed') alert('Microphone access denied.');
      };

      recognition.onend = () => {
        document.querySelectorAll('.speech-btn').forEach(btn => btn.classList.remove('listening'));
      };

      const startRecognition = (target) => {
        window.lastSpeakTarget = target;
        try { recognition.start(); } catch (err) { console.error(err); }
      };

      speechBtn.addEventListener('click', (e) => {
        e.preventDefault();
        speechBtn.classList.add('listening');
        startRecognition('title');
      });

      const descSpeechBtn = document.getElementById('desc-speech-btn');
      if (descSpeechBtn) {
        descSpeechBtn.addEventListener('click', (e) => {
          e.preventDefault();
          descSpeechBtn.classList.add('listening');
          startRecognition('desc');
        });
      }
    } else {
      document.querySelectorAll('.speech-btn').forEach(btn => btn.style.display = 'none');
    }
  }

  // --- Color Themes ---
  const themeDots = document.querySelectorAll('.theme-dot');
  const savedTheme = localStorage.getItem('app-theme') || 'default';
  document.documentElement.setAttribute('data-app-theme', savedTheme);

  themeDots.forEach(dot => {
    dot.addEventListener('click', () => {
      const theme = dot.dataset.theme;
      document.documentElement.setAttribute('data-app-theme', theme);
      localStorage.setItem('app-theme', theme);
    });
  });

  // Audio Feedback Logic
  const playSuccessSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime); 
      oscillator.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.1); 
      gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      console.log('Audio feedback error:', e);
    }
  };

  // Focus Timer Logic
  const timerDisplay = document.getElementById('timer-display');
  const timerStartBtn = document.getElementById('timer-start');
  const timerResetBtn = document.getElementById('timer-reset');
  const timerMinutesInput = document.getElementById('timer-minutes');

  if (timerDisplay && timerStartBtn && timerResetBtn && timerMinutesInput) {
    let timeLeft = parseInt(timerMinutesInput.value) * 60;
    let timerInterval = null;

    const updateDisplay = () => {
      const minutes = Math.floor(timeLeft / 60);
      const seconds = timeLeft % 60;
      timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };

    timerMinutesInput.addEventListener('input', () => {
      if (!timerInterval) {
        timeLeft = parseInt(timerMinutesInput.value) * 60;
        updateDisplay();
      }
    });

    timerStartBtn.addEventListener('click', () => {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
        timerStartBtn.textContent = 'Start';
      } else {
        if (timeLeft <= 0) timeLeft = parseInt(timerMinutesInput.value) * 60;
        timerInterval = setInterval(() => {
          timeLeft--;
          updateDisplay();
          if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;
            timerStartBtn.textContent = 'Start';
            alert('Focus session complete! Take a break.');
            playSuccessSound();
          }
        }, 1000);
        timerStartBtn.textContent = 'Pause';
      }
    });

    timerResetBtn.addEventListener('click', () => {
      clearInterval(timerInterval);
      timerInterval = null;
      timeLeft = parseInt(timerMinutesInput.value) * 60;
      updateDisplay();
      timerStartBtn.textContent = 'Start';
    });
  }

  // --- Motivational Quotes ---
  const quotes = [
    "The best way to predict the future is to create it.",
    "Small steps lead to big results.",
    "Don't stop until you're proud.",
    "Action is the foundational key to all success.",
    "Focus on being productive, not busy.",
    "The secret of getting ahead is getting started."
  ];

  const setDailyQuote = () => {
    const quoteTxt = document.getElementById('motivation-text');
    if (quoteTxt) {
      const randomIndex = Math.floor(Math.random() * quotes.length);
      quoteTxt.textContent = `"${quotes[randomIndex]}"`;
    }
  };

  setDailyQuote();

  // Listen for task completion events
  window.addEventListener('taskCompleted', playSuccessSound);

  // --- Text-to-Speech Features ---
  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  // 1. Reading View (List)
  const readingViewBtn = document.getElementById('reading-view-btn');
  const stopReadingBtn = document.getElementById('stop-reading-btn');

  if (readingViewBtn && stopReadingBtn) {
    readingViewBtn.addEventListener('click', () => {
      const tasks = document.querySelectorAll('.task-item');
      if (tasks.length === 0) {
        speakText("Your task list is empty.");
        return;
      }
      
      let text = "Reading your plan. ";
      tasks.forEach((item, i) => {
        const title = item.querySelector('.task-title').textContent;
        const desc = item.querySelector('.task-description')?.textContent || "No description.";
        text += `Task ${i+1}: ${title}. ${desc} `;
      });

      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        
        utterance.onstart = () => {
          stopReadingBtn.style.display = 'inline-block';
          readingViewBtn.style.display = 'none';
        };
        
        utterance.onend = () => {
          stopReadingBtn.style.display = 'none';
          readingViewBtn.style.display = 'inline-block';
        };

        window.speechSynthesis.speak(utterance);
      }
    });

    stopReadingBtn.addEventListener('click', () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        stopReadingBtn.style.display = 'none';
        readingViewBtn.style.display = 'inline-block';
      }
    });
  }

  // 2. Individual Speak
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.speak-task-btn');
    if (btn) {
      const title = btn.dataset.title;
      const desc = btn.dataset.desc;
      const priority = btn.dataset.priority;
      const reminder = btn.dataset.reminder;
      
      let speech = `Task: ${title}. `;
      speech += `Priority: ${priority}. `;
      if (desc) speech += `Description: ${desc}. `;
      if (reminder) speech += `Reminder set for ${reminder}. `;
      
      speakText(speech);
    }
  });

  // --- Browser Reminders ---
  const reminderRegistry = new Set();
  
  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
  }

  const checkReminders = () => {
    const tasks = document.querySelectorAll('.task-item');
    const now = new Date().getTime();

    tasks.forEach(item => {
      const reminderBadge = item.querySelector('.reminder-badge');
      if (reminderBadge && reminderBadge.title) {
        // Extract time from title "Reminder set for 3/9/2026, 9:56:00 PM"
        const timeStr = reminderBadge.title.replace("Reminder set for ", "");
        const reminderTime = new Date(timeStr).getTime();
        const taskId = item.querySelector('.checkbox-custom').dataset.id;

        if (reminderTime > 0 && now >= reminderTime && !reminderRegistry.has(taskId)) {
          const title = item.querySelector('.task-title').textContent;
          if (Notification.permission === "granted") {
            new Notification("Task Reminder", {
              body: `It's time for: ${title}`,
              icon: "../favicon.ico"
            });
            reminderRegistry.add(taskId);
          } else {
            alert(`Reminder: It's time for "${title}"`);
            reminderRegistry.add(taskId);
          }
        }
      }
    });
  };
  setInterval(checkReminders, 10000); // Check every 10 seconds
});
