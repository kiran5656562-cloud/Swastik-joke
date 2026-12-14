(function () {
  const blobCache = {};
  const audioPool = {};

  function base64ToBlobUrl(dataUri, mime) {
    try {
      const idx = dataUri.indexOf(",");
      const b64 = idx >= 0 ? dataUri.slice(idx + 1) : dataUri;
      const bin = atob(b64);
      const len = bin.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: mime });
      return URL.createObjectURL(blob);
    } catch (e) {
      return dataUri;
    }
  }

  function resolveAsset(type, fileName, mime) {
    const key = type + ":" + fileName;
    if (blobCache[key]) return blobCache[key];

    const assets = window.SWASTIK_ASSETS || {};
    const map = assets[type];
    if (map && map[fileName]) {
      const url = base64ToBlobUrl(map[fileName], mime);
      blobCache[key] = url;
      return url;
    }
    return "assets/" + type + "/" + fileName;
  }

  function getGifUrl(fileName) {
    return resolveAsset("gifs", fileName, "image/gif");
  }

  function getImageUrl(fileName) {
    return resolveAsset("images", fileName, "image/png");
  }

  function getIconUrl(fileName) {
    return resolveAsset("icons", fileName, "image/png");
  }

  function playSound(fileName) {
    const st = window.SwastikMemory.getState();
    if (!st.soundEnabled) return;
    try {
      const url = resolveAsset("sounds", fileName, "audio/wav");
      if (!audioPool[fileName]) {
        audioPool[fileName] = new Audio(url);
      }
      const audio = audioPool[fileName];
      audio.currentTime = 0;
      const p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(function () {});
      }
    } catch (e) {
      // Ignore audio autoplay blocks cleanly
    }
  }

  function getCatalog() {
    return (window.SWASTIK_DB && window.SWASTIK_DB.gifCatalog) || [];
  }

  function pickGif(opts) {
    const options = opts || {};
    const catalog = getCatalog();
    if (!catalog.length) return null;

    let pool = [];
    if (options.forceId) {
      const exact = catalog.find((g) => g.id === options.forceId);
      if (exact) return exact;
    }

    if (options.forceCategory) {
      pool = catalog.filter((g) => g.category === options.forceCategory);
    } else if (options.context === "rage") {
      pool = catalog.filter((g) => g.category === "rage" || g.id === "distort_angry_vein" || g.id === "glitch_rgb_scream");
    } else if (options.context === "jealous") {
      pool = catalog.filter((g) => g.category === "jealous" || g.id === "uncanny_head_turn" || g.id === "eyes_laser_stare");
    } else if (options.context === "friendship") {
      pool = catalog.filter((g) => g.category === "friendship" || g.category === "strange_dance");
    } else if (options.context === "boss") {
      pool = catalog.filter((g) => g.category === "boss" || g.id === "dance_boss_victory" || g.category === "glitch_face");
    } else if (options.context === "creepy_surprise") {
      const creepyCats = ["creepy_smile", "weird_eyes", "shadow_character", "horror_comedy", "uncanny_cartoon"];
      pool = catalog.filter((g) => creepyCats.includes(g.category));
      if (Math.random() < 0.08) {
        const secrets = catalog.filter((g) => g.rarity === "ultra_rare");
        if (secrets.length) pool = secrets;
      }
    } else {
      pool = catalog.filter((g) => g.rarity !== "ultra_rare");
      if (options.allowSecret && Math.random() < 0.04) {
        pool = catalog.filter((g) => g.rarity === "ultra_rare");
      }
    }

    if (!pool.length) pool = catalog;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return picked;
  }

  function recordGifDiscovery(gifObj) {
    if (!gifObj) return [];
    const unlocked = [];
    window.SwastikMemory.markDiscovered("discoveredGifs", gifObj.id);
    const count = window.SwastikMemory.getState().discoveredGifs.length;
    const total = getCatalog().length;

    const a1 = window.SwastikMemory.unlockAchievement("gif_first");
    if (a1) unlocked.push(a1);
    if (count >= 15) {
      const a15 = window.SwastikMemory.unlockAchievement("gif_15");
      if (a15) unlocked.push(a15);
    }
    if (count >= 40) {
      const a40 = window.SwastikMemory.unlockAchievement("gif_40");
      if (a40) unlocked.push(a40);
    }
    if (total > 0 && count >= total) {
      const aAll = window.SwastikMemory.unlockAchievement("gif_all");
      if (aAll) unlocked.push(aAll);
    }
    if (gifObj.rarity === "ultra_rare") {
      const aSec = window.SwastikMemory.unlockAchievement("secret_gif");
      if (aSec) unlocked.push(aSec);
      if (gifObj.id === "secret_void_swastik") window.SwastikMemory.markDiscovered("discoveredEndings", "void_ending");
      if (gifObj.id === "secret_illuminati_banana") window.SwastikMemory.markDiscovered("discoveredEndings", "banana_ending");
    }
    return unlocked;
  }

  function randomCaption(gifObj) {
    if (!gifObj || !gifObj.captions || !gifObj.captions.length) return "Look at this.";
    return gifObj.captions[Math.floor(Math.random() * gifObj.captions.length)];
  }

  function randomCreepyFollowUp(gifObj) {
    if (!gifObj || !gifObj.creepyFollowUps || !gifObj.creepyFollowUps.length) return "Nothing. Why?";
    return gifObj.creepyFollowUps[Math.floor(Math.random() * gifObj.creepyFollowUps.length)];
  }

  window.SwastikGifEngine = {
    getGifUrl: getGifUrl,
    getImageUrl: getImageUrl,
    getIconUrl: getIconUrl,
    playSound: playSound,
    getCatalog: getCatalog,
    pickGif: pickGif,
    recordGifDiscovery: recordGifDiscovery,
    randomCaption: randomCaption,
    randomCreepyFollowUp: randomCreepyFollowUp
  };
})();
