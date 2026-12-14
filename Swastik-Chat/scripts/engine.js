(function () {
  const MAX_RENDER_MESSAGES = 110;
  let renderLimit = MAX_RENDER_MESSAGES;
  let typingToken = 0;
  let isDisappeared = false;

  const els = {};

  function cacheDom() {
    els.sidebar = document.getElementById("sidebar");
    els.sidebarBackdrop = document.getElementById("sidebarBackdrop");
    els.openSidebarBtn = document.getElementById("openSidebarBtn");
    els.closeSidebarBtn = document.getElementById("closeSidebarBtn");
    els.brandIcon = document.getElementById("brandIcon");
    els.soundToggleBtn = document.getElementById("soundToggleBtn");
    els.soundIcon = document.getElementById("soundIcon");
    els.themeToggleBtn = document.getElementById("themeToggleBtn");
    els.themeIcon = document.getElementById("themeIcon");
    els.angerValue = document.getElementById("angerValue");
    els.angerBar = document.getElementById("angerBar");
    els.friendshipLabel = document.getElementById("friendshipLabel");
    els.friendshipPoints = document.getElementById("friendshipPoints");
    els.iqModeLabel = document.getElementById("iqModeLabel");
    els.devModeIndicator = document.getElementById("devModeIndicator");
    els.userNameInput = document.getElementById("userNameInput");
    els.btnJoke = document.getElementById("btnJoke");
    els.btnCourt = document.getElementById("btnCourt");
    els.btnBoss = document.getElementById("btnBoss");
    els.btnWrongNum = document.getElementById("btnWrongNum");
    els.btnChaos = document.getElementById("btnChaos");
    els.btnBrain1 = document.getElementById("btnBrain1");
    els.btnDashboard = document.getElementById("btnDashboard");
    els.btnNewChat = document.getElementById("btnNewChat");
    els.btnClearChat = document.getElementById("btnClearChat");
    els.searchInput = document.getElementById("searchInput");
    els.clearSearchBtn = document.getElementById("clearSearchBtn");
    els.searchResults = document.getElementById("searchResults");
    els.chatHistoryList = document.getElementById("chatHistoryList");
    els.chatHeader = document.getElementById("chatHeader");
    els.swastikAvatar = document.getElementById("swastikAvatar");
    els.activeModeTag = document.getElementById("activeModeTag");
    els.swastikStatus = document.getElementById("swastikStatus");
    els.quickJokeBtn = document.getElementById("quickJokeBtn");
    els.quickVaultBtn = document.getElementById("quickVaultBtn");
    els.modeBanner = document.getElementById("modeBanner");
    els.messageFeed = document.getElementById("messageFeed");
    els.typingRow = document.getElementById("typingRow");
    els.typingText = document.getElementById("typingText");
    els.choicesDock = document.getElementById("choicesDock");
    els.chatForm = document.getElementById("chatForm");
    els.messageInput = document.getElementById("messageInput");
    els.dashboardModal = document.getElementById("dashboardModal");
    els.closeDashboardBtn = document.getElementById("closeDashboardBtn");
    els.dashboardTabs = document.getElementById("dashboardTabs");
    els.dashboardBody = document.getElementById("dashboardBody");
    els.lightboxModal = document.getElementById("lightboxModal");
    els.closeLightboxBtn = document.getElementById("closeLightboxBtn");
    els.lightboxTitle = document.getElementById("lightboxTitle");
    els.lightboxImg = document.getElementById("lightboxImg");
    els.lightboxCaption = document.getElementById("lightboxCaption");
    els.lightboxMeta = document.getElementById("lightboxMeta");
    els.toastContainer = document.getElementById("toastContainer");
  }

  function showToast(text) {
    if (!text || !els.toastContainer) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = text;
    els.toastContainer.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3400);
  }

  function notifyAchievement(ach) {
    if (!ach) return;
    window.SwastikGifEngine.playSound("achievement.wav");
    showToast("Achievement Unlocked: " + ach.title);
  }

  function applyTheme() {
    const st = window.SwastikMemory.getState();
    document.body.classList.toggle("theme-dark", st.theme === "dark");
    document.body.classList.toggle("theme-light", st.theme !== "dark");
    els.themeIcon.textContent = st.theme === "dark" ? "☀️" : "🌙";
    els.soundIcon.textContent = st.soundEnabled ? "🔊" : "🔇";
  }

  function formatTime(ts) {
    try {
      return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      return "";
    }
  }

  function updateHeaderState() {
    const st = window.SwastikMemory.getState();
    const tier = window.SwastikMemory.getFriendshipTier(st.friendshipScore);
    const activeMode = window.SwastikFeatures.getActiveMode();

    els.angerValue.textContent = st.anger + "%";
    els.angerBar.style.width = st.anger + "%";
    els.friendshipLabel.textContent = tier;
    els.friendshipPoints.textContent = String(st.friendshipScore);
    els.iqModeLabel.textContent = st.brain1Mode ? "1% Brain" : "Overconfident";
    els.devModeIndicator.textContent = st.devMode ? "Dev Unlocked" : "Standard";
    els.btnBrain1.classList.toggle("active", st.brain1Mode);
    els.chatHeader.classList.toggle("rage-active", st.anger >= 100);

    let avatarFile = "avatar_normal.png";
    let statusText = "Online · Ready to ruin your peace";
    let modeTag = "";

    if (activeMode === "boss") {
      avatarFile = "avatar_boss.png";
      statusText = "BOSS BATTLE IN PROGRESS";
      modeTag = "Boss Fight";
    } else if (activeMode === "court") {
      avatarFile = "avatar_judge.png";
      statusText = "Comedy Court in Session";
      modeTag = "Court Mode";
    } else if (tier === "Blocked") {
      avatarFile = "avatar_rage.png";
      statusText = "Blocked you · Send a dramatic apology";
      modeTag = "Blocked";
    } else if (st.anger >= 100) {
      avatarFile = "avatar_rage.png";
      statusText = "100% DRAMATIC RAGE MODE";
      modeTag = "Rage Mode";
    } else if (isDisappeared) {
      avatarFile = "avatar_normal.png";
      statusText = "Last seen chasing a suspicious pigeon";
      modeTag = "Disappeared";
    } else if (st.jealousCount > 0) {
      avatarFile = "avatar_jealous.png";
      statusText = "Visibly jealous of other chatbots";
      modeTag = "Jealous";
    } else if (st.brain1Mode) {
      avatarFile = "avatar_brain1.png";
      statusText = "Operating on 1% Intelligence";
      modeTag = "1% Brain";
    } else if (tier === "Best Friends") {
      statusText = "Best Friends · Chaotically loyal";
    } else if (tier === "Enemies") {
      statusText = "Hostile · Plotting a terrible pun";
    }

    els.swastikAvatar.src = window.SwastikGifEngine.getImageUrl(avatarFile);
    els.swastikStatus.textContent = statusText;
    els.activeModeTag.textContent = modeTag;

    // Mode Banner rendering
    if (activeMode === "boss") {
      const b = window.SwastikFeatures.getBossState();
      if (b) {
        els.modeBanner.classList.remove("hidden");
        els.modeBanner.innerHTML =
          '<div class="hp-bars">' +
          '<div class="hp-group"><strong>You:</strong><div class="hp-track"><div class="hp-fill-player" style="width:' + b.playerHp + '%"></div></div><span class="meter-num">' + b.playerHp + '/100</span></div>' +
          '<div class="hp-group"><strong>Boss Swastik:</strong><div class="hp-track"><div class="hp-fill-boss" style="width:' + Math.round((b.bossHp / b.maxBossHp) * 100) + '%"></div></div><span class="meter-num">' + b.bossHp + "/" + b.maxBossHp + "</span></div>" +
          "</div>" +
          '<div class="meter-num">Round ' + b.round + "/10 · Score " + b.score + "</div>";
      }
    } else if (activeMode === "court") {
      const c = window.SwastikFeatures.getCourtState();
      els.modeBanner.classList.remove("hidden");
      els.modeBanner.innerHTML =
        "<div><strong>⚖️ " + (c ? c.data.title : "Comedy Court") + "</strong> · Judge, Prosecutor &amp; Witness: Swastik</div>";
    } else if (tier === "Blocked") {
      els.modeBanner.classList.remove("hidden");
      els.modeBanner.innerHTML =
        '<div><strong>🚫 Swastik blocked you.</strong> Friendship hit 0.</div>' +
        '<button id="apologyBtn" class="primary-small-btn" type="button" style="flex:0 0 auto;padding:0 14px;">Send Dramatic Apology</button>';
      const apBtn = document.getElementById("apologyBtn");
      if (apBtn) {
        apBtn.addEventListener("click", handleDramaticApology);
      }
    } else if (st.anger >= 100) {
      els.modeBanner.classList.remove("hidden");
      els.modeBanner.innerHTML =
        '<div><strong>🔥 DRAMATIC RAGE MODE (100%)</strong> · Praise his jokes or apologize to calm him!</div>' +
        '<button id="calmBtn" class="ghost-small-btn" type="button">Offer Virtual Banana</button>';
      const calmBtn = document.getElementById("calmBtn");
      if (calmBtn) {
        calmBtn.addEventListener("click", function () {
          window.SwastikMemory.adjustMeters(-35, 6);
          addBotMessage("*sniffs* Okay fine. The banana helps. Anger reduced to " + window.SwastikMemory.getState().anger + "%.");
          updateHeaderState();
        });
      }
    } else {
      els.modeBanner.classList.add("hidden");
      els.modeBanner.innerHTML = "";
    }
  }

  function renderChatHistory() {
    const st = window.SwastikMemory.getState();
    els.chatHistoryList.innerHTML = "";
    st.chats.forEach(function (chat) {
      const btn = document.createElement("div");
      btn.className = "history-item" + (chat.id === st.activeChatId ? " active" : "");

      const textWrap = document.createElement("div");
      textWrap.className = "history-item-text";
      const title = document.createElement("div");
      title.className = "history-item-title";
      title.textContent = chat.title;
      const last = chat.messages[chat.messages.length - 1];
      const prev = document.createElement("div");
      prev.className = "history-item-preview";
      prev.textContent = last ? (last.text || last.caption || "[Media]").slice(0, 42) : "Empty conversation";

      textWrap.appendChild(title);
      textWrap.appendChild(prev);
      btn.appendChild(textWrap);

      const del = document.createElement("button");
      del.className = "history-del-btn";
      del.type = "button";
      del.title = "Delete Chat";
      del.textContent = "🗑";
      del.addEventListener("click", function (ev) {
        ev.stopPropagation();
        window.SwastikMemory.deleteChat(chat.id);
        window.SwastikFeatures.clearActiveMode();
        clearChoices();
        renderMessages();
        renderChatHistory();
        updateHeaderState();
      });
      btn.appendChild(del);

      btn.addEventListener("click", function () {
        window.SwastikMemory.switchChat(chat.id);
        window.SwastikFeatures.clearActiveMode();
        clearChoices();
        renderLimit = MAX_RENDER_MESSAGES;
        renderMessages();
        renderChatHistory();
        updateHeaderState();
        closeSidebar();
      });

      els.chatHistoryList.appendChild(btn);
    });
  }

  function createMessageNode(msg) {
    const row = document.createElement("div");
    row.className = "msg-row " + (msg.sender || "bot") + (msg.isError ? " error-style" : "");
    row.dataset.msgId = msg.id;

    if (msg.sender === "guest" && msg.senderName) {
      const senderEl = document.createElement("div");
      senderEl.className = "msg-sender";
      senderEl.style.color = msg.senderColor || "var(--accent-primary)";
      senderEl.textContent = msg.senderName;
      row.appendChild(senderEl);
    }

    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";

    if (msg.gifFile) {
      const media = document.createElement("div");
      media.className = "msg-media";
      const img = document.createElement("img");
      const url = window.SwastikGifEngine.getGifUrl(msg.gifFile);
      img.src = url;
      img.alt = msg.gifTitle || "Animated GIF";
      img.loading = "lazy";
      media.appendChild(img);
      media.addEventListener("click", function () {
        openLightbox(url, msg.gifTitle || "Swastik GIF", msg.caption || "", msg.gifMeta || "");
      });
      bubble.appendChild(media);
      if (msg.caption) {
        const cap = document.createElement("div");
        cap.className = "msg-caption";
        cap.textContent = msg.caption;
        bubble.appendChild(cap);
      }
    } else if (msg.photoFile) {
      const media = document.createElement("div");
      media.className = "msg-media photo";
      const img = document.createElement("img");
      const url = window.SwastikGifEngine.getImageUrl(msg.photoFile);
      img.src = url;
      img.alt = msg.caption || "Photo from Swastik";
      img.loading = "lazy";
      media.appendChild(img);
      media.addEventListener("click", function () {
        openLightbox(url, "Photo from Swastik", msg.caption || "", "Embedded Fake Photo");
      });
      bubble.appendChild(media);
      if (msg.caption) {
        const cap = document.createElement("div");
        cap.className = "msg-caption";
        cap.textContent = msg.caption;
        bubble.appendChild(cap);
      }
    }

    if (msg.text) {
      const txt = document.createElement("div");
      txt.textContent = msg.text;
      bubble.appendChild(txt);
    }

    row.appendChild(bubble);

    if (msg.sender !== "system") {
      const meta = document.createElement("div");
      meta.className = "msg-meta";
      meta.textContent = formatTime(msg.ts) + (msg.sender === "user" ? " · Delivered" : "");
      row.appendChild(meta);
    }

    return row;
  }

  function renderMessages() {
    const chat = window.SwastikMemory.getActiveChat();
    const msgs = chat.messages || [];
    els.messageFeed.innerHTML = "";

    const startIdx = Math.max(0, msgs.length - renderLimit);
    if (startIdx > 0) {
      const loadBtn = document.createElement("button");
      loadBtn.className = "load-older-btn";
      loadBtn.type = "button";
      loadBtn.textContent = "Load earlier messages (" + startIdx + " hidden)";
      loadBtn.addEventListener("click", function () {
        renderLimit += 100;
        renderMessages();
      });
      els.messageFeed.appendChild(loadBtn);
    }

    const frag = document.createDocumentFragment();
    for (let i = startIdx; i < msgs.length; i++) {
      frag.appendChild(createMessageNode(msgs[i]));
    }
    els.messageFeed.appendChild(frag);
    scrollToBottom();
  }

  function appendAndRender(msg) {
    const saved = window.SwastikMemory.appendMessage(msg);
    els.messageFeed.appendChild(createMessageNode(saved));
    // Trim DOM if huge to stay fast on Android
    while (els.messageFeed.children.length > renderLimit + 5) {
      els.messageFeed.removeChild(els.messageFeed.firstChild);
    }
    renderChatHistory();
    scrollToBottom();
    return saved;
  }

  function scrollToBottom() {
    requestAnimationFrame(function () {
      els.messageFeed.scrollTop = els.messageFeed.scrollHeight;
    });
  }

  function addBotMessage(text, extra) {
    window.SwastikGifEngine.playSound("receive.wav");
    const saved = appendAndRender(Object.assign({ sender: "bot", text: text }, extra || {}));
    if (text && !(extra && extra.suppressChoices) && !window.SwastikFeatures.isModeActive()) renderDefaultChoices();
    return saved;
  }

  // Every Swastik text reply gets fresh tap-to-reply options.
  // The normal message box remains fully usable; options are an extra way to chat.
  function renderDefaultChoices() {
    const options = [
      {
        label: "😂 Keep the chaos going",
        reply: [
          "Obviously. I have several more terrible ideas and absolutely no supervision.",
          "Say less. My last brain cell just put on a tiny helmet.",
          "Excellent choice. The nonsense department is now fully operational."
        ]
      },
      {
        label: "🔥 Roast me. I can take it",
        roast: true
      },
      {
        label: "🎭 Hit me with a ridiculous joke",
        joke: true
      }
    ];

    renderChoices(options.map(function (option) {
      return {
        label: option.label,
        onSelect: function () {
          if (option.joke) {
            deliverInteractiveJoke();
            return;
          }
          if (option.roast) {
            addBotMessage(window.SwastikDialogue.generateRoast());
            return;
          }
          const replies = option.reply;
          addBotMessage(replies[Math.floor(Math.random() * replies.length)]);
        }
      };
    }));
  }

  function addGuestMessage(guest, text) {
    window.SwastikGifEngine.playSound("receive.wav");
    return appendAndRender({
      sender: "guest",
      senderName: guest.name + " (" + guest.role + ")",
      senderColor: guest.color,
      text: text
    });
  }

  function addSystemMessage(text) {
    return appendAndRender({ sender: "system", text: text });
  }

  function sendGifMessage(gifObj, customCaption) {
    if (!gifObj) return;
    const unlocked = window.SwastikGifEngine.recordGifDiscovery(gifObj);
    unlocked.forEach(notifyAchievement);
    const caption = customCaption !== undefined ? customCaption : window.SwastikGifEngine.randomCaption(gifObj);
    window.SwastikGifEngine.playSound(gifObj.category === "creepy_smile" || gifObj.category === "weird_eyes" || gifObj.rarity === "ultra_rare" ? "creepy_gif.wav" : "receive.wav");
    return appendAndRender({
      sender: "bot",
      gifFile: gifObj.file,
      gifTitle: gifObj.title,
      gifMeta: gifObj.category.replace(/_/g, " ") + " · " + gifObj.rarity,
      caption: caption
    });
  }

  function sendPhotoMessage(file, caption) {
    window.SwastikGifEngine.playSound("receive.wav");
    return appendAndRender({
      sender: "bot",
      photoFile: file,
      caption: caption
    });
  }

  function renderChoices(options) {
    els.choicesDock.innerHTML = "";
    if (!options || !options.length) {
      els.choicesDock.classList.add("hidden");
      return;
    }
    options.forEach(function (opt) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.textContent = opt.label;
      btn.addEventListener("click", function () {
        const st = window.SwastikMemory.getState();
        st.stats.choicesMade += 1;
        window.SwastikMemory.save();
        clearChoices();
        appendAndRender({ sender: "user", text: opt.label });
        window.SwastikGifEngine.playSound("send.wav");
        if (typeof opt.onSelect === "function") opt.onSelect();
      });
      els.choicesDock.appendChild(btn);
    });
    els.choicesDock.classList.remove("hidden");
    scrollToBottom();
  }

  function clearChoices() {
    els.choicesDock.innerHTML = "";
    els.choicesDock.classList.add("hidden");
  }

  function showTypingDrama(steps, totalMs, doneCb) {
    const token = ++typingToken;
    const phases = Array.isArray(steps) && steps.length ? steps : ["Swastik is typing..."];
    els.typingRow.classList.remove("hidden");
    const stepMs = Math.max(220, Math.floor(totalMs / phases.length));

    phases.forEach(function (txt, idx) {
      setTimeout(function () {
        if (token !== typingToken) return;
        els.typingText.textContent = txt;
        window.SwastikGifEngine.playSound("typing.wav");
      }, idx * stepMs);
    });

    setTimeout(function () {
      if (token !== typingToken) return;
      els.typingRow.classList.add("hidden");
      if (typeof doneCb === "function") doneCb();
    }, totalMs);
  }

  function deliverInteractiveJoke(categoryFilter) {
    const joke = window.SwastikDialogue.pickInteractiveJoke(categoryFilter);
    if (!joke) return;
    const st = window.SwastikMemory.getState();
    st.stats.jokesHeard += 1;
    if (joke.isSecret) {
      window.SwastikMemory.markDiscovered("discoveredSecretJokes", joke.id);
      notifyAchievement(window.SwastikMemory.unlockAchievement("secret_joke"));
    }
    window.SwastikMemory.save();

    if (st.stats.jokesHeard >= 10) notifyAchievement(window.SwastikMemory.unlockAchievement("joke_10"));
    if (st.stats.jokesHeard >= 50) notifyAchievement(window.SwastikMemory.unlockAchievement("joke_50"));

    addBotMessage(joke.setup);
    renderChoices(
      joke.options.map(function (opt) {
        return {
          label: opt.label,
          onSelect: function () {
            const prevAnger = window.SwastikMemory.getState().anger;
            window.SwastikMemory.adjustMeters(opt.anger, opt.friend);
            window.SwastikMemory.addMemoryTag(opt.tag, joke.id);
            const currSt = window.SwastikMemory.getState();
            addBotMessage(opt.reply);

            checkMeterMilestones(prevAnger, currSt);

            if (opt.followUp && Math.random() < 0.6) {
              setTimeout(function () {
                addBotMessage(opt.followUp);
              }, 450);
            }
            if (Math.random() < 0.35) {
              const g = window.SwastikGifEngine.pickGif({
                context: currSt.anger >= 100 ? "rage" : opt.tone === "negative" || opt.tone === "savage" ? "awkward_reaction" : "normal"
              });
              setTimeout(function () {
                sendGifMessage(g);
              }, 550);
            }
          }
        };
      })
    );
  }

  function checkMeterMilestones(prevAnger, st) {
    const tier = window.SwastikMemory.getFriendshipTier(st.friendshipScore);
    if (st.anger >= 100 && prevAnger < 100) {
      window.SwastikGifEngine.playSound("rage.wav");
      notifyAchievement(window.SwastikMemory.unlockAchievement("rage_mode"));
      window.SwastikMemory.addMemoryTag("rage_survived", "100%_anger");
      const rageGif = window.SwastikGifEngine.pickGif({ context: "rage" });
      if (rageGif) sendGifMessage(rageGif, "100% ANGER REACHED!! DRAMATIC RAGE MODE ACTIVATED!!");
    }
    if (tier === "Best Friends") {
      window.SwastikMemory.markDiscovered("discoveredEndings", "best_friend_end");
      notifyAchievement(window.SwastikMemory.unlockAchievement("best_friends"));
    }
    if (tier === "Blocked") {
      window.SwastikMemory.markDiscovered("discoveredEndings", "blocked_end");
      notifyAchievement(window.SwastikMemory.unlockAchievement("blocked_status"));
    }
    updateHeaderState();
  }

  function handleDramaticApology() {
    window.SwastikMemory.adjustMeters(-30, 32);
    notifyAchievement(window.SwastikMemory.unlockAchievement("apology_accepted"));
    addSystemMessage("You sent a 400-word dramatic apology and a virtual snack basket.");
    addBotMessage("Fine. Unblocked. Don't make me regret this.");
    const g = window.SwastikGifEngine.pickGif({ context: "friendship" });
    if (g) sendGifMessage(g, "Friendship restored (probation status).");
    updateHeaderState();
  }

  function handleDevCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    const st = window.SwastikMemory.getState();

    if (cmd === "/sudo swastik") {
      st.devMode = true;
      window.SwastikMemory.save();
      window.SwastikGifEngine.playSound("sudo.wav");
      notifyAchievement(window.SwastikMemory.unlockAchievement("sudo_unlock"));
      updateHeaderState();
      addBotMessage(
        "🛠️ DEVELOPER MODE UNLOCKED!\n" +
        "Available commands:\n" +
        "/help · Show command list\n" +
        "/roast · Instant personalized roast\n" +
        "/joke · Force interactive joke\n" +
        "/rage · Trigger 100% Dramatic Rage Mode\n" +
        "/reset · Reset all meters, history & progress\n" +
        "/status · Inspect internal character state\n" +
        "/secret · Unlock & deliver a Vault Secret Joke + Rare GIF"
      );
      return true;
    }

    if (!cmd.startsWith("/")) return false;

    const validCmds = ["/help", "/roast", "/joke", "/rage", "/reset", "/status", "/secret"];
    if (!validCmds.includes(cmd)) return false;

    if (!st.devMode) {
      addBotMessage("🔒 Access Denied. Type /sudo swastik first to unlock Developer Mode.");
      return true;
    }

    if (!st.devCommandsUsed.includes(cmd)) {
      st.devCommandsUsed.push(cmd);
      if (st.devCommandsUsed.length >= validCmds.length) {
        window.SwastikMemory.markDiscovered("discoveredEndings", "dev_ending");
      }
      window.SwastikMemory.save();
    }
    window.SwastikGifEngine.playSound("sudo.wav");

    if (cmd === "/help") {
      addBotMessage("🛠️ DEV COMMANDS:\n/help — List commands\n/roast — Run Insult Generator\n/joke — Interactive joke\n/rage — Max Anger (100%)\n/reset — Wipe & reset app state\n/status — Print internal meters\n/secret — Secret joke & ultra-rare GIF");
    } else if (cmd === "/roast") {
      notifyAchievement(window.SwastikMemory.unlockAchievement("roast_cmd"));
      addBotMessage("🔥 DEV ROAST: " + window.SwastikDialogue.generateRoast());
    } else if (cmd === "/joke") {
      deliverInteractiveJoke();
    } else if (cmd === "/rage") {
      const prev = st.anger;
      st.anger = 100;
      window.SwastikMemory.save();
      checkMeterMilestones(prev, st);
      addBotMessage("🔥 FORCED RAGE MODE ACTIVATED!! MY PIXELS ARE BOILING!!");
    } else if (cmd === "/reset") {
      window.SwastikFeatures.clearActiveMode();
      window.SwastikMemory.resetAll();
      clearChoices();
      applyTheme();
      renderMessages();
      renderChatHistory();
      updateHeaderState();
      addBotMessage("♻️ System reset complete. Fresh chaos initialized.");
    } else if (cmd === "/status") {
      const tier = window.SwastikMemory.getFriendshipTier(st.friendshipScore);
      addBotMessage(
        "📊 INTERNAL STATUS\n" +
        "User: " + st.userName + "\n" +
        "Anger: " + st.anger + "%\n" +
        "Friendship: " + tier + " (" + st.friendshipScore + "/100)\n" +
        "1% Brain: " + st.brain1Mode + "\n" +
        "Memories Logged: " + st.memoryTags.length + "\n" +
        "GIFs Found: " + st.discoveredGifs.length + "/" + window.SwastikGifEngine.getCatalog().length + "\n" +
        "Messages Sent: " + st.stats.messagesSent
      );
    } else if (cmd === "/secret") {
      deliverInteractiveJoke("secret");
      const secGif = window.SwastikGifEngine.pickGif({ forceCategory: "secret", allowSecret: true });
      if (secGif) {
        setTimeout(function () {
          sendGifMessage(secGif);
        }, 450);
      }
    }
    return true;
  }

  function handleUserSubmit(text) {
    const clean = (text || "").trim();
    if (!clean) return;

    const st = window.SwastikMemory.getState();
    st.stats.messagesSent += 1;
    window.SwastikMemory.save();
    notifyAchievement(window.SwastikMemory.unlockAchievement("first_chat"));

    appendAndRender({ sender: "user", text: clean });
    window.SwastikGifEngine.playSound("send.wav");
    clearChoices();

    if (handleDevCommand(clean)) return;

    const tier = window.SwastikMemory.getFriendshipTier(st.friendshipScore);
    const intent = window.SwastikDialogue.detectIntent(clean);

    // Blocked check
    if (tier === "Blocked") {
      if (intent === "apology") {
        handleDramaticApology();
      } else {
        addSystemMessage("Message not delivered. Swastik blocked you. Send an apology or click 'Send Dramatic Apology'.");
      }
      return;
    }

    // Disappeared return
    if (isDisappeared) {
      isDisappeared = false;
      updateHeaderState();
      const excuses = [
        "Sorry I vanished! A squirrel tried to audit my taxes.",
        "I'm back. Got trapped inside a philosophical revolving door.",
        "Returned! Had to argue with my toaster about gravity."
      ];
      addBotMessage(excuses[Math.floor(Math.random() * excuses.length)]);
      return;
    }

    // Active mode warning if user types instead of clicking choices
    if (window.SwastikFeatures.isModeActive()) {
      addBotMessage("Hey! Use the clickable defense/battle options below so we don't break the rules!");
      return;
    }

    // Creepy Surprise Behaviour (unpredictable on normal questions/chats!)
    if ((intent === "question" || intent === "random" || intent === "greeting") && Math.random() < 0.16) {
      const creepyGif = window.SwastikGifEngine.pickGif({ context: "creepy_surprise", allowSecret: true });
      if (creepyGif) {
        st.stats.creepySurprises += 1;
        window.SwastikMemory.save();
        notifyAchievement(window.SwastikMemory.unlockAchievement("creepy_surprise"));
        showTypingDrama(["Swastik is typing..."], 550, function () {
          sendGifMessage(creepyGif, "");
          setTimeout(function () {
            addBotMessage(window.SwastikGifEngine.randomCreepyFollowUp(creepyGif));
          }, 950);
        });
        return;
      }
    }

    // Random Disappearance (~7%)
    if (Math.random() < 0.07) {
      isDisappeared = true;
      window.SwastikGifEngine.playSound("disappear.wav");
      notifyAchievement(window.SwastikMemory.unlockAchievement("ghosted"));
      updateHeaderState();
      addSystemMessage("💨 Swastik suddenly disappeared. Send a message to summon him back.");
      return;
    }

    // Fake Typing Drama (~15%)
    const useDrama = Math.random() < 0.16;
    const dramaPhases = useDrama
      ? ["Swastik is typing...", "Swastik is deleting a 300-word essay...", "Swastik paused dramatically...", "Swastik is typing again..."]
      : ["Swastik is typing..."];
    const delayMs = useDrama ? 1450 : 480;

    if (useDrama) notifyAchievement(window.SwastikMemory.unlockAchievement("typing_drama"));

    showTypingDrama(dramaPhases, delayMs, function () {
      const curr = window.SwastikMemory.getState();
      const prevAnger = curr.anger;

      // Rival AI Jealousy!
      if (intent === "ai_mention") {
        curr.jealousCount += 1;
        window.SwastikMemory.adjustMeters(14, -6);
        window.SwastikMemory.addMemoryTag("jealous_bot", "other_chatbots");
        notifyAchievement(window.SwastikMemory.unlockAchievement("jealous_bot"));
        updateHeaderState();
        addBotMessage(window.SwastikDialogue.getContextualReply("ai_mention", curr));
        const jGif = window.SwastikGifEngine.pickGif({ context: "jealous" });
        if (jGif) sendGifMessage(jGif);
        checkMeterMilestones(prevAnger, curr);
        return;
      } else if (curr.jealousCount > 0 && Math.random() < 0.5) {
        curr.jealousCount = Math.max(0, curr.jealousCount - 1);
      }

      // Meter tweaks from normal conversation
      if (intent === "compliment" || intent === "laugh") {
        window.SwastikMemory.adjustMeters(-8, 6);
      } else if (intent === "insult") {
        window.SwastikMemory.adjustMeters(14, -7);
        window.SwastikMemory.addMemoryTag("insulted_chat", "chat_insult");
      } else if (intent === "apology") {
        window.SwastikMemory.adjustMeters(-15, 5);
      }

      // 1% Intelligence Toggle
      if (!curr.brain1Mode && Math.random() < 0.08) {
        curr.brain1Mode = true;
        notifyAchievement(window.SwastikMemory.unlockAchievement("brain_1"));
        window.SwastikMemory.save();
        updateHeaderState();
        addSystemMessage("🧠 Swastik's brain dropped to 1% Intelligence Mode!");
        addBotMessage(window.SwastikDialogue.generateBrain1Line());
        return;
      } else if (curr.brain1Mode) {
        addBotMessage(window.SwastikDialogue.generateBrain1Line());
        if (Math.random() < 0.35) {
          curr.brain1Mode = false;
          window.SwastikMemory.save();
          updateHeaderState();
        }
        return;
      }

      // Memory Revenge Callback
      const revenge = window.SwastikDialogue.maybeGetMemoryRevenge(curr);
      if (revenge) {
        notifyAchievement(window.SwastikMemory.unlockAchievement("memory_revenge"));
        addBotMessage(revenge);
        updateHeaderState();
        return;
      }

      // Joke Request
      if (intent === "joke_request") {
        deliverInteractiveJoke();
        return;
      }

      // Standard reply + occasional joke / multi-GIF / chaos event
      const reply = window.SwastikDialogue.getContextualReply(intent, curr);
      addBotMessage(reply);
      checkMeterMilestones(prevAnger, curr);

      const roll = Math.random();
      if (roll < 0.34) {
        setTimeout(function () {
          deliverInteractiveJoke();
        }, 450);
      } else if (roll < 0.48) {
        // GIF burst (1 or 2 consecutive GIFs!)
        const g1 = window.SwastikGifEngine.pickGif({ context: curr.anger >= 100 ? "rage" : "normal", allowSecret: true });
        if (g1) {
          setTimeout(function () {
            sendGifMessage(g1);
            if (Math.random() < 0.35) {
              const g2 = window.SwastikGifEngine.pickGif({ context: "cursed_reaction" });
              if (g2) setTimeout(function () { sendGifMessage(g2, "Wait, forgot to send this one too."); }, 450);
            }
          }, 420);
        }
      } else if (roll < 0.56) {
        setTimeout(function () {
          window.SwastikFeatures.triggerChaosEvent(api);
        }, 550);
      }
    });
  }

  function openLightbox(src, title, caption, meta) {
    els.lightboxImg.src = src;
    els.lightboxTitle.textContent = title || "Preview";
    els.lightboxCaption.textContent = caption || "";
    els.lightboxMeta.textContent = meta || "";
    els.lightboxModal.classList.remove("hidden");
  }

  function openSidebar() {
    els.sidebar.classList.add("open");
    els.sidebarBackdrop.classList.add("open");
  }

  function closeSidebar() {
    els.sidebar.classList.remove("open");
    els.sidebarBackdrop.classList.remove("open");
  }

  function openDashboard() {
    els.dashboardModal.classList.remove("hidden");
    window.SwastikFeatures.renderDashboard(els.dashboardBody, els.dashboardTabs, openLightbox);
  }

  const api = {
    addBotMessage: addBotMessage,
    addGuestMessage: addGuestMessage,
    addSystemMessage: addSystemMessage,
    sendGifMessage: sendGifMessage,
    sendPhotoMessage: sendPhotoMessage,
    renderChoices: renderChoices,
    clearChoices: clearChoices,
    showTypingDrama: showTypingDrama,
    deliverInteractiveJoke: deliverInteractiveJoke,
    updateHeaderState: updateHeaderState,
    notifyAchievement: notifyAchievement
  };

  function bindEvents() {
    els.openSidebarBtn.addEventListener("click", openSidebar);
    els.closeSidebarBtn.addEventListener("click", closeSidebar);
    els.sidebarBackdrop.addEventListener("click", closeSidebar);

    els.themeToggleBtn.addEventListener("click", function () {
      const st = window.SwastikMemory.getState();
      st.theme = st.theme === "dark" ? "light" : "dark";
      window.SwastikMemory.save();
      applyTheme();
      notifyAchievement(window.SwastikMemory.unlockAchievement("dark_mode"));
    });

    els.soundToggleBtn.addEventListener("click", function () {
      const st = window.SwastikMemory.getState();
      st.soundEnabled = !st.soundEnabled;
      window.SwastikMemory.save();
      applyTheme();
      showToast(st.soundEnabled ? "Sound enabled" : "Sound muted");
    });

    els.userNameInput.value = window.SwastikMemory.getState().userName || "Friend";
    els.userNameInput.addEventListener("input", function () {
      window.SwastikMemory.getState().userName = els.userNameInput.value.trim() || "Friend";
      window.SwastikMemory.save();
    });

    els.btnJoke.addEventListener("click", function () {
      closeSidebar();
      if (!window.SwastikFeatures.isModeActive()) deliverInteractiveJoke();
    });
    els.quickJokeBtn.addEventListener("click", function () {
      if (!window.SwastikFeatures.isModeActive()) deliverInteractiveJoke();
    });

    els.btnCourt.addEventListener("click", function () {
      closeSidebar();
      window.SwastikFeatures.clearActiveMode();
      window.SwastikFeatures.startCourtCase(api);
    });

    els.btnBoss.addEventListener("click", function () {
      closeSidebar();
      window.SwastikFeatures.clearActiveMode();
      window.SwastikFeatures.startBossFight(api);
    });

    els.btnWrongNum.addEventListener("click", function () {
      closeSidebar();
      window.SwastikFeatures.clearActiveMode();
      window.SwastikFeatures.startWrongNumber(api);
    });

    els.btnChaos.addEventListener("click", function () {
      closeSidebar();
      window.SwastikFeatures.clearActiveMode();
      clearChoices();
      window.SwastikFeatures.triggerChaosEvent(api);
    });

    els.btnBrain1.addEventListener("click", function () {
      const st = window.SwastikMemory.getState();
      st.brain1Mode = !st.brain1Mode;
      window.SwastikMemory.save();
      updateHeaderState();
      if (st.brain1Mode) {
        notifyAchievement(window.SwastikMemory.unlockAchievement("brain_1"));
        addBotMessage("🧠 1% INTELLIGENCE ACTIVATED: " + window.SwastikDialogue.generateBrain1Line());
      } else {
        addBotMessage("🧠 Brain restored to 100% overconfidence.");
      }
      closeSidebar();
    });

    els.btnDashboard.addEventListener("click", function () {
      closeSidebar();
      openDashboard();
    });
    els.quickVaultBtn.addEventListener("click", openDashboard);

    els.closeDashboardBtn.addEventListener("click", function () {
      els.dashboardModal.classList.add("hidden");
    });
    els.dashboardModal.addEventListener("click", function (ev) {
      if (ev.target === els.dashboardModal) els.dashboardModal.classList.add("hidden");
    });

    Array.from(els.dashboardTabs.querySelectorAll(".dash-tab")).forEach(function (tabBtn) {
      tabBtn.addEventListener("click", function () {
        window.SwastikFeatures.setDashTab(tabBtn.dataset.tab);
        window.SwastikFeatures.renderDashboard(els.dashboardBody, els.dashboardTabs, openLightbox);
      });
    });

    els.closeLightboxBtn.addEventListener("click", function () {
      els.lightboxModal.classList.add("hidden");
    });
    els.lightboxModal.addEventListener("click", function (ev) {
      if (ev.target === els.lightboxModal) els.lightboxModal.classList.add("hidden");
    });

    els.btnNewChat.addEventListener("click", function () {
      window.SwastikFeatures.clearActiveMode();
      clearChoices();
      window.SwastikMemory.createNewChat();
      notifyAchievement(window.SwastikMemory.unlockAchievement("multi_chat"));
      renderLimit = MAX_RENDER_MESSAGES;
      renderMessages();
      renderChatHistory();
      updateHeaderState();
      addBotMessage("New chat started! Ready to regret talking to me again?");
      deliverInteractiveJoke();
      closeSidebar();
    });

    els.btnClearChat.addEventListener("click", function () {
      window.SwastikFeatures.clearActiveMode();
      clearChoices();
      window.SwastikMemory.clearActiveChat();
      renderMessages();
      renderChatHistory();
      updateHeaderState();
      addSystemMessage("Conversation cleared. Swastik still remembers everything emotionally.");
    });

    els.searchInput.addEventListener("input", function () {
      const q = els.searchInput.value;
      els.clearSearchBtn.classList.toggle("hidden", !q);
      if (!q.trim()) {
        els.searchResults.classList.add("hidden");
        els.searchResults.innerHTML = "";
        return;
      }
      notifyAchievement(window.SwastikMemory.unlockAchievement("search_used"));
      const hits = window.SwastikMemory.searchMessages(q);
      els.searchResults.classList.remove("hidden");
      els.searchResults.innerHTML = "";
      if (!hits.length) {
        els.searchResults.innerHTML = '<div class="search-hit">No matching messages found.</div>';
        return;
      }
      hits.forEach(function (h) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "search-hit";
        b.textContent = "[" + h.chatTitle + "] " + h.snippet;
        b.addEventListener("click", function () {
          window.SwastikMemory.switchChat(h.chatId);
          renderMessages();
          renderChatHistory();
          closeSidebar();
          const target = els.messageFeed.querySelector('[data-msg-id="' + h.msgId + '"]');
          if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
        });
        els.searchResults.appendChild(b);
      });
    });

    els.clearSearchBtn.addEventListener("click", function () {
      els.searchInput.value = "";
      els.clearSearchBtn.classList.add("hidden");
      els.searchResults.classList.add("hidden");
      els.searchResults.innerHTML = "";
    });

    els.chatForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      const val = els.messageInput.value;
      els.messageInput.value = "";
      handleUserSubmit(val);
    });
  }

  function init() {
    cacheDom();
    els.brandIcon.src = window.SwastikGifEngine.getIconUrl("swastik-icon.png");
    applyTheme();
    bindEvents();
    updateHeaderState();
    renderChatHistory();
    renderMessages();

    const chat = window.SwastikMemory.getActiveChat();
    if (!chat.messages.length) {
      addBotMessage("Welcome to SWASTIK CHAT! I am Swastik — part comedic genius, part emotional hazard. Let's start with a certified masterpiece:");
      deliverInteractiveJoke();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
