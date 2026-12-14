(function () {
  const stateUI = {
    activeMode: null, // null | 'court' | 'boss' | 'wrong_number' | 'arc'
    court: null,
    boss: null,
    wrongNumber: null,
    arc: null,
    dashTab: "overview",
    gifFilter: "all",
    gifPage: 1
  };

  function isModeActive() {
    return stateUI.activeMode !== null;
  }

  function getActiveMode() {
    return stateUI.activeMode;
  }

  function clearActiveMode() {
    stateUI.activeMode = null;
    stateUI.court = null;
    stateUI.boss = null;
    stateUI.wrongNumber = null;
    stateUI.arc = null;
  }

  // ---------------- COURT CASE MODE ----------------
  function startCourtCase(engine) {
    const cases = (window.SWASTIK_DB && window.SWASTIK_DB.courtCases) || [];
    if (!cases.length) return;
    const picked = cases[Math.floor(Math.random() * cases.length)];
    stateUI.activeMode = "court";
    stateUI.court = {
      data: picked,
      phaseIdx: 0,
      score: 0
    };
    window.SwastikGifEngine.playSound("gavel.wav");
    engine.updateHeaderState();
    engine.addBotMessage("⚖️ COURT IN SESSION: " + picked.title + "\n\n" + picked.indictment);
    setTimeout(function () {
      if (stateUI.activeMode !== "court") return;
      presentCourtPhase(engine);
    }, 550);
  }

  function presentCourtPhase(engine) {
    const c = stateUI.court;
    if (!c) return;
    const phase = c.data.phases[c.phaseIdx];
    engine.addBotMessage(phase.prompt);
    engine.renderChoices(
      phase.options.map(function (opt) {
        return {
          label: opt.label,
          onSelect: function () {
            handleCourtChoice(engine, opt);
          }
        };
      })
    );
  }

  function handleCourtChoice(engine, opt) {
    const c = stateUI.court;
    if (!c) return;
    c.score += opt.score;
    engine.addBotMessage(opt.reply);
    if (opt.score < 0) {
      window.SwastikMemory.adjustMeters(10, -4);
      window.SwastikGifEngine.playSound("gavel.wav");
    } else {
      window.SwastikMemory.adjustMeters(-3, 4);
    }

    c.phaseIdx += 1;
    if (c.phaseIdx < c.data.phases.length) {
      setTimeout(function () {
        if (stateUI.activeMode === "court") presentCourtPhase(engine);
      }, 650);
    } else {
      setTimeout(function () {
        finishCourtCase(engine);
      }, 650);
    }
  }

  function finishCourtCase(engine) {
    const c = stateUI.court;
    if (!c) return;
    const verdicts = c.data.verdicts || [];
    let chosen = verdicts[verdicts.length - 1];
    for (let i = 0; i < verdicts.length; i++) {
      if (c.score >= verdicts[i].minScore) {
        chosen = verdicts[i];
        break;
      }
    }
    window.SwastikGifEngine.playSound("gavel.wav");
    const st = window.SwastikMemory.getState();
    st.stats.courtTrials += 1;
    const acquitted = c.score >= 3;
    if (acquitted) {
      st.stats.courtAcquittals += 1;
      window.SwastikMemory.adjustMeters(-10, 8);
      window.SwastikMemory.addMemoryTag("acquitted", "comedy_court");
      window.SwastikMemory.markDiscovered("discoveredEndings", "court_acquit");
      engine.notifyAchievement(window.SwastikMemory.unlockAchievement("court_acquit"));
    } else {
      window.SwastikMemory.adjustMeters(8, -5);
      window.SwastikMemory.addMemoryTag("guilty", "comedy_court");
      window.SwastikMemory.markDiscovered("discoveredEndings", "court_guilty");
    }
    engine.notifyAchievement(window.SwastikMemory.unlockAchievement("court_trial"));
    engine.addBotMessage("🔨 " + chosen.name.toUpperCase() + "\n\n" + chosen.text);
    clearActiveMode();
    engine.clearChoices();
    engine.updateHeaderState();
  }

  // ---------------- BOSS FIGHT (10 ROUNDS) ----------------
  function startBossFight(engine) {
    const bf = (window.SWASTIK_DB && window.SWASTIK_DB.bossFight) || null;
    if (!bf || !bf.rounds || !bf.rounds.length) return;
    stateUI.activeMode = "boss";
    stateUI.boss = {
      round: 1,
      playerHp: 100,
      bossHp: 180,
      maxBossHp: 180,
      score: 0,
      okCount: 0
    };
    window.SwastikGifEngine.playSound("boss_intro.wav");
    engine.notifyAchievement(window.SwastikMemory.unlockAchievement("boss_start"));
    engine.updateHeaderState();

    const bossGif = window.SwastikGifEngine.pickGif({ context: "boss", forceId: "boss_final_form" });
    if (bossGif) {
      engine.sendGifMessage(bossGif, "BOSS FIGHT INITIATED! 10 ROUNDS OF PURE COMEDY COMBAT!");
    } else {
      engine.addBotMessage("BOSS FIGHT INITIATED! 10 ROUNDS OF PURE COMEDY COMBAT!");
    }
    setTimeout(function () {
      if (stateUI.activeMode === "boss") presentBossRound(engine);
    }, 650);
  }

  function presentBossRound(engine) {
    const b = stateUI.boss;
    const bf = window.SWASTIK_DB.bossFight;
    if (!b || !bf) return;
    const roundData = bf.rounds[b.round - 1];
    const variant = roundData.variants[Math.floor(Math.random() * roundData.variants.length)];
    engine.updateHeaderState();
    engine.addBotMessage(variant.attack);
    engine.renderChoices(
      variant.options.map(function (opt) {
        return {
          label: opt.label,
          onSelect: function () {
            handleBossChoice(engine, opt);
          }
        };
      })
    );
  }

  function handleBossChoice(engine, opt) {
    const b = stateUI.boss;
    if (!b) return;
    if (opt.label.toLowerCase().includes("ok")) b.okCount += 1;

    b.bossHp = Math.max(0, b.bossHp - opt.dmg);
    b.playerHp = Math.max(0, b.playerHp - opt.selfDmg);
    b.score += opt.dmg * 12;

    engine.addBotMessage(opt.reply + "\n[You dealt " + opt.dmg + " DMG · You took " + opt.selfDmg + " Cringe DMG]");

    if (b.round === 5 || b.round === 8) {
      const g = window.SwastikGifEngine.pickGif({ context: "boss" });
      if (g) engine.sendGifMessage(g, "BOSS PHASE SURGE!");
    }

    if (b.okCount >= 3) {
      finishBossFight(engine, "rage_quit");
      return;
    }
    if (b.bossHp <= 0 && b.playerHp <= 0) {
      finishBossFight(engine, "mutual_brainrot");
      return;
    }
    if (b.bossHp <= 0) {
      finishBossFight(engine, b.playerHp <= 15 ? "barely_survived" : "comedy_legend");
      return;
    }
    if (b.playerHp <= 0) {
      finishBossFight(engine, "defeated_by_cringe");
      return;
    }

    b.round += 1;
    if (b.round > 10) {
      if (b.bossHp < b.playerHp * 1.4) {
        finishBossFight(engine, b.playerHp <= 20 ? "barely_survived" : "comedy_legend");
      } else {
        finishBossFight(engine, "defeated_by_cringe");
      }
      return;
    }

    setTimeout(function () {
      if (stateUI.activeMode === "boss") presentBossRound(engine);
    }, 650);
  }

  function finishBossFight(engine, endingId) {
    const b = stateUI.boss;
    const bf = window.SWASTIK_DB.bossFight;
    const endObj = (bf.endings || []).find((e) => e.id === endingId) || { id: endingId, title: endingId, desc: "Battle finished!" };
    const st = window.SwastikMemory.getState();
    st.bossRecords.played += 1;
    st.bossRecords.lastEnding = endObj.title;
    if (b && b.score > st.bossRecords.bestScore) st.bossRecords.bestScore = b.score;

    const won = endingId === "comedy_legend" || endingId === "barely_survived" || endingId === "rage_quit";
    if (won) {
      st.bossRecords.wins += 1;
      window.SwastikGifEngine.playSound("victory.wav");
      window.SwastikMemory.adjustMeters(-12, 10);
      window.SwastikMemory.addMemoryTag("boss_won", "boss_battle");
      engine.notifyAchievement(window.SwastikMemory.unlockAchievement("boss_win"));
      if (endingId === "comedy_legend") {
        engine.notifyAchievement(window.SwastikMemory.unlockAchievement("boss_legend"));
      }
    } else if (endingId === "mutual_brainrot") {
      st.bossRecords.draws += 1;
      window.SwastikGifEngine.playSound("glitch.wav");
    } else {
      st.bossRecords.losses += 1;
      window.SwastikGifEngine.playSound("defeat.wav");
      window.SwastikMemory.addMemoryTag("boss_lost", "boss_battle");
    }

    window.SwastikMemory.markDiscovered("discoveredEndings", endingId);
    window.SwastikMemory.save();
    engine.addBotMessage("🏆 BOSS FIGHT COMPLETE: " + endObj.title + "\n" + endObj.desc + "\nFinal Score: " + (b ? b.score : 0));
    clearActiveMode();
    engine.clearChoices();
    engine.updateHeaderState();
  }

  // ---------------- WRONG NUMBER EVENT ----------------
  function startWrongNumber(engine) {
    const chars = (window.SWASTIK_DB && window.SWASTIK_DB.wrongNumberChars) || [];
    if (!chars.length) return;
    const guest = chars[Math.floor(Math.random() * chars.length)];
    stateUI.activeMode = "wrong_number";
    stateUI.wrongNumber = { guest: guest };

    const st = window.SwastikMemory.getState();
    st.stats.wrongNumbers += 1;
    window.SwastikMemory.save();
    window.SwastikGifEngine.playSound("wrong_number.wav");
    engine.notifyAchievement(window.SwastikMemory.unlockAchievement("wrong_number"));
    engine.updateHeaderState();

    engine.addSystemMessage("📞 Unknown participant joined: " + guest.name + " (" + guest.role + ")");
    engine.addGuestMessage(guest, guest.intro);

    setTimeout(function () {
      if (stateUI.activeMode !== "wrong_number") return;
      engine.addBotMessage(guest.swastikReact);
      setTimeout(function () {
        if (stateUI.activeMode !== "wrong_number") return;
        const t0 = guest.turns[0];
        const t1 = guest.turns[1];
        const choiceTurn = guest.turns[2];
        engine.addGuestMessage(guest, t0.text);
        setTimeout(function () {
          if (stateUI.activeMode !== "wrong_number") return;
          engine.addBotMessage(t1.text);
          engine.renderChoices(
            choiceTurn.options.map(function (opt) {
              return {
                label: opt.label,
                onSelect: function () {
                  engine.addGuestMessage(guest, opt.charReply);
                  window.SwastikMemory.adjustMeters(opt.anger, opt.friend);
                  setTimeout(function () {
                    engine.addBotMessage(opt.swastikReply);
                    engine.addSystemMessage("📞 " + guest.name + " left the conversation.");
                    clearActiveMode();
                    engine.clearChoices();
                    engine.updateHeaderState();
                  }, 500);
                }
              };
            })
          );
        }, 550);
      }, 550);
    }, 550);
  }

  // ---------------- BRANCHING STORY ARC ----------------
  function startBranchingArc(engine) {
    const arcs = (window.SWASTIK_DB && window.SWASTIK_DB.branchingArcs) || [];
    if (!arcs.length) return;
    const arc = arcs[Math.floor(Math.random() * arcs.length)];
    stateUI.activeMode = "arc";
    stateUI.arc = { data: arc, stageIdx: 0 };
    engine.addSystemMessage("📖 Story Event: " + arc.title);
    presentArcStage(engine);
  }

  function presentArcStage(engine) {
    const a = stateUI.arc;
    if (!a) return;
    const stage = a.data.stages[a.stageIdx];
    engine.addBotMessage(stage.prompt);
    engine.renderChoices(
      stage.options.map(function (opt) {
        return {
          label: opt.label,
          onSelect: function () {
            window.SwastikMemory.adjustMeters(opt.anger, opt.friend);
            window.SwastikMemory.addMemoryTag(opt.tag, a.data.title);
            engine.addBotMessage(opt.reply);
            a.stageIdx += 1;
            if (a.stageIdx < a.data.stages.length) {
              setTimeout(function () {
                if (stateUI.activeMode === "arc") presentArcStage(engine);
              }, 550);
            } else {
              const endMsg = a.data.endings[Math.floor(Math.random() * a.data.endings.length)];
              engine.addSystemMessage(endMsg);
              engine.notifyAchievement(window.SwastikMemory.unlockAchievement("arc_complete"));
              clearActiveMode();
              engine.clearChoices();
              engine.updateHeaderState();
            }
          }
        };
      })
    );
  }

  // ---------------- IMPORTANT ANNOUNCEMENT EVENT ----------------
  function triggerAnnouncement(engine) {
    const list = (window.SWASTIK_DB && window.SWASTIK_DB.announcements) || [];
    if (!list.length) return;
    const item = list[Math.floor(Math.random() * list.length)];
    window.SwastikGifEngine.playSound("announcement.wav");
    engine.addBotMessage("📢 " + item.lead);
    engine.showTypingDrama(
      ["Swastik is typing an urgent speech...", "Swastik is deleting 3 paragraphs...", "Swastik is staring dramatically..."],
      1500,
      function () {
        const st = window.SwastikMemory.getState();
        const tier = window.SwastikMemory.getFriendshipTier(st.friendshipScore);
        let extra = "";
        if (tier === "Best Friends" || tier === "Good Friends") extra = "\n\n(" + item.friendBonusReply + ")";
        else if (tier === "Enemies" || tier === "Blocked") extra = "\n\n(" + item.enemyReply + ")";
        engine.addBotMessage(item.reveal + extra);
        window.SwastikMemory.markDiscovered("discoveredAnnouncements", item.id);
        engine.notifyAchievement(window.SwastikMemory.unlockAchievement("announcement_1"));
        if (st.discoveredAnnouncements.length >= 10) {
          engine.notifyAchievement(window.SwastikMemory.unlockAchievement("announcement_10"));
        }
      }
    );
  }

  // ---------------- RANDOM CHAOS EVENT ----------------
  function triggerChaosEvent(engine) {
    const list = (window.SWASTIK_DB && window.SWASTIK_DB.chaosEvents) || [];
    if (!list.length) return;
    // 22% chance to trigger Announcement or Branching Arc instead
    const roll = Math.random();
    if (roll < 0.14) {
      triggerAnnouncement(engine);
      return;
    }
    if (roll < 0.24) {
      startBranchingArc(engine);
      return;
    }

    const ev = list[Math.floor(Math.random() * list.length)];
    window.SwastikMemory.markDiscovered("discoveredChaosEvents", ev.id);

    if (ev.text.indexOf("PHOTO::") === 0) {
      const parts = ev.text.split("::");
      const pid = parts[1];
      const cap = parts[2] || "Look at this totally real evidence.";
      engine.sendPhotoMessage("photo_" + pid + ".png", cap);
      engine.notifyAchievement(window.SwastikMemory.unlockAchievement("fake_photo"));
    } else if (ev.category === "fake_error") {
      window.SwastikGifEngine.playSound("glitch.wav");
      engine.addBotMessage(ev.text, { isError: true });
    } else if (ev.category === "random_battle") {
      engine.addBotMessage(ev.text);
      engine.deliverInteractiveJoke();
    } else {
      engine.addBotMessage("[" + ev.label + "]\n" + ev.text);
    }
  }

  // ---------------- DASHBOARD & VAULT ----------------
  function renderSparkline(values, color, label) {
    const pts = values && values.length ? values : [0];
    const w = 300;
    const h = 64;
    const step = pts.length > 1 ? w / (pts.length - 1) : w;
    const poly = pts
      .map(function (v, idx) {
        const x = Math.round(idx * step);
        const y = Math.round(h - 6 - (Math.max(0, Math.min(100, v)) / 100) * (h - 12));
        return x + "," + y;
      })
      .join(" ");
    return (
      '<div class="sparkline-box">' +
      '<div class="meter-head"><span>' + label + '</span><span class="meter-num">' + pts[pts.length - 1] + "%</span></div>" +
      '<svg viewBox="0 0 300 64" width="100%" height="64" aria-label="' + label + '">' +
      '<polyline fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="' + poly + '" />' +
      "</svg></div>"
    );
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderDashboard(bodyEl, tabsEl, onOpenLightbox) {
    const st = window.SwastikMemory.getState();
    const db = window.SWASTIK_DB || {};
    const catalog = window.SwastikGifEngine.getCatalog();
    const extras = db.extras || {};
    const allAchievements = extras.achievements || [];
    const allAnnouncements = db.announcements || [];
    const allChaos = db.chaosEvents || [];
    const allSecretJokes = db.secretJokes || [];
    const allEndings = extras.endings || [];

    Array.from(tabsEl.querySelectorAll(".dash-tab")).forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.tab === stateUI.dashTab);
    });

    if (stateUI.dashTab === "overview") {
      const unlockedAchCount = Object.keys(st.achievements).length;
      const cards = [
        ["Messages Sent", st.stats.messagesSent],
        ["Jokes Survived", st.stats.jokesHeard],
        ["Choices Made", st.stats.choicesMade],
        ["GIFs Discovered", st.discoveredGifs.length + " / " + catalog.length],
        ["Creepy Surprises", st.stats.creepySurprises],
        ["Announcements", st.discoveredAnnouncements.length + " / " + allAnnouncements.length],
        ["Achievements", unlockedAchCount + " / " + allAchievements.length],
        ["Endings Found", st.discoveredEndings.length + " / " + allEndings.length]
      ];
      bodyEl.innerHTML =
        '<div class="stats-grid">' +
        cards
          .map(function (c) {
            return '<div class="stat-card"><div class="stat-label">' + c[0] + '</div><div class="stat-val">' + c[1] + "</div></div>";
          })
          .join("") +
        "</div>" +
        '<div class="item-card"><div class="item-card-title">Database Scale</div><div class="item-card-desc">Loaded offline: ' +
        window.SwastikDialogue.getAllJokes(true).length +
        " interactive jokes · " +
        (db.branchingArcs || []).length +
        " branching story arcs · " +
        catalog.length +
        " animated GIFs · " +
        (db.courtCases || []).length +
        " court cases · " +
        (db.wrongNumberChars || []).length +
        " wrong-number guests.</div></div>";
    } else if (stateUI.dashTab === "gifs") {
      const cats = [
        ["all", "All Categories"],
        ["creepy_smile", "Creepy Smiling Faces"],
        ["uncanny_cartoon", "Uncanny Cartoons"],
        ["glitch_face", "Glitching Faces"],
        ["strange_dance", "Strange Dancing"],
        ["weird_eyes", "Weird Animated Eyes"],
        ["cursed_reaction", "Cursed Reactions"],
        ["horror_comedy", "Horror-Comedy"],
        ["distorted_expression", "Distorted Expressions"],
        ["shadow_character", "Shadow Characters"],
        ["awkward_reaction", "Awkward Reactions"],
        ["rage", "Rage Mode"],
        ["jealous", "Jealousy"],
        ["friendship", "Friendship"],
        ["boss", "Boss Fight"],
        ["secret", "Ultra-Rare Secret"]
      ];
      const filtered = stateUI.gifFilter === "all" ? catalog : catalog.filter((g) => g.category === stateUI.gifFilter);
      const perPage = 12;
      const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
      if (stateUI.gifPage > totalPages) stateUI.gifPage = totalPages;
      const start = (stateUI.gifPage - 1) * perPage;
      const slice = filtered.slice(start, start + perPage);

      let html =
        '<div class="gallery-controls">' +
        '<div><strong>Discovered:</strong> <span class="meter-num">' + st.discoveredGifs.length + " / " + catalog.length + "</span></div>" +
        '<select id="gifCatSelect" class="select-input">' +
        cats
          .map(function (c) {
            return '<option value="' + c[0] + '"' + (stateUI.gifFilter === c[0] ? " selected" : "") + ">" + c[1] + "</option>";
          })
          .join("") +
        "</select></div>";

      html += '<div class="gif-grid">';
      slice.forEach(function (g) {
        const unlocked = st.discoveredGifs.includes(g.id);
        const url = unlocked ? window.SwastikGifEngine.getGifUrl(g.file) : "";
        html +=
          '<div class="gif-card ' + (unlocked ? "discovered" : "") + '" data-gif-id="' + g.id + '">' +
          '<div class="gif-thumb-wrap">' +
          (unlocked
            ? '<img src="' + url + '" alt="' + escapeHtml(g.title) + '" loading="lazy" />'
            : '<div class="gif-locked-box">Undiscovered<br/>(' + escapeHtml(g.rarity) + ")</div>") +
          "</div>" +
          '<div class="gif-card-info">' +
          '<div class="gif-card-title">' + (unlocked ? escapeHtml(g.title) : "???") + "</div>" +
          '<div class="gif-card-meta">' + escapeHtml(g.category.replace(/_/g, " ")) + "</div>" +
          "</div></div>";
      });
      html += "</div>";

      html +=
        '<div class="pagination-bar">' +
        '<button id="gifPrevBtn" class="ghost-small-btn" type="button"' + (stateUI.gifPage <= 1 ? " disabled" : "") + ">Prev</button>" +
        '<span class="meter-num">Page ' + stateUI.gifPage + " / " + totalPages + "</span>" +
        '<button id="gifNextBtn" class="ghost-small-btn" type="button"' + (stateUI.gifPage >= totalPages ? " disabled" : "") + ">Next</button>" +
        "</div>";

      bodyEl.innerHTML = html;

      const sel = document.getElementById("gifCatSelect");
      if (sel) {
        sel.addEventListener("change", function () {
          stateUI.gifFilter = sel.value;
          stateUI.gifPage = 1;
          renderDashboard(bodyEl, tabsEl, onOpenLightbox);
        });
      }
      const prevBtn = document.getElementById("gifPrevBtn");
      const nextBtn = document.getElementById("gifNextBtn");
      if (prevBtn) {
        prevBtn.addEventListener("click", function () {
          if (stateUI.gifPage > 1) {
            stateUI.gifPage -= 1;
            renderDashboard(bodyEl, tabsEl, onOpenLightbox);
          }
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          if (stateUI.gifPage < totalPages) {
            stateUI.gifPage += 1;
            renderDashboard(bodyEl, tabsEl, onOpenLightbox);
          }
        });
      }
      Array.from(bodyEl.querySelectorAll(".gif-card.discovered")).forEach(function (card) {
        card.addEventListener("click", function () {
          const g = catalog.find((x) => x.id === card.dataset.gifId);
          if (g && onOpenLightbox) {
            onOpenLightbox(window.SwastikGifEngine.getGifUrl(g.file), g.title, g.captions[0], g.category + " · " + g.rarity);
          }
        });
      });
    } else if (stateUI.dashTab === "achievements") {
      bodyEl.innerHTML =
        '<div class="list-cards">' +
        allAchievements
          .map(function (a) {
            const ts = st.achievements[a.id];
            return (
              '<div class="item-card ' + (ts ? "" : "locked") + '">' +
              '<div class="item-card-title">' + (ts ? "✅ " : "🔒 ") + escapeHtml(a.title) + "</div>" +
              '<div class="item-card-desc">' + escapeHtml(a.desc) + "</div>" +
              '<div class="item-card-meta">' + (ts ? "Unlocked " + new Date(ts).toLocaleDateString() : "Locked") + "</div>" +
              "</div>"
            );
          })
          .join("") +
        "</div>";
    } else if (stateUI.dashTab === "secrets") {
      const foundSecrets = allSecretJokes.filter((j) => st.discoveredSecretJokes.includes(j.id));
      const foundAnn = allAnnouncements.filter((a) => st.discoveredAnnouncements.includes(a.id));
      const foundChaos = allChaos.filter((c) => st.discoveredChaosEvents.includes(c.id));

      bodyEl.innerHTML =
        '<div><h3>Secret Jokes (' + foundSecrets.length + " / " + allSecretJokes.length + ')</h3><div class="list-cards">' +
        (foundSecrets.length
          ? foundSecrets.map((j) => '<div class="item-card"><div class="item-card-title">' + escapeHtml(j.title || j.id) + '</div><div class="item-card-desc">' + escapeHtml(j.setup) + "</div></div>").join("")
          : '<div class="item-card"><div class="item-card-desc">Unlock secret jokes via Developer Mode (/sudo swastik then /secret) or rare events!</div></div>') +
        "</div></div>" +
        '<div><h3>Discovered Announcements (' + foundAnn.length + " / " + allAnnouncements.length + ')</h3><div class="list-cards">' +
        (foundAnn.length
          ? foundAnn.slice(-18).map((a) => '<div class="item-card"><div class="item-card-title">' + escapeHtml(a.title) + '</div><div class="item-card-desc">' + escapeHtml(a.reveal) + '</div><div class="item-card-meta">' + escapeHtml(a.rarity) + "</div></div>").join("")
          : '<div class="item-card"><div class="item-card-desc">No Important Announcements witnessed yet. Trigger Chaos Events or keep chatting!</div></div>') +
        "</div></div>" +
        '<div><h3>Rare &amp; Chaos Events (' + foundChaos.length + " / " + allChaos.length + ')</h3><div class="list-cards">' +
        (foundChaos.length
          ? foundChaos.slice(-18).map((c) => '<div class="item-card"><div class="item-card-title">' + escapeHtml(c.label) + '</div><div class="item-card-desc">' + escapeHtml(c.text.replace(/^PHOTO::[^:]+::/, "Photo: ")) + "</div></div>").join("")
          : '<div class="item-card"><div class="item-card-desc">Click "Chaos Event" to discover fake errors, poetry, conspiracies, and fake photos.</div></div>') +
        "</div></div>";
    } else if (stateUI.dashTab === "records") {
      bodyEl.innerHTML =
        '<div class="stats-grid">' +
        '<div class="stat-card"><div class="stat-label">Boss Battles</div><div class="stat-val">' + st.bossRecords.played + "</div></div>" +
        '<div class="stat-card"><div class="stat-label">Boss Wins</div><div class="stat-val">' + st.bossRecords.wins + "</div></div>" +
        '<div class="stat-card"><div class="stat-label">Best Boss Score</div><div class="stat-val">' + st.bossRecords.bestScore + "</div></div>" +
        '<div class="stat-card"><div class="stat-label">Court Acquittals</div><div class="stat-val">' + st.stats.courtAcquittals + " / " + st.stats.courtTrials + "</div></div>" +
        "</div>" +
        renderSparkline(st.angerHistory, "#e84a27", "Anger History") +
        renderSparkline(st.friendshipHistory, "#2563eb", "Friendship History") +
        '<div><h3>Discovered Endings (' + st.discoveredEndings.length + " / " + allEndings.length + ')</h3><div class="list-cards">' +
        allEndings
          .map(function (e) {
            const got = st.discoveredEndings.includes(e.id);
            return (
              '<div class="item-card ' + (got ? "" : "locked") + '">' +
              '<div class="item-card-title">' + (got ? "🏁 " : "🔒 ") + escapeHtml(e.title) + "</div>" +
              '<div class="item-card-desc">' + escapeHtml(e.desc) + "</div></div>"
            );
          })
          .join("") +
        "</div></div>" +
        '<div><h3>Memory Revenge Archive (' + st.memoryTags.length + ' entries)</h3><div class="list-cards">' +
        (st.memoryTags.length
          ? st.memoryTags.slice(-12).reverse().map((m) => '<div class="item-card"><div class="item-card-title">' + escapeHtml(m.tag) + '</div><div class="item-card-meta">' + escapeHtml(m.label) + "</div></div>").join("")
          : '<div class="item-card"><div class="item-card-desc">Swastik has not logged any revenge memories yet.</div></div>') +
        "</div></div>";
    }
  }

  window.SwastikFeatures = {
    isModeActive: isModeActive,
    getActiveMode: getActiveMode,
    clearActiveMode: clearActiveMode,
    startCourtCase: startCourtCase,
    startBossFight: startBossFight,
    startWrongNumber: startWrongNumber,
    startBranchingArc: startBranchingArc,
    triggerAnnouncement: triggerAnnouncement,
    triggerChaosEvent: triggerChaosEvent,
    renderDashboard: renderDashboard,
    setDashTab: function (tab) {
      stateUI.dashTab = tab;
    },
    getBossState: function () {
      return stateUI.boss;
    },
    getCourtState: function () {
      return stateUI.court;
    }
  };
})();
