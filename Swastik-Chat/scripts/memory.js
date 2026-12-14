(function () {
  const STORAGE_KEY = "swastik_chat_v1";

  function defaultState() {
    const now = Date.now();
    const initialChatId = "chat_" + now;
    return {
      theme: "light",
      soundEnabled: true,
      userName: "Friend",
      anger: 10,
      friendshipScore: 62,
      brain1Mode: false,
      devMode: false,
      devCommandsUsed: [],
      jealousCount: 0,
      angerHistory: [10],
      friendshipHistory: [62],
      memoryTags: [],
      discoveredGifs: [],
      discoveredSecretJokes: [],
      discoveredAnnouncements: [],
      discoveredChaosEvents: [],
      discoveredEndings: [],
      achievements: {},
      bossRecords: {
        played: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        bestScore: 0,
        lastEnding: null
      },
      stats: {
        messagesSent: 0,
        jokesHeard: 0,
        choicesMade: 0,
        courtTrials: 0,
        courtAcquittals: 0,
        wrongNumbers: 0,
        creepySurprises: 0
      },
      activeChatId: initialChatId,
      chats: [
        {
          id: initialChatId,
          title: "Chaos Session #1",
          createdAt: now,
          updatedAt: now,
          messages: []
        }
      ]
    };
  }

  let state = defaultState();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return state;
      const parsed = JSON.parse(raw);
      const base = defaultState();
      state = Object.assign({}, base, parsed);
      state.bossRecords = Object.assign({}, base.bossRecords, parsed.bossRecords || {});
      state.stats = Object.assign({}, base.stats, parsed.stats || {});
      if (!Array.isArray(state.chats) || state.chats.length === 0) {
        state.chats = base.chats;
        state.activeChatId = base.activeChatId;
      }
      if (!state.chats.some((c) => c.id === state.activeChatId)) {
        state.activeChatId = state.chats[0].id;
      }
    } catch (err) {
      console.warn("SwastikMemory load fallback:", err);
      state = defaultState();
    }
    return state;
  }

  function save() {
    try {
      // Keep chats bounded so localStorage stays clean on Android
      state.chats.forEach((chat) => {
        if (chat.messages.length > 220) {
          chat.messages = chat.messages.slice(-220);
        }
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn("SwastikMemory save warning:", err);
    }
  }

  function getState() {
    return state;
  }

  function resetAll() {
    state = defaultState();
    save();
    return state;
  }

  function getFriendshipTier(score) {
    const s = typeof score === "number" ? score : state.friendshipScore;
    if (s <= 0) return "Blocked";
    if (s < 20) return "Enemies";
    if (s < 40) return "Suspicious";
    if (s < 60) return "Complicated";
    if (s < 85) return "Good Friends";
    return "Best Friends";
  }

  function adjustMeters(angerDelta, friendDelta) {
    if (typeof angerDelta === "number" && angerDelta !== 0) {
      state.anger = Math.max(0, Math.min(100, state.anger + angerDelta));
      state.angerHistory.push(state.anger);
      if (state.angerHistory.length > 40) state.angerHistory.shift();
    }
    if (typeof friendDelta === "number" && friendDelta !== 0) {
      state.friendshipScore = Math.max(0, Math.min(100, state.friendshipScore + friendDelta));
      state.friendshipHistory.push(state.friendshipScore);
      if (state.friendshipHistory.length > 40) state.friendshipHistory.shift();
    }
    save();
  }

  function addMemoryTag(tag, label) {
    if (!tag) return;
    state.memoryTags.push({ tag: tag, label: label || tag, ts: Date.now() });
    if (state.memoryTags.length > 80) state.memoryTags.shift();
    save();
  }

  function unlockAchievement(id) {
    if (!id || state.achievements[id]) return null;
    state.achievements[id] = Date.now();
    save();
    const list = (window.SWASTIK_DB && window.SWASTIK_DB.extras && window.SWASTIK_DB.extras.achievements) || [];
    return list.find((a) => a.id === id) || { id: id, title: id, desc: "Achievement unlocked!" };
  }

  function markDiscovered(bucket, id) {
    if (!id || !Array.isArray(state[bucket])) return false;
    if (state[bucket].includes(id)) return false;
    state[bucket].push(id);
    save();
    return true;
  }

  function getActiveChat() {
    return state.chats.find((c) => c.id === state.activeChatId) || state.chats[0];
  }

  function appendMessage(msg) {
    const chat = getActiveChat();
    const entry = Object.assign(
      {
        id: "m_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        ts: Date.now(),
        delivered: true
      },
      msg
    );
    chat.messages.push(entry);
    chat.updatedAt = Date.now();
    if (chat.messages.length === 1 && msg.sender === "user" && chat.title.startsWith("Chaos Session")) {
      const clean = (msg.text || "New Chaos").trim().slice(0, 26);
      if (clean) chat.title = clean;
    }
    save();
    return entry;
  }

  function createNewChat() {
    const now = Date.now();
    const num = state.chats.length + 1;
    const chat = {
      id: "chat_" + now + "_" + Math.random().toString(36).slice(2, 5),
      title: "Chaos Session #" + num,
      createdAt: now,
      updatedAt: now,
      messages: []
    };
    state.chats.unshift(chat);
    state.activeChatId = chat.id;
    save();
    return chat;
  }

  function switchChat(chatId) {
    if (state.chats.some((c) => c.id === chatId)) {
      state.activeChatId = chatId;
      save();
      return getActiveChat();
    }
    return null;
  }

  function clearActiveChat() {
    const chat = getActiveChat();
    chat.messages = [];
    chat.updatedAt = Date.now();
    save();
  }

  function deleteChat(chatId) {
    if (state.chats.length <= 1) {
      clearActiveChat();
      return getActiveChat();
    }
    state.chats = state.chats.filter((c) => c.id !== chatId);
    if (state.activeChatId === chatId) {
      state.activeChatId = state.chats[0].id;
    }
    save();
    return getActiveChat();
  }

  function searchMessages(query) {
    const q = (query || "").trim().toLowerCase();
    if (!q) return [];
    const hits = [];
    for (let i = 0; i < state.chats.length; i++) {
      const ch = state.chats[i];
      for (let j = ch.messages.length - 1; j >= 0; j--) {
        const m = ch.messages[j];
        const hay = ((m.text || "") + " " + (m.caption || "")).toLowerCase();
        if (hay.includes(q)) {
          hits.push({
            chatId: ch.id,
            chatTitle: ch.title,
            msgId: m.id,
            sender: m.senderName || m.sender,
            snippet: (m.text || m.caption || "").slice(0, 72)
          });
          if (hits.length >= 30) return hits;
        }
      }
    }
    return hits;
  }

  load();

  window.SwastikMemory = {
    load: load,
    save: save,
    getState: getState,
    resetAll: resetAll,
    getFriendshipTier: getFriendshipTier,
    adjustMeters: adjustMeters,
    addMemoryTag: addMemoryTag,
    unlockAchievement: unlockAchievement,
    markDiscovered: markDiscovered,
    getActiveChat: getActiveChat,
    appendMessage: appendMessage,
    createNewChat: createNewChat,
    switchChat: switchChat,
    clearActiveChat: clearActiveChat,
    deleteChat: deleteChat,
    searchMessages: searchMessages
  };
})();
