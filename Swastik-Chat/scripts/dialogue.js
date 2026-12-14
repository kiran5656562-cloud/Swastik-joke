(function () {
  const recentJokeIds = [];

  function getAllJokes(includeSecret) {
    const db = window.SWASTIK_DB || {};
    const list = []
      .concat(db.dadJokes || [])
      .concat(db.sarcasticJokes || [])
      .concat(db.nonsenseJokes || [])
      .concat(db.savageJokes || [])
      .concat(db.philosophicalJokes || []);
    if (includeSecret) {
      return list.concat(db.secretJokes || []);
    }
    return list;
  }

  function pickInteractiveJoke(categoryFilter) {
    const db = window.SWASTIK_DB || {};
    let pool = [];
    if (categoryFilter === "secret") {
      pool = db.secretJokes || [];
    } else if (categoryFilter === "dad") {
      pool = db.dadJokes || [];
    } else if (categoryFilter === "sarcastic") {
      pool = db.sarcasticJokes || [];
    } else if (categoryFilter === "nonsense") {
      pool = db.nonsenseJokes || [];
    } else if (categoryFilter === "savage") {
      pool = db.savageJokes || [];
    } else if (categoryFilter === "philosophical") {
      pool = db.philosophicalJokes || [];
    } else {
      pool = getAllJokes(false);
    }

    if (!pool.length) return null;
    let picked = null;
    for (let attempt = 0; attempt < 15; attempt++) {
      const candidate = pool[Math.floor(Math.random() * pool.length)];
      if (!recentJokeIds.includes(candidate.id)) {
        picked = candidate;
        break;
      }
    }
    if (!picked) picked = pool[Math.floor(Math.random() * pool.length)];
    recentJokeIds.push(picked.id);
    if (recentJokeIds.length > 60) recentJokeIds.shift();
    return picked;
  }

  function detectIntent(text) {
    const t = (text || "").trim().toLowerCase();
    if (!t) return "random";
    if (/(chatgpt|gpt|gemini|claude|siri|alexa|copilot|bard|bing|other bot|other ai|better ai)/.test(t)) {
      return "ai_mention";
    }
    if (/(haha|lol|lmao|rofl|funny|hilarious|😂|🤣|hehe)/.test(t)) return "laugh";
    if (/^(hi|hello|hey|yo|sup|hiya|good morning|good evening|good night|hola)\b/.test(t)) return "greeting";
    if (/(joke|pun|laugh|roast|comedy|funny thing)/.test(t)) return "joke_request";
    if (/(sorry|apologize|forgive|my bad|apology|peace)/.test(t)) return "apology";
    if (/(love|marry|cute|handsome|crush|miss you|best friend)/.test(t)) return "love";
    if (/(genius|smart|awesome|best|legend|cool|great|nice)/.test(t)) return "compliment";
    if (/(stupid|dumb|idiot|trash|terrible|worst|cringe|shut up|boring|mid|annoying|hate)/.test(t)) return "insult";
    if (/(pizza|food|eat|hungry|banana|pickle|coffee|tea|snack|burger|toast)/.test(t)) return "food";
    if (/(sleep|tired|bed|nap|3am|night|insomnia)/.test(t)) return "sleep";
    if (/(money|rich|cash|dollar|crypto|bitcoin|poor|broke|billion)/.test(t)) return "money";
    if (/(bored|nothing to do|entertain)/.test(t)) return "bored";
    if (t.includes("?") || /^(what|why|how|who|when|where|are you|do you|can you)/.test(t)) return "question";
    return "random";
  }

  function getCurrentMood(state) {
    if (state.anger >= 100) return "rage";
    if (state.brain1Mode) return "brain1";
    if (state.jealousCount > 0) return "jealous";
    const tier = window.SwastikMemory.getFriendshipTier(state.friendshipScore);
    if (tier === "Best Friends") return "best_friend";
    if (tier === "Enemies" || tier === "Blocked") return "enemies";
    if (tier === "Suspicious") return "suspicious";
    return "normal";
  }

  function getContextualReply(intent, state) {
    const db = window.SWASTIK_DB || {};
    const replies = db.contextualReplies || {};
    const mood = getCurrentMood(state);
    const intentBucket = replies[intent] || replies.random || {};
    const pool = intentBucket[mood] || intentBucket.normal || ["Look, I heard you. Now brace yourself for a joke."];
    const reply = pool[Math.floor(Math.random() * pool.length)];
    const playfulTags = [
      " Anyway, I'm blaming you if this conversation gets weird. 😭",
      " Don't look at me like that. The chaos was already here.",
      " I had a normal reply ready, but I dropped it. 💀",
      " Your turn. Choose your next adventure wisely... or don't.",
      " I'm not saying that was iconic, but the imaginary audience is clapping.",
      " Hold on, I need to consult my highly unqualified committee of pigeons."
    ];
    return Math.random() < 0.7
      ? reply + playfulTags[Math.floor(Math.random() * playfulTags.length)]
      : reply;
  }

  function maybeGetMemoryRevenge(state) {
    if (!state.memoryTags || !state.memoryTags.length) return null;
    if (Math.random() > 0.24) return null;
    const db = window.SWASTIK_DB || {};
    const cbs = db.memoryCallbacks || [];
    if (!cbs.length) return null;

    const tagObj = state.memoryTags[Math.floor(Math.random() * state.memoryTags.length)];
    const tag = tagObj.tag || "";
    let cond = "general";
    if (tag.startsWith("hated_")) cond = "hated";
    else if (tag.startsWith("insulted_")) cond = "insulted";
    else if (tag.startsWith("praised_")) cond = "praised";
    else if (tag.startsWith("stole_")) cond = "stole";
    else if (tag.includes("jealous")) cond = "jealous";
    else if (tag.includes("guilty")) cond = "guilty";

    const matching = cbs.filter((c) => c.condition === cond);
    const chosen = (matching.length ? matching : cbs)[Math.floor(Math.random() * (matching.length ? matching.length : cbs.length))];
    const topicClean = (tagObj.label || "bananas").replace(/^(hated|liked|praised|insulted|stole|groaned|confused)_/, "").replace(/_/g, " ");
    return chosen.text.replace("{topic}", topicClean);
  }

  function generateRoast() {
    const db = window.SWASTIK_DB || {};
    const list = (db.extras && db.extras.insults) || ["Listen here, {USER}, you lukewarm potato."];
    const name = (window.SwastikMemory.getState().userName || "Friend").trim() || "Friend";
    const line = list[Math.floor(Math.random() * list.length)];
    return line.replace(/\{USER\}/g, name);
  }

  function generateBrain1Line() {
    const weird = [
      "Wait... if 2 + 2 = banana, then why are chairs wearing shoes in my brain?",
      "Brain battery at 1%. Currently forgetting how spoons work. Please hold.",
      "Did you know Tuesday was invented by a very tall pigeon? Probably.",
      "I just tried to blink with my ears. Send tech support.",
      "My IQ is currently a triangle. Sharp, confusing, and slightly yellow.",
      "Error: tried to think of a comeback and remembered a sandwich from 2018."
    ];
    return weird[Math.floor(Math.random() * weird.length)];
  }

  window.SwastikDialogue = {
    getAllJokes: getAllJokes,
    pickInteractiveJoke: pickInteractiveJoke,
    detectIntent: detectIntent,
    getCurrentMood: getCurrentMood,
    getContextualReply: getContextualReply,
    maybeGetMemoryRevenge: maybeGetMemoryRevenge,
    generateRoast: generateRoast,
    generateBrain1Line: generateBrain1Line
  };
})();
