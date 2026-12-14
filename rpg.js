(function () {
  'use strict';

  const currentUser = typeof getCurrent === 'function' ? getCurrent() : null;
  const userId = currentUser ? currentUser.id : 'guest';
  const playerName = currentUser ? currentUser.login : 'Гость';
  const IS_ADMIN = !!(currentUser && currentUser.role === 'admin');
  const SAVE_KEY = 'hing_rpg_save_v2_' + userId;

  const CLASS_ICONS = {
    warrior: { hero: '🛡️', weapon2: '⚔️' },
    assassin: { hero: '🥷', weapon2: '🗡️' },
    mage: { hero: '🧙‍♂️', weapon2: '🪄' },
    hunter: { hero: '🏹', weapon2: '🪓' },
    doctor: { hero: '👨‍⚕️', weapon2: '💉' },
    necromancer: { hero: '💀', weapon2: '📿' },
    default: { hero: '🛡️', weapon2: '🛡️' }
  };

  const LOCATIONS = {
    forest: { name: 'Лес', req: 1, accent: '#4ade80', monsters: ['Волк', 'Паук', 'Леший'] },
    cave: { name: 'Пещера', req: 5, accent: '#a78bfa', monsters: ['Летучая мышь', 'Скелет', 'Тролль'] },
    castle: { name: 'Замок', req: 10, accent: '#ff7a7a', monsters: ['Рыцарь', 'Орк', 'Дракон'] },
    abyss: { name: 'Руины Бездны', req: 20, accent: '#8b5cf6', monsters: ['Призрак', 'Мутант', 'Древний голем'] }
  };

  const LOC_BTN_LABELS = {
    forest: '🌲 В Лес',
    cave: '🦇 В Пещеру',
    castle: '🏰 В Замок',
    abyss: '🌀 Руины Бездны'
  };

  const MONSTER_STATS = {
    'Волк': { hp: 50, atk: 10, xp: 25, gold: 15, emoji: '🐺', loot: ['Клык', 'Шкура'] },
    'Паук': { hp: 40, atk: 12, xp: 20, gold: 18, emoji: '🕷️', loot: ['Паутина', 'Яд'] },
    'Леший': { hp: 80, atk: 15, xp: 40, gold: 30, emoji: '🌳', loot: ['Древесина', 'Лист'] },
    'Летучая мышь': { hp: 30, atk: 5, xp: 15, gold: 10, emoji: '🦇', loot: ['Крыло'] },
    'Скелет': { hp: 70, atk: 18, xp: 45, gold: 35, emoji: '💀', loot: ['Кость'] },
    'Тролль': { hp: 120, atk: 25, xp: 70, gold: 50, emoji: '👹', loot: ['Дубина'] },
    'Рыцарь': { hp: 100, atk: 25, xp: 60, gold: 60, emoji: '🛡️', loot: ['Сталь'] },
    'Орк': { hp: 150, atk: 30, xp: 100, gold: 80, emoji: '🪓', loot: ['Топор'] },
    'Дракон': { hp: 300, atk: 50, xp: 200, gold: 150, emoji: '🐉', loot: ['Чешуя', 'Коготь', 'Кусок Мифа'] },
    'Призрак': { hp: 200, atk: 40, xp: 150, gold: 120, emoji: '👻', loot: ['Обломок Бездны'] },
    'Мутант': { hp: 250, atk: 45, xp: 180, gold: 140, emoji: '👹', loot: ['Обломок Бездны'] },
    'Древний голем': { hp: 350, atk: 55, xp: 250, gold: 200, emoji: '🗿', loot: ['Обломок Бездны'] }
  };

  const BOSS_STATS = {
    forest: { name: 'Волк-Альфа', emoji: '🐺', hp: 500, atk: 30, xp: 300, gold: 200, loot: ['Пыль Древних', 'Шкура'] },
    cave: { name: 'Король Скелетов', emoji: '💀', hp: 800, atk: 50, xp: 500, gold: 350, loot: ['Пыль Древних', 'Кость'] },
    castle: { name: 'Древний Дракон', emoji: '🐉', hp: 1500, atk: 80, xp: 1000, gold: 600, loot: ['Пыль Древних', 'Чешуя'] },
    abyss: { name: 'Владыка Бездны', emoji: '👑', hp: 3000, atk: 120, xp: 2000, gold: 1200, loot: ['Пыль Древних', 'Обломок Бездны'] }
  };

  const LOOT_INFO = {
    'Клык': { price: 5, type: 'craft' },
    'Шкура': { price: 8, type: 'junk' },
    'Паутина': { price: 6, type: 'junk' },
    'Яд': { price: 10, type: 'junk' },
    'Древесина': { price: 4, type: 'junk' },
    'Лист': { price: 3, type: 'junk' },
    'Крыло': { price: 7, type: 'junk' },
    'Кость': { price: 12, type: 'junk' },
    'Дубина': { price: 15, type: 'junk' },
    'Сталь': { price: 20, type: 'craft' },
    'Топор': { price: 25, type: 'junk' },
    'Чешуя': { price: 40, type: 'craft' },
    'Коготь': { price: 35, type: 'craft' },
    'Пыль Древних': { price: 15, type: 'valuable' },
    'Обломок Бездны': { price: 100, type: 'craft' },
    'Руда Бездны': { price: 50, type: 'valuable' },
    'Кусок Мифа': { price: 200, type: 'craft' }
  };

  const POTIONS = [
    { id: 'p_50', name: 'Малое зелье', heal: 50, price: 20, req: 1 },
    { id: 'p_150', name: 'Среднее зелье', heal: 150, price: 60, req: 10 },
    { id: 'p_400', name: 'Большое зелье', heal: 400, price: 150, req: 20 },
    { id: 'p_1000', name: 'Эликсир', heal: 1000, price: 500, req: 30 },
    { id: 'p_full', name: 'Зелье Бездны', heal: 99999, price: 2000, req: 50 }
  ];

  const RARITIES = {
    green: { color: '#4ade80', name: 'Зелёный', req: 1 },
    blue: { color: '#6aa9ff', name: 'Синий', req: 10 },
    purple: { color: '#a78bfa', name: 'Фиолетовый', req: 20 },
    yellow: { color: '#fbbf24', name: 'Жёлтый', req: 30 },
    red: { color: '#ef4444', name: 'Красный', req: 50 }
  };

  const SETS = {
    wolf: { name: 'Волчья стая', class: 'assassin', 2: 'crit', 4: 'crit' },
    stone: { name: 'Каменный страж', class: 'warrior', 2: 'def', 4: 'def' },
    wind: { name: 'Ветряной', class: 'hunter', 2: 'dodge', 4: 'dodge' },
    flame: { name: 'Пламенный', class: 'mage', 2: 'atk', 4: 'atk' },
    life: { name: 'Жизни', class: 'doctor', 2: 'hp', 4: 'hp' },
    shadow: { name: 'Тени', class: 'necromancer', 2: 'crit', 4: 'atk' },
    abyss: { name: 'Бездна', class: 'all', 2: 'crit', 4: 'atk' }
  };

  const SET_BASE_NAMES = {
    wolf: { weapon1: 'Клык волка', weapon2: 'Коготь волка', helmet: 'Морда альфы', shoulders: 'Шкура на плечах', armor: 'Шкура вожака', bracers: 'Лапы волка', pants: 'Поножи стаи', amulet: 'Око стаи', ring1: 'Клык-кольцо' },
    stone: { weapon1: 'Каменный молот', weapon2: 'Каменный щит', helmet: 'Каменный шлем', shoulders: 'Каменные наплечники', armor: 'Каменная броня', bracers: 'Каменные наручи', pants: 'Каменные поножи', amulet: 'Каменный амулет', ring1: 'Каменное кольцо' },
    wind: { weapon1: 'Ветряной клинок', weapon2: 'Ветряной щит', helmet: 'Ветряной шлем', shoulders: 'Ветряные наплечники', armor: 'Ветряная броня', bracers: 'Ветряные наручи', pants: 'Ветряные поножи', amulet: 'Ветряной амулет', ring1: 'Ветряное кольцо' },
    flame: { weapon1: 'Пламенный меч', weapon2: 'Пламенный щит', helmet: 'Пламенный шлем', shoulders: 'Пламенные наплечники', armor: 'Пламенная броня', bracers: 'Пламенные наручи', pants: 'Пламенные поножи', amulet: 'Пламенный амулет', ring1: 'Пламенное кольцо' },
    life: { weapon1: 'Посох жизни', weapon2: 'Щит жизни', helmet: 'Шлем жизни', shoulders: 'Наплечники жизни', armor: 'Броня жизни', bracers: 'Наручи жизни', pants: 'Поножи жизни', amulet: 'Амулет жизни', ring1: 'Кольцо жизни' },
    shadow: { weapon1: 'Клинок тени', weapon2: 'Щит тени', helmet: 'Шлем тени', shoulders: 'Наплечники тени', armor: 'Броня тени', bracers: 'Наручи тени', pants: 'Поножи тени', amulet: 'Амулет тени', ring1: 'Кольцо тени' },
    abyss: { weapon1: 'Клинок Бездны', weapon2: 'Щит Бездны', helmet: 'Шлем Бездны', shoulders: 'Наплечники Бездны', armor: 'Броня Бездны', bracers: 'Наручи Бездны', pants: 'Поножи Бездны', amulet: 'Амулет Бездны', ring1: 'Кольцо Бездны' }
  };

  const RARITY_PREFIX = {
    green: 'Потрёпанный',
    blue: 'Крепкий',
    purple: 'Закалённый',
    yellow: 'Древний',
    red: 'Бездонный'
  };

  const SLOTS = ['weapon1', 'weapon2', 'helmet', 'shoulders', 'armor', 'bracers', 'pants', 'amulet', 'ring1'];
  const SLOT_NAMES = { weapon1: 'Оружие 1', weapon2: 'Оружие 2', helmet: 'Шлем', shoulders: 'Наплечники', armor: 'Броня', bracers: 'Наручи', pants: 'Поножи', amulet: 'Амулет', ring1: 'Кольцо' };
  const SLOT_ICONS = { weapon1: '⚔️', weapon2: '🛡️', helmet: '⛑️', shoulders: '🦺', armor: '🥋', bracers: '💪', pants: '🦵', amulet: '📿', ring1: '💍' };

  const SHOP_TYPES = {
    weapon: ['weapon1', 'weapon2'],
    armor: ['helmet', 'shoulders', 'armor', 'bracers', 'pants'],
    accessory: ['amulet', 'ring1']
  };

  function getCraftCost(rarId) {
    if (rarId === 'green') return { gold: 50, resources: [{ name: 'Клык', count: 3 }] };
    if (rarId === 'blue') return { gold: 200, resources: [{ name: 'Сталь', count: 3 }] };
    if (rarId === 'purple') return { gold: 600, resources: [{ name: 'Чешуя', count: 3 }] };
    if (rarId === 'yellow') return { gold: 1500, resources: [{ name: 'Коготь', count: 3 }] };
    if (rarId === 'red') return { gold: 5000, resources: [{ name: 'Кусок Мифа', count: 1 }, { name: 'Обломок Бездны', count: 3 }] };
    return { gold: 0, resources: [] };
  }

  const GENERATED_ITEMS = [];
  Object.keys(SETS).forEach(setId => {
    const set = SETS[setId];
    Object.keys(RARITIES).forEach(rarId => {
      const rar = RARITIES[rarId];
      SLOTS.forEach(slot => {
        const mult = rarId === 'red' ? 4 : rarId === 'yellow' ? 3 : rarId === 'purple' ? 2 : 1;
        let bonus = { atk: 0, hp: 0, def: 0, crit: 0, dodge: 0, critPower: 0 };
        if (slot === 'weapon1') bonus.atk = 10 * mult;
        if (slot === 'weapon2') { bonus.atk = 15 * mult; bonus.def = 5 * mult; }
        if (slot === 'helmet') { bonus.hp = 20 * mult; bonus.def = 5 * mult; }
        if (slot === 'shoulders') { bonus.hp = 30 * mult; bonus.def = 5 * mult; }
        if (slot === 'armor') { bonus.hp = 50 * mult; bonus.def = 10 * mult; }
        if (slot === 'bracers') { bonus.hp = 15 * mult; bonus.def = 3 * mult; }
        if (slot === 'pants') { bonus.hp = 30 * mult; bonus.def = 8 * mult; }
        if (slot === 'amulet') { bonus.hp = 10 * mult; }
        if (slot === 'ring1') { bonus.hp = 10 * mult; bonus.crit = 0.01 * mult; bonus.critPower = 0.005 * mult; }

        if (set[2] === 'crit') { bonus.crit += 0.02 * mult; bonus.critPower += 0.01 * mult; }
        if (set[2] === 'def') bonus.def += 5 * mult;
        if (set[2] === 'dodge') bonus.dodge += 0.02 * mult;
        if (set[2] === 'atk') bonus.atk += 5 * mult;
        if (set[2] === 'hp') bonus.hp += 30 * mult;

        GENERATED_ITEMS.push({
          id: `${setId}_${slot}_${rarId}`,
          name: `${RARITY_PREFIX[rarId]} ${SET_BASE_NAMES[setId][slot]}`,
          slot: slot,
          setId: setId,
          class: set.class,
          rarity: rarId,
          icon: SLOT_ICONS[slot],
          reqLvl: rar.req,
          price: rar.req * 50,
          bonus: bonus,
          craftCost: getCraftCost(rarId)
        });
      });
    });
  });

  const CLASSES = {
    warrior: { name: 'Воин', icon: '⚔️', desc: '+50% DEF, +20% HP', ability: 'block', cooldown: 3 },
    assassin: { name: 'Убийца', icon: '🗡️', desc: '+10% крит, x1.75 урон', ability: 'shadow', cooldown: 4 },
    mage: { name: 'Маг', icon: '🔮', desc: '+30% ATK, -20% HP', ability: 'ignore', cooldown: 3 },
    hunter: { name: 'Охотник', icon: '🏹', desc: '+15% уклон, +10% крит', ability: 'double', cooldown: 4 },
    doctor: { name: 'Врач', icon: '⛑️', desc: '+5% реген, хил от ATK', ability: 'heal', cooldown: 2 },
    necromancer: { name: 'Некромант', icon: '💀', desc: 'Мобы -10% ATK, крит', ability: 'curse', cooldown: 5 }
  };

  const SPIRITS = [
    { id: 'fire', name: 'Игнис', emoji: '🔥', desc: '+5 ATK, +2% крит', bonus: { atk: 5, hp: 0, def: 0, crit: 0.02, dodge: 0, critPower: 0.05 } },
    { id: 'water', name: 'Аква', emoji: '💧', desc: '+20 HP, +2 DEF', bonus: { atk: 0, hp: 20, def: 2, crit: 0, dodge: 0, critPower: 0 } },
    { id: 'earth', name: 'Терра', emoji: '🪨', desc: '+10 HP, +5 DEF', bonus: { atk: 0, hp: 10, def: 5, crit: 0, dodge: 0, critPower: 0 } },
    { id: 'air', name: 'Вентус', emoji: '🌪️', desc: '+5% крит, +5% уклон', bonus: { atk: 0, hp: 0, def: 0, crit: 0.05, dodge: 0.05, critPower: 0 } },
    { id: 'polechka_young', name: 'Полечка (Юная)', emoji: '🐈', desc: '+5 ATK, +2% Крит', bonus: { atk: 5, hp: 0, def: 0, crit: 0.02, dodge: 0, critPower: 0 } },
    { id: 'polechka_adult', name: 'Полечка (Хищница)', emoji: '🐈‍⬛', desc: '+15 ATK, +10% Крит', bonus: { atk: 15, hp: 0, def: 0, crit: 0.1, dodge: 0, critPower: 0 } },
    { id: 'polechka_legend', name: 'Полечка (Легенда)', emoji: '🐈‍⬛✨', desc: '+30 ATK, +15% Крит', bonus: { atk: 30, hp: 0, def: 0, crit: 0.15, dodge: 0, critPower: 0 } }
  ];

  const BADGES = [
    { id: 'b_fire', name: 'Огонь', icon: '🔥' }, { id: 'b_water', name: 'Вода', icon: '💧' },
    { id: 'b_earth', name: 'Земля', icon: '🪨' }, { id: 'b_air', name: 'Ветер', icon: '🌪️' }
  ];

  let player = {
    level: 1, hp: 100, maxHp: 100, atk: 10, xp: 0, nextXp: 50, gold: 0,
    location: 'village', class: null, classChangedAt: 0,
    inventory: [], spirits: [], activeSpirits: [], spiritCopies: {},
    equipped: { weapon1: null, weapon2: null, helmet: null, shoulders: null, armor: null, bracers: null, pants: null, amulet: null, ring1: null },
    lastDaily: 0, activeBadges: [], polechkaKills: 0, restTimer: 0, restEnd: 0,
    sharpened: {}, bossCooldowns: {},
    settings: { autoSell: false, autoLoot: true, compactLog: false, autoPotion: false, autoPotionThreshold: 30 }
  };

  let monster = null;
  let isFighting = false;
  let pendingLoot = null;
  let dirty = false;
  let autoBattleInterval = null;
  let restInterval = null;
  let currentToast = null;
  let sellItemName = null;
  let sellPrice = 0;
  let sellMax = 0;
  let bagSortMode = 'default';
  let forgeOnlyCraftable = false;
  let buyPotionId = null;
  let buyPotionPrice = 0;
  let buyMax = 0;

  let activeBuffs = { block: 0, shadow: false, ignore: false, double: false, curse: 0 };
  let cooldowns = { block: 0, shadow: 0, ignore: 0, double: 0, heal: 0, curse: 0 };

  let currentForgeClass = 'all';
  let currentForgeSlot = 'all';
  let currentShopClass = 'all';
  let currentShopType = 'weapon';
  let currentBagTab = 'gear';
  let sharpeningItemId = null;

  const els = {
    screenHub: document.getElementById('screen-hub'), screenFight: document.getElementById('screen-fight'),
    sbLevel: document.getElementById('sb-level'), sbHpBar: document.getElementById('sb-hp-bar'), sbHp: document.getElementById('sb-hp'), sbXpBar: document.getElementById('sb-xp-bar'), sbXp: document.getElementById('sb-xp'), sbGold: document.getElementById('sb-gold'),
    btnDaily: document.getElementById('btn-daily'), btnRest: document.getElementById('btn-rest'), btnSettings: document.getElementById('btn-settings'),
    pName: document.getElementById('p-name'), fightAvatar: document.getElementById('p-avatar'),
    pHpBar: document.getElementById('p-hp-bar'), pHp: document.getElementById('p-hp'), pMaxHp: document.getElementById('p-maxhp'), pAtk: document.getElementById('p-atk'), pDef: document.getElementById('p-def'), pCrit: document.getElementById('p-crit'), pDodge: document.getElementById('p-dodge'), pCritPower: document.getElementById('p-critpower'), pClassName: document.getElementById('p-class-mini'), activeSpiritsContainer: document.getElementById('active-spirits-container'),
    mCard: document.getElementById('monster-card'), mAvatar: document.getElementById('m-avatar'), mName: document.getElementById('m-name'), mHpBar: document.getElementById('m-hp-bar'), mHp: document.getElementById('m-hp'), mMaxHp: document.getElementById('m-maxhp'), mAtk: document.getElementById('m-atk'), mReward: document.getElementById('m-reward'),
    log: document.getElementById('rpg-log'), btnAttack: document.getElementById('btn-attack'), btnRun: document.getElementById('btn-run'), btnPotion: document.getElementById('btn-potion'), btnPotionCount: document.getElementById('btn-potion-count'), btnAuto: document.getElementById('btn-auto'),
    classAbilities: document.getElementById('class-abilities'), fightLocation: document.getElementById('fight-location'),
    tabBtns: document.querySelectorAll('.rpg-tab'), panels: document.querySelectorAll('.rpg-panel'),
    forgeList: document.getElementById('forge-list'), shopGearList: document.getElementById('shop-gear-list'), shopPotionsList: document.getElementById('shop-potions-list'), bagList: document.getElementById('bag-list'), spiritsList: document.getElementById('spirits-list'), spiritSlotsInfo: document.getElementById('spirit-slots-info'),
    equipSlots: document.getElementById('equip-slots'),
    lootModal: document.getElementById('loot-modal'), lootDisplay: document.getElementById('loot-item-display'), btnLootTake: document.getElementById('btn-loot-take'), btnLootSkip: document.getElementById('btn-loot-skip'),
    potionModal: document.getElementById('potion-modal'), potionList: document.getElementById('potion-list'), btnPotionCancel: document.getElementById('btn-potion-cancel'),
    gachaTicketsCount: document.getElementById('gacha-tickets-count'), btnGacha1: document.getElementById('btn-gacha-1'), btnGacha10: document.getElementById('btn-gacha-10'), gachaAnimArea: document.getElementById('gacha-anim-area'),
    classModal: document.getElementById('class-modal'), classListEl: document.getElementById('class-list'), btnClassCancel: document.getElementById('btn-class-cancel'),
    btnChooseClass: document.getElementById('btn-choose-class'), btnChangeClass: document.getElementById('btn-change-class'),
    classCurrentLabel: document.getElementById('class-current-label'),
    spiritModal: document.getElementById('spirit-modal'), spiritPickList: document.getElementById('spirit-pick-list'), btnSpiritCancel: document.getElementById('btn-spirit-cancel'),
    forgeClassFilters: document.querySelectorAll('#forge-class-filter .forge-filter-btn'),
    forgeSlotFilters: document.querySelectorAll('#forge-slot-filter .forge-filter-btn'),
    shopClassFilters: document.querySelectorAll('#shop-class-filter .shop-filter-btn'),
    shopTypeTabs: document.querySelectorAll('.shop-type-tab'),
    bagTabBtns: document.querySelectorAll('.bag-tab-btn'),
    sharpModal: document.getElementById('sharp-modal'), sharpItemName: document.getElementById('sharp-item-name'), sharpCurrent: document.getElementById('sharp-current'), sharpCost: document.getElementById('sharp-cost'), sharpDust: document.getElementById('sharp-dust'), btnSharpDo: document.getElementById('btn-sharp-do'), btnSharpCancel: document.getElementById('btn-sharp-cancel'),
    btnSummonBoss: document.getElementById('btn-summon-boss'), bossCooldownText: document.getElementById('boss-cooldown-text'),
    bossWinModal: document.getElementById('boss-win-modal'), bossWinName: document.getElementById('boss-win-name'), bossWinLoot: document.getElementById('boss-win-loot'), btnBossClose: document.getElementById('btn-boss-close'),
    btnSellAllResources: document.getElementById('btn-sell-all-resources'),
    bagSort: document.getElementById('bag-sort'),
    buffsContainer: document.getElementById('buffs-container'),
    settingsModal: document.getElementById('settings-modal'), btnSettingsClose: document.getElementById('btn-settings-close'),
    setAutosell: document.getElementById('set-autosell'), setAutoloot: document.getElementById('set-autoloot'), setCompactlog: document.getElementById('set-compactlog'),
    setAutopotion: document.getElementById('set-autopotion'), setAutopotionThreshold: document.getElementById('set-autopotion-threshold'),
    saveExport: document.getElementById('save-export'), btnCopySave: document.getElementById('btn-copy-save'),
    btnImportSaveOpen: document.getElementById('btn-import-save-open'), importSaveBlock: document.getElementById('import-save-block'),
    saveImport: document.getElementById('save-import'), btnImportSave: document.getElementById('btn-import-save'),
    btnResetSave: document.getElementById('btn-reset-save'),
    sellModal: document.getElementById('sell-modal'), sellItemName: document.getElementById('sell-item-name'), sellItemPrice: document.getElementById('sell-item-price'),
    sellQtyMinus: document.getElementById('sell-qty-minus'), sellQtyInput: document.getElementById('sell-qty-input'), sellQtyPlus: document.getElementById('sell-qty-plus'), sellQtyMax: document.getElementById('sell-qty-max'), sellTotal: document.getElementById('sell-total'), btnSellConfirm: document.getElementById('btn-sell-confirm'), btnSellCancel: document.getElementById('btn-sell-cancel'),
    buyPotionModal: document.getElementById('buy-potion-modal'), buyPotionName: document.getElementById('buy-potion-name'), buyPotionPrice: document.getElementById('buy-potion-price'),
    buyQtyMinus: document.getElementById('buy-qty-minus'), buyQtyInput: document.getElementById('buy-qty-input'), buyQtyPlus: document.getElementById('buy-qty-plus'), buyQtyMax: document.getElementById('buy-qty-max'), buyTotal: document.getElementById('buy-total'), btnBuyConfirm: document.getElementById('btn-buy-confirm'), btnBuyCancel: document.getElementById('btn-buy-cancel')
  };

  if (!els.btnAttack) return;

  function saveGame() { if (!dirty) return; localStorage.setItem(SAVE_KEY, JSON.stringify({ player })); dirty = false; }
  function markDirty() { dirty = true; }

  function formatHMS(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function loadGame() {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) { try { const data = JSON.parse(saved); if (data.player) player = { ...player, ...data.player }; } catch (e) {} }
    if (!player.activeSpirits) player.activeSpirits = [];
    if (!player.activeBadges) player.activeBadges = [];
    if (!player.spiritCopies) player.spiritCopies = {};
    if (!player.equipped) player.equipped = { weapon1: null, weapon2: null, helmet: null, shoulders: null, armor: null, bracers: null, pants: null, amulet: null, ring1: null };
    if (player.equipped.ring2 !== undefined) delete player.equipped.ring2;
    if (player.polechkaKills === undefined) player.polechkaKills = 0;
    if (player.restTimer === undefined) player.restTimer = 0;
    if (player.restEnd === undefined) player.restEnd = 0;
    if (!player.sharpened) player.sharpened = {};
    if (!player.bossCooldowns) player.bossCooldowns = {};
    if (!player.settings) player.settings = { autoSell: false, autoLoot: true, compactLog: false, autoPotion: false, autoPotionThreshold: 30 };
    if (player.settings.autoLoot === undefined) player.settings.autoLoot = true;
    if (player.settings.autoPotion === undefined) player.settings.autoPotion = false;
    if (player.settings.autoPotionThreshold === undefined) player.settings.autoPotionThreshold = 30;

    if (player.inventory) {
      player.inventory = player.inventory.filter(invItem => {
        if (POTIONS.find(p => p.name === invItem.name)) return true;
        if (LOOT_INFO[invItem.name] !== undefined) return true;
        if (invItem.name === 'Крутка Спирита') return true;
        return !!GENERATED_ITEMS.find(gen => gen.id === invItem.name);
      });
    }

    const now = Date.now();
    player.activeBadges = player.activeBadges.filter(b => b.expire > now);
    if (!LOCATIONS[player.location]) player.location = 'village';

    if (player.restEnd && player.restEnd > now) {
      player.restTimer = Math.ceil((player.restEnd - now) / 1000);
    } else {
      player.restTimer = 0;
      player.restEnd = 0;
    }

    isFighting = false; monster = null; pendingLoot = null; dirty = false;
    activeBuffs = { block: 0, shadow: false, ignore: false, double: false, curse: 0 };
    cooldowns = { block: 0, shadow: 0, ignore: 0, double: 0, heal: 0, curse: 0 };
    updateAllUI(); checkRestTimer();
  }

  function showToast(msg, type = '') {
    if (currentToast) { currentToast.remove(); currentToast = null; }
    const toast = document.createElement('div');
    toast.className = 'rpg-toast' + (type ? ' rpg-toast--' + type : '');
    toast.textContent = msg;
    document.body.appendChild(toast); void toast.offsetWidth;
    toast.classList.add('show');
    currentToast = toast;
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => { if (toast.parentNode) toast.remove(); if (currentToast === toast) currentToast = null; }, 300);
    }, 2500);
  }

  function addLog(msg, type = '') {
    const p = document.createElement('p'); p.innerHTML = msg;
    if (type === 'dmg') p.style.color = '#ff7a7a';
    if (type === 'heal') p.style.color = '#4ade80';
    if (type === 'lvl') p.style.color = '#fbbf24';
    if (type === 'crit') { p.style.color = '#ff7a7a'; p.style.fontWeight = 'bold'; }
    if (type === 'dodge') p.style.color = '#a5d8ff';
    if (els.log) {
      els.log.classList.toggle('rpg-log--compact', player.settings.compactLog);
      els.log.prepend(p);
      if (els.log.children.length > (player.settings.compactLog ? 4 : 6)) els.log.lastElementChild.remove();
    }
  }

  function getSpiritMultiplier(id) {
    const copies = player.spiritCopies[id] || 0;
    if (copies >= 8) return 2;
    if (copies >= 3) return 1.5;
    return 1;
  }

  function getSharpLevel(itemId) { return player.sharpened[itemId] || 0; }
  function getSharpMultiplier(itemId) { return 1 + (getSharpLevel(itemId) * 0.05); }
  function getSharpCost(currentLevel) { return 10 * (currentLevel + 1); }

  function getPlayerStats() {
    let atk = player.atk, maxHp = player.maxHp, defense = 0, crit = 0.05, dodge = 0.05, critPower = 0;
    let setCounts = {};

    if (player.activeSpirits) {
      player.activeSpirits.forEach(sId => {
        const s = SPIRITS.find(x => x.id === sId);
        if (s && s.bonus) {
          const m = getSpiritMultiplier(sId);
          atk += s.bonus.atk * m; maxHp += s.bonus.hp * m; defense += s.bonus.def * m;
          crit += s.bonus.crit * m; dodge += s.bonus.dodge * m; critPower += (s.bonus.critPower || 0) * m;
        }
      });
    }

    Object.values(player.equipped).forEach(itemId => {
      if (!itemId) return;
      const item = GENERATED_ITEMS.find(x => x.id === itemId);
      if (item) {
        const sharpMult = getSharpMultiplier(itemId);
        atk += Math.floor((item.bonus.atk || 0) * sharpMult);
        maxHp += Math.floor((item.bonus.hp || 0) * sharpMult);
        defense += Math.floor((item.bonus.def || 0) * sharpMult);
        crit += (item.bonus.crit || 0);
        dodge += (item.bonus.dodge || 0);
        critPower += (item.bonus.critPower || 0);
        if (item.setId) setCounts[item.setId] = (setCounts[item.setId] || 0) + 1;
      }
    });

    Object.keys(setCounts).forEach(setId => {
      if (setCounts[setId] >= 2) {
        const s = SETS[setId];
        if (s[2] === 'crit') crit += 0.05;
        if (s[2] === 'def') defense += 10;
        if (s[2] === 'dodge') dodge += 0.05;
        if (s[2] === 'atk') atk += 10;
        if (s[2] === 'hp') maxHp += 50;
      }
      if (setCounts[setId] >= 4) {
        const s = SETS[setId];
        if (s[4] === 'crit') crit += 0.15;
        if (s[4] === 'def') { defense += 30; maxHp += 100; }
        if (s[4] === 'dodge') dodge += 0.15;
        if (s[4] === 'atk') atk += 40;
        if (s[4] === 'hp') maxHp += 200;
      }
    });

    defense += player.level * 1;
    if (player.class === 'warrior') { defense = Math.floor(defense * 1.5); maxHp = Math.floor(maxHp * 1.2); }
    if (player.class === 'assassin') crit += 0.1;
    if (player.class === 'mage') { atk = Math.floor(atk * 1.3); maxHp = Math.floor(maxHp * 0.8); }
    if (player.class === 'hunter') { dodge += 0.15; crit += 0.1; }
    if (player.class === 'necromancer') crit += 0.1;

    let finalCrit = crit;
    let overflow = 0;
    if (finalCrit > 0.8) { overflow = finalCrit - 0.8; finalCrit = 0.8; }
    if (overflow > 0) {
      const conversion = Math.floor(overflow * 100 * 5);
      if (player.class === 'warrior') defense += conversion;
      else atk += conversion;
    }

    return { atk, maxHp, defense, crit: finalCrit, dodge: Math.min(1, dodge), critPower };
  }

  function getCritMultiplier(stats) { return 1.5 * (1 + (stats.critPower || 0)); }
  function getSpiritSlots() { return player.level >= 40 ? 4 : player.level >= 30 ? 3 : player.level >= 20 ? 2 : 1; }

  function checkLevelUp() {
    while (player.level < 80 && player.xp >= player.nextXp) {
      player.xp -= player.nextXp;
      player.level++;
      player.maxHp += 20;
      player.atk += 5;
      player.nextXp = Math.floor(50 * Math.pow(1.12, player.level - 1));
      addLog(`🎉 Уровень ${player.level}!`, 'lvl');
      showToast(`Уровень ${player.level}!`, 'success');
    }
    if (player.level >= 80) { player.xp = 0; player.nextXp = Infinity; }
    const stats = getPlayerStats();
    player.hp = stats.maxHp;
    markDirty();
  }

  function getPotionCount() {
    let count = 0;
    POTIONS.forEach(p => {
      const inv = player.inventory.find(i => i.name === p.name);
      if (inv) count += inv.count;
    });
    return count;
  }

  function updateDailyButton() {
    if (!els.btnDaily) return;
    const now = Date.now(); const cooldown = 24 * 60 * 60 * 1000;
    const left = cooldown - (now - player.lastDaily);
    if (left > 0) {
      els.btnDaily.disabled = true;
      els.btnDaily.style.opacity = '0.5';
      els.btnDaily.textContent = `🎁 Через ${formatHMS(left)}`;
    } else {
      els.btnDaily.disabled = false;
      els.btnDaily.style.opacity = '1';
      els.btnDaily.textContent = '🎁 Забрать ежедневку';
    }
  }

  function updateClassBlock() {
    if (els.classCurrentLabel) {
      if (player.class) {
        const c = CLASSES[player.class];
        els.classCurrentLabel.textContent = `${c.icon} ${c.name}`;
      } else {
        els.classCurrentLabel.textContent = 'Класс не выбран';
      }
    }
    if (els.btnChooseClass) els.btnChooseClass.style.display = (!player.class && player.level >= 10) ? 'inline-flex' : 'none';
    if (els.btnChangeClass) {
      if (player.class) {
        els.btnChangeClass.style.display = 'inline-flex';
        const now = Date.now();
        const day = 24 * 60 * 60 * 1000;
        const left = day - (now - player.classChangedAt);
        if (left > 0 && !IS_ADMIN) {
          els.btnChangeClass.disabled = true;
          els.btnChangeClass.textContent = `🔄 Через ${formatHMS(left)}`;
        } else {
          els.btnChangeClass.disabled = false;
          els.btnChangeClass.textContent = '🔄 Сменить класс (5000 💰)';
        }
      } else {
        els.btnChangeClass.style.display = 'none';
      }
    }
  }

  function updateLocationButtons() {
    document.querySelectorAll('.hub-loc-btn').forEach(btn => {
      const locId = btn.dataset.loc;
      const loc = LOCATIONS[locId];
      if (!loc) return;
      const locked = player.level < loc.req;
      btn.classList.toggle('locked', locked);
      btn.disabled = locked;
      const baseLabel = LOC_BTN_LABELS[locId] || loc.name;
      btn.innerHTML = locked ? `${baseLabel}<span class="loc-req">🔒 нужен ${loc.req} ур.</span>` : baseLabel;
    });
  }

  function renderBuffs() {
    if (!els.buffsContainer) return;
    const items = [];
    if (activeBuffs.block > 0) items.push('🛡️ Блок');
    if (activeBuffs.shadow) items.push('💨 Тень');
    if (activeBuffs.ignore) items.push('🔥 Игнор');
    if (activeBuffs.double) items.push('🎯 Двойной');
    if (activeBuffs.curse > 0) items.push(`☠️ Проклятие (${activeBuffs.curse})`);
    els.buffsContainer.innerHTML = items.map(t => `<span class="buff-icon">${t}</span>`).join('');
  }

  function updateAllUI() {
    const stats = getPlayerStats();
    if (player.hp > stats.maxHp) player.hp = stats.maxHp;

    els.sbLevel.textContent = player.level;
    els.sbHp.textContent = `${Math.max(0, player.hp)} / ${stats.maxHp}`;
    els.sbHpBar.style.width = Math.max(0, (player.hp / stats.maxHp) * 100) + '%';

    let xpPercent = Math.min(100, (player.xp / player.nextXp) * 100);
    if (player.level >= 80) {
      els.sbXp.textContent = 'MAX';
      els.sbXpBar.style.width = '100%';
    } else {
      els.sbXp.textContent = `${player.xp} / ${player.nextXp}`;
      els.sbXpBar.style.width = xpPercent + '%';
    }
    els.sbGold.textContent = player.gold;

    if (els.pHp) {
      els.pHp.textContent = Math.max(0, player.hp);
      els.pMaxHp.textContent = stats.maxHp;
      els.pHpBar.style.width = Math.max(0, (player.hp / stats.maxHp) * 100) + '%';
      els.pAtk.textContent = stats.atk;
      els.pDef.textContent = stats.defense;
      els.pCrit.textContent = Math.round(stats.crit * 100) + '%';
      if (els.pCritPower) els.pCritPower.textContent = Math.round((getCritMultiplier(stats) - 1.5) * 100) + '%';
      els.pDodge.textContent = Math.round(stats.dodge * 100) + '%';

      if (els.pName) {
        const className = player.class ? CLASSES[player.class].name : 'Без класса';
        els.pName.innerHTML = `${playerName} <small>(${className})</small>`;
      }
      if (els.fightAvatar) {
        const iconSet = player.class ? CLASS_ICONS[player.class] : CLASS_ICONS.default;
        els.fightAvatar.textContent = iconSet.hero;
      }
    }

    updateClassBlock();
    updateDailyButton();
    updateLocationButtons();

    const potions = getPotionCount();
    if (els.btnPotionCount) els.btnPotionCount.textContent = potions;
    if (els.btnPotion) els.btnPotion.disabled = potions <= 0 || player.hp <= 0;

    if (els.activeSpiritsContainer) {
      els.activeSpiritsContainer.innerHTML = '';
      if (player.activeSpirits) player.activeSpirits.forEach(sId => { const s = SPIRITS.find(x => x.id === sId); if (s) els.activeSpiritsContainer.innerHTML += `<span>${s.emoji}</span>`; });
    }

    if (monster && els.mCard) {
      els.mCard.style.display = 'flex'; els.mAvatar.textContent = monster.emoji; els.mName.textContent = monster.name;
      els.mHp.textContent = Math.max(0, monster.hp); els.mMaxHp.textContent = monster.maxHp;
      els.mHpBar.style.width = Math.max(0, (monster.hp / monster.maxHp) * 100) + '%';
      if (els.mAtk) els.mAtk.textContent = monster.atk;
      if (els.mReward) els.mReward.textContent = `${monster.gold}💰/${monster.xp}XP`;
      els.mCard.classList.toggle('is-boss', !!monster.isBoss);

      els.btnAttack.disabled = player.hp <= 0 || isFighting || monster.hp <= 0;
      if (activeBuffs.curse > 0) els.mCard.classList.add('curse-aura'); else els.mCard.classList.remove('curse-aura');
    } else if (els.mCard) {
      els.mCard.style.display = 'none'; if (els.btnAttack) els.btnAttack.disabled = true;
      els.mCard.classList.remove('is-boss');
    }

    if (player.hp <= 0) { els.btnRun.textContent = '✨ Воскреснуть'; els.btnRun.style.borderColor = '#4ade80'; els.btnRun.style.color = '#4ade80'; }
    else { els.btnRun.textContent = '🏠 В Деревню'; els.btnRun.style.borderColor = '#ff7a7a'; els.btnRun.style.color = '#ff7a7a'; }

    if (els.setAutosell) els.setAutosell.checked = player.settings.autoSell;
    if (els.setAutoloot) els.setAutoloot.checked = player.settings.autoLoot;
    if (els.setCompactlog) els.setCompactlog.checked = player.settings.compactLog;
    if (els.setAutopotion) els.setAutopotion.checked = player.settings.autoPotion;
    if (els.setAutopotionThreshold) els.setAutopotionThreshold.value = String(player.settings.autoPotionThreshold || 30);

    renderBuffs();
    renderAbilities(); renderForge(); renderShopGear(); renderShopPotions();
    renderEquipSlots(); renderBag(); renderSpirits(); renderGacha(); renderBossButton();
    saveGame();
  }

  function renderAbilities() {
    if (!els.classAbilities) return;
    if (!player.class) { els.classAbilities.style.display = 'none'; return; }
    els.classAbilities.style.display = 'flex'; els.classAbilities.innerHTML = '';
    const cls = CLASSES[player.class]; const cd = cooldowns[cls.ability] || 0;
    let abilityText = cls.ability === 'block' ? '🛡️ Блок' : cls.ability === 'shadow' ? '💨 Тень' : cls.ability === 'ignore' ? '🔥 Игнор' : cls.ability === 'double' ? '🎯 Двойной' : cls.ability === 'heal' ? '💚 Лечение' : '☠️ Проклятие';
    const btn = document.createElement('button');
    btn.className = 'btn'; btn.textContent = `${abilityText} (${cd > 0 ? cd + ' ход' : 'Готово'})`;
    btn.disabled = cd > 0 || player.hp <= 0 || isFighting; btn.style.borderColor = '#a78bfa'; btn.style.color = '#a78bfa';
    btn.onclick = () => useAbility(cls.ability); els.classAbilities.appendChild(btn);
  }

  function useAbility(ability) {
    if (cooldowns[ability] > 0 || isFighting) return;
    const stats = getPlayerStats();
    if (ability === 'block') { activeBuffs.block = 1; cooldowns.block = CLASSES.warrior.cooldown; addLog('🛡️ Ты встал в блок!', 'heal'); }
    if (ability === 'shadow') { activeBuffs.shadow = true; cooldowns.shadow = CLASSES.assassin.cooldown; addLog('💨 Следующий удар — гарант-крит!', 'crit'); }
    if (ability === 'ignore') { activeBuffs.ignore = true; cooldowns.ignore = CLASSES.mage.cooldown; addLog('🔥 Следующий удар игнорирует защиту!', 'crit'); }
    if (ability === 'double') { activeBuffs.double = true; cooldowns.double = CLASSES.hunter.cooldown; addLog('🎯 Следующая атака — двойная!', 'crit'); }
    if (ability === 'heal') { const heal = Math.floor(stats.atk * 1.5); player.hp = Math.min(stats.maxHp, player.hp + heal); cooldowns.heal = CLASSES.doctor.cooldown; addLog(`💚 Исцеление на ${heal} HP!`, 'heal'); showToast(`+${heal} HP`, 'success'); markDirty(); }
    if (ability === 'curse') { activeBuffs.curse = 2; cooldowns.curse = CLASSES.necromancer.cooldown; addLog('☠️ Моб проклят!', 'crit'); }
    updateAllUI();
  }

  function renderEquipSlots() {
    if (!els.equipSlots) return;
    els.equipSlots.innerHTML = '';
    SLOTS.forEach(slotId => {
      const equippedId = player.equipped[slotId];
      const item = equippedId ? GENERATED_ITEMS.find(r => r.id === equippedId) : null;
      const rarity = item ? RARITIES[item.rarity] : null;
      const sharpLvl = item ? getSharpLevel(item.id) : 0;
      const div = document.createElement('div');
      div.className = 'equip-slot';
      div.style.cssText = `border: 2px solid ${rarity ? rarity.color : 'var(--glass-border)'}; border-radius: 12px; padding: 10px; text-align: center; background: var(--glass);`;

      if (item) {
        let icon = item.icon;
        if (item.slot === 'weapon2') icon = player.class ? CLASS_ICONS[player.class].weapon2 : CLASS_ICONS.default.weapon2;
        const nameWithSharp = sharpLvl > 0 ? `${item.name} <span style="color: #a855f7;">+${sharpLvl}</span>` : item.name;

        let bonusText = [];
        const sMult = getSharpMultiplier(item.id);
        const a = Math.floor((item.bonus.atk || 0) * sMult);
        const h = Math.floor((item.bonus.hp || 0) * sMult);
        const d = Math.floor((item.bonus.def || 0) * sMult);
        if (a) bonusText.push(`+${a} ATK`);
        if (h) bonusText.push(`+${h} HP`);
        if (d) bonusText.push(`+${d} DEF`);
        if (item.bonus.crit) bonusText.push(`+${Math.round(item.bonus.crit * 100)}% Крит`);
        if (item.bonus.critPower) bonusText.push(`+${Math.round(item.bonus.critPower * 100)}% Сила крита`);

        div.innerHTML = `
          <div style="font-size: 1.5rem;">${icon}</div>
          <h4 style="color: ${rarity.color}; font-size: 0.8rem; margin: 5px 0; ${sharpLvl > 0 ? 'background: linear-gradient(90deg, #a855f7, #ec4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent;' : ''}">${nameWithSharp}</h4>
          <p style="font-size: 0.65rem; color: var(--text-dim); margin-bottom: 8px; line-height: 1.2;">${bonusText.join(', ')}</p>
          <div style="display: flex; gap: 4px; justify-content: center;">
            <button class="btn" onclick="unequipSlot('${slotId}')" style="padding: 2px 6px; font-size: 0.7rem; border-color: #ff7a7a; color: #ff7a7a;">Снять</button>
          </div>`;
      } else {
        let icon = SLOT_ICONS[slotId];
        if (slotId === 'weapon2') icon = player.class ? CLASS_ICONS[player.class].weapon2 : CLASS_ICONS.default.weapon2;
        div.innerHTML = `<div style="font-size: 1.5rem; opacity: 0.3;">${icon}</div><h4 style="font-size: 0.8rem; margin: 5px 0; color: var(--text-dim);">${SLOT_NAMES[slotId]}</h4>`;
      }
      els.equipSlots.appendChild(div);
    });
  }

  function renderBag() {
    if (!els.bagList) return;
    els.bagList.innerHTML = '';

    const gearItems = player.inventory.filter(item => {
      if (POTIONS.find(p => p.name === item.name)) return false;
      if (LOOT_INFO[item.name] !== undefined) return false;
      if (item.name === 'Крутка Спирита') return false;
      return !!GENERATED_ITEMS.find(gen => gen.id === item.name);
    });

    const resourceItems = player.inventory.filter(item => {
      if (POTIONS.find(p => p.name === item.name)) return false;
      if (GENERATED_ITEMS.find(gen => gen.id === item.name)) return false;
      return true;
    });

    if (bagSortMode === 'rarity') {
      gearItems.sort((a, b) => {
        const ra = RARITIES[GENERATED_ITEMS.find(g => g.id === a.name)?.rarity]?.req || 0;
        const rb = RARITIES[GENERATED_ITEMS.find(g => g.id === b.name)?.rarity]?.req || 0;
        return rb - ra;
      });
      resourceItems.sort((a, b) => (LOOT_INFO[b.name]?.price || 0) - (LOOT_INFO[a.name]?.price || 0));
    } else if (bagSortMode === 'price') {
      gearItems.sort((a, b) => {
        const pa = GENERATED_ITEMS.find(g => g.id === a.name)?.price || 0;
        const pb = GENERATED_ITEMS.find(g => g.id === b.name)?.price || 0;
        return pb - pa;
      });
      resourceItems.sort((a, b) => (LOOT_INFO[b.name]?.price || 0) - (LOOT_INFO[a.name]?.price || 0));
    }

    const listToRender = currentBagTab === 'gear' ? gearItems : resourceItems;

    if (listToRender.length === 0) {
      els.bagList.innerHTML = `<p style="text-align: center; color: var(--text-dim);">${currentBagTab === 'gear' ? 'Нет снаряжения' : 'Нет ресурсов'}</p>`;
      return;
    }

    listToRender.forEach(item => {
      const originalIndex = player.inventory.indexOf(item);
      const div = document.createElement('div'); div.className = 'bag-item';

      if (currentBagTab === 'gear') {
        const genItem = GENERATED_ITEMS.find(r => r.id === item.name);
        if (genItem) {
          const rarity = RARITIES[genItem.rarity];
          const sharpLvl = getSharpLevel(genItem.id);
          div.style.borderColor = rarity.color;
          let icon = genItem.icon;
          if (genItem.slot === 'weapon2') icon = player.class ? CLASS_ICONS[player.class].weapon2 : CLASS_ICONS.default.weapon2;
          const nameWithSharp = sharpLvl > 0 ? `${genItem.name} <span style="color: #a855f7;">+${sharpLvl}</span>` : genItem.name;

          let bonusText = [];
          const sMult = getSharpMultiplier(genItem.id);
          const a = Math.floor((genItem.bonus.atk || 0) * sMult);
          const h = Math.floor((genItem.bonus.hp || 0) * sMult);
          const d = Math.floor((genItem.bonus.def || 0) * sMult);
          if (a) bonusText.push(`+${a} ATK`);
          if (h) bonusText.push(`+${h} HP`);
          if (d) bonusText.push(`+${d} DEF`);
          if (genItem.bonus.crit) bonusText.push(`+${Math.round(genItem.bonus.crit * 100)}% Крит`);
          if (genItem.bonus.critPower) bonusText.push(`+${Math.round(genItem.bonus.critPower * 100)}% Сила крита`);
          const countTag = item.count > 1 ? ` <span style="color: var(--accent); font-weight: 700;">x${item.count}</span>` : '';

          div.innerHTML = `
            <div style="display: flex; flex-direction: column; text-align: left;">
              <span style="color: ${rarity.color}; font-weight: bold; ${sharpLvl > 0 ? 'background: linear-gradient(90deg, #a855f7, #ec4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent;' : ''}">${icon} ${nameWithSharp}${countTag}</span>
              <span style="font-size: 0.75rem; color: var(--text-dim);">${SLOT_NAMES[genItem.slot]}</span>
              <span style="font-size: 0.75rem; color: var(--accent); margin-top: 2px;">${bonusText.join(', ')}</span>
            </div>
            <div style="display: flex; gap: 4px; flex-shrink: 0;">
              <button class="btn" onclick="openSharpModal('${genItem.id}')" style="padding: 4px 8px; font-size: 0.8rem; border-color: #a855f7; color: #a855f7;">Точить</button>
              <button class="btn" onclick="equipItem('${genItem.id}', ${originalIndex})" style="padding: 4px 8px; font-size: 0.8rem; border-color: ${rarity.color}; color: ${rarity.color};">Надеть</button>
              <button class="btn" onclick="openSellModal('${genItem.id}')" style="padding: 4px 8px; font-size: 0.8rem; border-color: #fbbf24; color: #fbbf24;">💰</button>
              <button class="btn" onclick="discardItem(${originalIndex})" style="padding: 4px 8px; font-size: 0.8rem; border-color: #ff7a7a; color: #ff7a7a;">✕</button>
            </div>`;
        }
      } else {
        const info = LOOT_INFO[item.name];
        const typeLabel = info ? (info.type === 'junk' ? 'мусор' : info.type === 'craft' ? 'крафт' : 'ценное') : '';
        const typeColor = info ? (info.type === 'junk' ? 'var(--text-dim)' : info.type === 'craft' ? '#4ade80' : '#fbbf24') : '';
        let actions = '';
        if (item.name === 'Крутка Спирита') actions = `<button class="btn" onclick="useGachaFromBag()" style="padding: 4px 8px; font-size: 0.8rem;">Крутить</button>`;
        else if (info) actions = `<button class="btn" onclick="openSellModal('${item.name}')" style="padding: 4px 8px; font-size: 0.8rem; color: #fbbf24; border-color: #fbbf24;">Продать</button>`;

        div.innerHTML = `
          <div style="display: flex; flex-direction: column;">
            <span>${item.name} <b style="color: var(--accent);">x${item.count}</b></span>
            <span style="font-size: 0.7rem; color: ${typeColor};">${typeLabel}</span>
          </div>
          <div style="display: flex; gap: 4px; align-items: center;">
            ${actions}
            <button class="btn" onclick="discardItem(${originalIndex})" style="padding: 4px 8px; font-size: 0.8rem; border-color: #ff7a7a; color: #ff7a7a;">✕</button>
          </div>`;
      }
      els.bagList.appendChild(div);
    });
  }

  function polechkaBarHTML(sId) {
    if (sId === 'polechka_young') {
      const pct = Math.min(100, Math.round(player.polechkaKills / 100 * 100));
      return `<div class="polechka-progress"><div class="polechka-progress-fill" style="width:${pct}%"></div></div><div style="font-size:0.7rem;color:var(--text-dim);">${Math.min(player.polechkaKills, 100)}/100</div>`;
    }
    if (sId === 'polechka_adult') {
      const pct = Math.min(100, Math.round(player.polechkaKills / 300 * 100));
      return `<div class="polechka-progress"><div class="polechka-progress-fill" style="width:${pct}%"></div></div><div style="font-size:0.7rem;color:var(--text-dim);">${Math.min(player.polechkaKills, 300)}/300</div>`;
    }
    return '';
  }

  function renderSpirits() {
    if (!els.spiritsList) return;
    const maxSlots = getSpiritSlots();
    els.spiritSlotsInfo.textContent = `${player.activeSpirits.length}/${maxSlots}`;
    els.spiritsList.innerHTML = '';

    for (let i = 0; i < maxSlots; i++) {
      const activeId = player.activeSpirits[i];
      const s = SPIRITS.find(x => x.id === activeId);
      const div = document.createElement('div');
      div.className = 'spirit-card';
      div.style.border = '2px dashed var(--glass-border)'; div.style.cursor = 'pointer';
      if (s) {
        div.style.border = '1px solid var(--accent)';
        const copies = player.spiritCopies[s.id] || 1;
        const evo = copies >= 8 ? 'Эво 2' : copies >= 3 ? 'Эво 1' : 'База';
        let extraDesc = `${s.desc} • ${evo} (${copies}/8)`;
        div.innerHTML = `
          <div class="spirit-icon">${s.emoji}</div><h4>${s.name}</h4>
          <p style="margin-bottom: 6px; font-size: 0.8rem;">${extraDesc}</p>
          ${polechkaBarHTML(s.id)}
          <button class="btn" onclick="removeSpiritSlot(${i})" style="font-size: 0.8rem; padding: 4px 8px; border-color: #ff7a7a; color: #ff7a7a; margin-top: 8px;">Снять</button>`;
      } else {
        div.innerHTML = `<div class="spirit-icon" style="opacity: 0.5;">➕</div><h4>Пустой слот</h4><p style="margin-bottom: 10px; font-size: 0.8rem;">Выбери питомца</p>`;
        div.onclick = () => openSpiritPicker(i);
      }
      els.spiritsList.appendChild(div);
    }

    player.spirits.forEach(sId => {
      if (player.activeSpirits.includes(sId)) return;
      const s = SPIRITS.find(x => x.id === sId); if (!s) return;
      const div = document.createElement('div'); div.className = 'spirit-card';
      const copies = player.spiritCopies[s.id] || 1;
      const evo = copies >= 8 ? 'Эво 2' : copies >= 3 ? 'Эво 1' : 'База';
      let extraDesc = `${s.desc} • ${evo} (${copies}/8)`;
      div.innerHTML = `<div class="spirit-icon">${s.emoji}</div><h4>${s.name}</h4><p style="margin-bottom: 6px;">${extraDesc}</p>${polechkaBarHTML(s.id)}`;
      els.spiritsList.appendChild(div);
    });
  }

  function renderGacha() {
    if (!els.gachaTicketsCount) return;
    const gachaTickets = player.inventory.find(i => i.name === 'Крутка Спирита')?.count || 0;
    els.gachaTicketsCount.textContent = gachaTickets;
    els.btnGacha1.disabled = gachaTickets < 1; els.btnGacha10.disabled = gachaTickets < 10;
  }

  function hasResources(cost) {
    if (player.gold < cost.gold) return false;
    for (const res of cost.resources) {
      const inv = player.inventory.find(i => i.name === res.name);
      if (!inv || inv.count < res.count) return false;
    }
    return true;
  }

  function isItemOwned(itemId) {
    if (Object.values(player.equipped).includes(itemId)) return true;
    return player.inventory.some(i => i.name === itemId && i.count > 0);
  }

  function renderForge() {
    if (!els.forgeList) return;
    els.forgeList.innerHTML = '';
    GENERATED_ITEMS.forEach(item => {
      if (currentForgeClass !== 'all' && item.class !== currentForgeClass) return;
      if (currentForgeSlot !== 'all' && item.slot !== currentForgeSlot) return;

      const rarityData = RARITIES[item.rarity];
      const owned = isItemOwned(item.id);
      const isLocked = player.level < item.reqLvl;
      const canCraft = !isLocked && !owned && hasResources(item.craftCost);
      if (forgeOnlyCraftable && !canCraft) return;

      const div = document.createElement('div'); div.className = 'shop-item';
      div.style.borderColor = rarityData.color; div.style.boxShadow = `0 0 15px ${rarityData.color}44`;
      if (isLocked) div.style.opacity = '0.6';

      let bonusText = [];
      if (item.bonus.atk) bonusText.push(`+${item.bonus.atk} ATK`);
      if (item.bonus.hp) bonusText.push(`+${item.bonus.hp} HP`);
      if (item.bonus.def) bonusText.push(`+${item.bonus.def} DEF`);
      if (item.bonus.crit) bonusText.push(`+${Math.round(item.bonus.crit * 100)}% Крит`);
      if (item.bonus.critPower) bonusText.push(`+${Math.round(item.bonus.critPower * 100)}% Сила крита`);
      if (item.bonus.dodge) bonusText.push(`+${Math.round(item.bonus.dodge * 100)}% Уклон`);

      let resParts = [`${item.craftCost.gold} 💰`];
      item.craftCost.resources.forEach(res => {
        const have = player.inventory.find(i => i.name === res.name)?.count || 0;
        resParts.push(`${res.count} ${res.name} (${have})`);
      });

      let btnHtml = isLocked
        ? `<button class="btn" disabled style="opacity: 0.5;">🔒 Нужен ${item.reqLvl} lvl</button>`
        : owned
          ? `<button class="btn" disabled style="opacity: 0.5;">Уже есть</button>`
          : `<button class="btn" onclick="craftItem('${item.id}')" ${!canCraft ? 'disabled style="opacity: 0.6;"' : ''}>Создать</button>`;

      div.innerHTML = `<div class="shop-icon">${item.icon}</div><h4 style="color: ${rarityData.color};">${item.name}</h4><p style="font-size: 0.8rem;">${SLOT_NAMES[item.slot]}</p><div style="margin-bottom: 10px; font-size: 0.75rem;">${bonusText.join(', ')}</div><div style="margin-bottom: 10px; font-size: 0.7rem; color: #fbbf24;">${resParts.join(' + ')}</div>${btnHtml}`;
      els.forgeList.appendChild(div);
    });
    if (els.forgeList.children.length === 0) els.forgeList.innerHTML = '<p style="text-align: center; color: var(--text-dim); grid-column: 1/-1;">Ничего не найдено</p>';
  }

  const shopCollapsed = { green: true, blue: true, purple: false, yellow: false, red: false };

  function renderShopGear() {
    if (!els.shopGearList) return;
    els.shopGearList.innerHTML = '';
    const slotsForType = SHOP_TYPES[currentShopType] || [];
    const items = GENERATED_ITEMS.filter(i =>
      slotsForType.includes(i.slot) && (currentShopClass === 'all' || i.class === currentShopClass)
    );

    const byRarity = { green: [], blue: [], purple: [], yellow: [], red: [] };
    items.forEach(it => byRarity[it.rarity].push(it));

    Object.keys(RARITIES).forEach(rarId => {
      const group = byRarity[rarId]; if (!group.length) return;
      const rar = RARITIES[rarId]; const isCollapsed = shopCollapsed[rarId];
      const groupEl = document.createElement('div'); groupEl.className = 'shop-rarity-group'; groupEl.style.cssText = 'margin-bottom: 12px;';
      const header = document.createElement('button'); header.className = 'btn shop-rarity-header';
      header.style.cssText = `width: 100%; display: flex; justify-content: space-between; align-items: center; border-color: ${rar.color}; color: ${rar.color}; background: ${rar.color}11;`;
      header.innerHTML = `<span>${isCollapsed ? '▶' : '▼'} ${rar.name} (${group.length})</span>`;
      header.onclick = () => { shopCollapsed[rarId] = !shopCollapsed[rarId]; renderShopGear(); };
      groupEl.appendChild(header);

      if (!isCollapsed) {
        const grid = document.createElement('div'); grid.className = 'forge-grid'; grid.style.marginTop = '10px';
        group.forEach(item => {
          const isLocked = player.level < item.reqLvl;
          const div = document.createElement('div'); div.className = 'shop-item';
          div.style.borderColor = rar.color; div.style.boxShadow = `0 0 15px ${rar.color}44`;
          if (isLocked) div.style.opacity = '0.6';

          let bonusText = [];
          if (item.bonus.atk) bonusText.push(`+${item.bonus.atk} ATK`);
          if (item.bonus.hp) bonusText.push(`+${item.bonus.hp} HP`);
          if (item.bonus.def) bonusText.push(`+${item.bonus.def} DEF`);
          if (item.bonus.crit) bonusText.push(`+${Math.round(item.bonus.crit * 100)}% Крит`);
          if (item.bonus.critPower) bonusText.push(`+${Math.round(item.bonus.critPower * 100)}% Сила крита`);
          if (item.bonus.dodge) bonusText.push(`+${Math.round(item.bonus.dodge * 100)}% Уклон`);

          let btnHtml = isLocked ? `<button class="btn" disabled style="opacity: 0.5;">🔒 Нужен ${item.reqLvl} lvl</button>` : `<button class="btn" onclick="buyShopItem('${item.id}')" style="border-color: #fbbf24; color: #fbbf24;">Купить (${item.price} 💰)</button>`;
          div.innerHTML = `<div class="shop-icon">${item.icon}</div><h4 style="color: ${rar.color};">${item.name}</h4><p style="font-size: 0.8rem;">${SLOT_NAMES[item.slot]}</p><div style="margin-bottom: 15px; font-size: 0.8rem;">${bonusText.join(', ')}</div>${btnHtml}`;
          grid.appendChild(div);
        });
        groupEl.appendChild(grid);
      }
      els.shopGearList.appendChild(groupEl);
    });
    if (els.shopGearList.children.length === 0) els.shopGearList.innerHTML = '<p style="text-align: center; color: var(--text-dim);">Ничего не найдено</p>';
  }

  function renderShopPotions() {
    if (!els.shopPotionsList) return;
    els.shopPotionsList.innerHTML = '';
    POTIONS.forEach(pot => {
      const isLocked = player.level < pot.req;
      const div = document.createElement('div'); div.className = 'shop-item';
      div.style.borderColor = '#4ade80'; div.style.boxShadow = `0 0 15px rgba(74, 222, 128, 0.2)`;
      if (isLocked) div.style.opacity = '0.6';
      let btnHtml = isLocked ? `<button class="btn" disabled style="opacity: 0.5;">🔒 Нужен ${pot.req} lvl</button>` : `<button class="btn" onclick="openBuyPotionModal('${pot.id}')" style="border-color: #4ade80; color: #4ade80;">Купить (${pot.price} 💰)</button>`;
      div.innerHTML = `<div class="shop-icon">🧪</div><h4>${pot.name}</h4><p style="font-size: 0.8rem;">Восстанавливает ${pot.heal >= 9999 ? 'полное HP' : pot.heal + ' HP'}</p>${btnHtml}`;
      els.shopPotionsList.appendChild(div);
    });
  }

  function renderBossButton() {
    if (!els.btnSummonBoss) return;
    if (player.location === 'village') { els.btnSummonBoss.style.display = 'none'; return; }
    els.btnSummonBoss.style.display = 'inline-flex';
    const cooldown = player.bossCooldowns[player.location] || 0;
    const now = Date.now();
    if (now < cooldown) {
      els.btnSummonBoss.disabled = true;
      const left = Math.ceil((cooldown - now) / 60000);
      if (els.bossCooldownText) els.bossCooldownText.textContent = ` (${left}м)`;
    } else {
      els.btnSummonBoss.disabled = false;
      if (els.bossCooldownText) els.bossCooldownText.textContent = '';
    }
  }

  function autoSellJunk() {
    if (!player.settings.autoSell) return 0;
    let totalGold = 0;
    player.inventory = player.inventory.filter(item => {
      const info = LOOT_INFO[item.name];
      if (info && info.type === 'junk') {
        totalGold += (item.count || 1) * info.price;
        return false;
      }
      return true;
    });
    if (totalGold > 0) {
      player.gold += totalGold;
      markDirty();
    }
    return totalGold;
  }

  window.openSellModal = function(name) {
    const item = player.inventory.find(i => i.name === name);
    if (!item) return;
    let price = 0;
    const info = LOOT_INFO[name];
    if (info) price = info.price;
    else {
      const gen = GENERATED_ITEMS.find(g => g.id === name);
      if (!gen) return;
      price = Math.floor(gen.price * 0.5);
    }
    sellItemName = name;
    sellPrice = price;
    sellMax = item.count;
    if (els.sellItemName) els.sellItemName.textContent = name;
    if (els.sellItemPrice) els.sellItemPrice.textContent = sellPrice;
    if (els.sellQtyInput) { els.sellQtyInput.value = 1; els.sellQtyInput.max = sellMax; }
    updateSellTotal();
    if (els.sellModal) els.sellModal.classList.remove('hidden');
  };

  function updateSellTotal() {
    if (!els.sellQtyInput) return;
    let q = parseInt(els.sellQtyInput.value, 10) || 1;
    if (q < 1) q = 1;
    if (q > sellMax) q = sellMax;
    els.sellQtyInput.value = q;
    if (els.sellTotal) els.sellTotal.textContent = q * sellPrice;
  }

  if (els.sellQtyMinus) els.sellQtyMinus.addEventListener('click', () => {
    if (!els.sellQtyInput) return;
    let q = parseInt(els.sellQtyInput.value, 10) || 1;
    if (q > 1) els.sellQtyInput.value = q - 1;
    updateSellTotal();
  });
  if (els.sellQtyPlus) els.sellQtyPlus.addEventListener('click', () => {
    if (!els.sellQtyInput) return;
    let q = parseInt(els.sellQtyInput.value, 10) || 1;
    if (q < sellMax) els.sellQtyInput.value = q + 1;
    updateSellTotal();
  });
  if (els.sellQtyMax) els.sellQtyMax.addEventListener('click', () => {
    if (!els.sellQtyInput) return;
    els.sellQtyInput.value = sellMax;
    updateSellTotal();
  });
  if (els.sellQtyInput) els.sellQtyInput.addEventListener('input', updateSellTotal);
  if (els.btnSellCancel) els.btnSellCancel.addEventListener('click', () => {
    if (els.sellModal) els.sellModal.classList.add('hidden');
    sellItemName = null;
  });
  if (els.btnSellConfirm) els.btnSellConfirm.addEventListener('click', () => {
    if (!sellItemName || !els.sellQtyInput) return;
    const item = player.inventory.find(i => i.name === sellItemName);
    if (!item) { if (els.sellModal) els.sellModal.classList.add('hidden'); return; }
    let q = parseInt(els.sellQtyInput.value, 10) || 1;
    if (q < 1) q = 1;
    if (q > item.count) q = item.count;
    const earned = q * sellPrice;
    item.count -= q;
    player.gold += earned;
    if (item.count <= 0) {
      const idx = player.inventory.indexOf(item);
      if (idx !== -1) player.inventory.splice(idx, 1);
    }
    addLog(`💰 Продано ${sellItemName} x${q} за ${earned} 💰`, 'lvl');
    showToast(`+${earned} 💰`, 'loot');
    if (els.sellModal) els.sellModal.classList.add('hidden');
    sellItemName = null;
    markDirty(); updateAllUI();
  });

  window.openBuyPotionModal = function(potId) {
    const pot = POTIONS.find(p => p.id === potId);
    if (!pot) return;
    if (player.level < pot.req) { showToast(`Нужен ${pot.req} уровень!`, 'error'); return; }
    buyMax = Math.floor(player.gold / pot.price);
    if (buyMax < 1) { showToast('Недостаточно золота!', 'error'); return; }
    buyPotionId = pot.id;
    buyPotionPrice = pot.price;
    if (els.buyPotionName) els.buyPotionName.textContent = pot.name;
    if (els.buyPotionPrice) els.buyPotionPrice.textContent = pot.price;
    if (els.buyQtyInput) { els.buyQtyInput.value = 1; els.buyQtyInput.max = buyMax; }
    updateBuyTotal();
    if (els.buyPotionModal) els.buyPotionModal.classList.remove('hidden');
  };

  function updateBuyTotal() {
    if (!els.buyQtyInput) return;
    let q = parseInt(els.buyQtyInput.value, 10) || 1;
    if (q < 1) q = 1;
    if (q > buyMax) q = buyMax;
    els.buyQtyInput.value = q;
    if (els.buyTotal) els.buyTotal.textContent = q * buyPotionPrice;
  }

  if (els.buyQtyMinus) els.buyQtyMinus.addEventListener('click', () => {
    if (!els.buyQtyInput) return;
    let q = parseInt(els.buyQtyInput.value, 10) || 1;
    if (q > 1) els.buyQtyInput.value = q - 1;
    updateBuyTotal();
  });
  if (els.buyQtyPlus) els.buyQtyPlus.addEventListener('click', () => {
    if (!els.buyQtyInput) return;
    let q = parseInt(els.buyQtyInput.value, 10) || 1;
    if (q < buyMax) els.buyQtyInput.value = q + 1;
    updateBuyTotal();
  });
  if (els.buyQtyMax) els.buyQtyMax.addEventListener('click', () => {
    if (!els.buyQtyInput) return;
    els.buyQtyInput.value = buyMax;
    updateBuyTotal();
  });
  if (els.buyQtyInput) els.buyQtyInput.addEventListener('input', updateBuyTotal);
  if (els.btnBuyCancel) els.btnBuyCancel.addEventListener('click', () => {
    if (els.buyPotionModal) els.buyPotionModal.classList.add('hidden');
    buyPotionId = null;
  });
  if (els.btnBuyConfirm) els.btnBuyConfirm.addEventListener('click', () => {
    if (!buyPotionId || !els.buyQtyInput) return;
    const pot = POTIONS.find(p => p.id === buyPotionId);
    if (!pot) return;
    let q = parseInt(els.buyQtyInput.value, 10) || 1;
    if (q < 1) q = 1;
    const maxAffordable = Math.floor(player.gold / pot.price);
    if (q > maxAffordable) q = maxAffordable;
    if (q < 1) { showToast('Недостаточно золота!', 'error'); return; }
    player.gold -= q * pot.price;
    const existing = player.inventory.find(i => i.name === pot.name);
    if (existing) existing.count += q; else player.inventory.push({ name: pot.name, count: q });
    addLog(`🧪 Куплено ${pot.name} x${q} за ${q * pot.price} 💰`, 'lvl');
    showToast(`Куплено: ${pot.name} x${q}`, 'success');
    if (els.buyPotionModal) els.buyPotionModal.classList.add('hidden');
    buyPotionId = null;
    markDirty(); updateAllUI();
  });

  if (els.btnSellAllResources) els.btnSellAllResources.addEventListener('click', () => {
    let totalGold = 0;
    let soldCount = 0;
    player.inventory = player.inventory.filter(item => {
      const info = LOOT_INFO[item.name];
      if (info && info.type === 'junk') {
        totalGold += item.count * info.price;
        soldCount += item.count;
        return false;
      }
      return true;
    });
    if (totalGold > 0) {
      player.gold += totalGold;
      addLog(`💰 Продано мусора x${soldCount} за ${totalGold} 💰`, 'lvl');
      showToast(`+${totalGold} 💰`, 'loot');
      markDirty(); updateAllUI();
    } else {
      showToast('Мусора для продажи нет', 'error');
    }
  });

  if (els.bagSort) els.bagSort.addEventListener('change', () => {
    bagSortMode = els.bagSort.value;
    renderBag();
  });

  function syncSettingsUI() {
    if (els.setAutosell) els.setAutosell.checked = player.settings.autoSell;
    if (els.setAutoloot) els.setAutoloot.checked = player.settings.autoLoot;
    if (els.setCompactlog) els.setCompactlog.checked = player.settings.compactLog;
    if (els.setAutopotion) els.setAutopotion.checked = player.settings.autoPotion;
    if (els.setAutopotionThreshold) els.setAutopotionThreshold.value = String(player.settings.autoPotionThreshold || 30);
    if (els.saveExport) els.saveExport.value = localStorage.getItem(SAVE_KEY) || '';
  }

  if (els.btnSettings) els.btnSettings.addEventListener('click', () => {
    syncSettingsUI();
    if (els.settingsModal) els.settingsModal.classList.remove('hidden');
  });
  if (els.btnSettingsClose) els.btnSettingsClose.addEventListener('click', () => {
    if (els.settingsModal) els.settingsModal.classList.add('hidden');
  });

  if (els.setAutosell) els.setAutosell.addEventListener('change', () => { player.settings.autoSell = els.setAutosell.checked; markDirty(); saveGame(); });
  if (els.setAutoloot) els.setAutoloot.addEventListener('change', () => { player.settings.autoLoot = els.setAutoloot.checked; markDirty(); saveGame(); });
  if (els.setCompactlog) els.setCompactlog.addEventListener('change', () => {
    player.settings.compactLog = els.setCompactlog.checked;
    if (els.log) els.log.classList.toggle('rpg-log--compact', player.settings.compactLog);
    markDirty(); saveGame();
  });
  if (els.setAutopotion) els.setAutopotion.addEventListener('change', () => { player.settings.autoPotion = els.setAutopotion.checked; markDirty(); saveGame(); });
  if (els.setAutopotionThreshold) els.setAutopotionThreshold.addEventListener('change', () => {
    player.settings.autoPotionThreshold = parseInt(els.setAutopotionThreshold.value, 10) || 30;
    markDirty(); saveGame();
  });

  if (els.btnCopySave) els.btnCopySave.addEventListener('click', () => {
    if (!els.saveExport) return;
    const text = els.saveExport.value || '';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('Сохранение скопировано', 'success')).catch(() => showToast('Не удалось скопировать', 'error'));
    } else {
      els.saveExport.select();
      try { document.execCommand('copy'); showToast('Сохранение скопировано', 'success'); } catch (e) { showToast('Не удалось скопировать', 'error'); }
    }
  });

  if (els.btnImportSaveOpen) els.btnImportSaveOpen.addEventListener('click', () => {
    if (els.importSaveBlock) els.importSaveBlock.classList.toggle('hidden');
  });

  if (els.btnImportSave) els.btnImportSave.addEventListener('click', () => {
    if (!els.saveImport) return;
    try {
      const data = JSON.parse(els.saveImport.value);
      if (!data || !data.player) throw new Error('bad save');
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      showToast('Сохранение загружено, перезагрузка...', 'success');
      setTimeout(() => location.reload(), 700);
    } catch (e) {
      showToast('Неверный формат сохранения', 'error');
    }
  });

  if (els.btnResetSave) els.btnResetSave.addEventListener('click', () => {
    if (confirm('Точно сбросить весь прогресс RPG? Это нельзя отменить.')) {
      localStorage.removeItem(SAVE_KEY);
      location.reload();
    }
  });

  window.openSharpModal = function(itemId) {
    const item = GENERATED_ITEMS.find(r => r.id === itemId);
    if (!item) return;
    sharpeningItemId = itemId;
    const currentLvl = getSharpLevel(itemId);
    const cost = getSharpCost(currentLvl);
    const dust = player.inventory.find(i => i.name === 'Пыль Древних')?.count || 0;

    if (els.sharpItemName) els.sharpItemName.textContent = item.name;
    if (els.sharpCurrent) els.sharpCurrent.textContent = currentLvl;
    if (els.sharpCost) els.sharpCost.textContent = cost;
    if (els.sharpDust) els.sharpDust.textContent = dust;
    if (els.btnSharpDo) {
      els.btnSharpDo.disabled = dust < cost || currentLvl >= 20;
      els.btnSharpDo.textContent = currentLvl >= 20 ? 'Макс. уровень' : 'Точить';
    }
    els.sharpModal.classList.remove('hidden');
  };

  if (els.btnSharpDo) els.btnSharpDo.addEventListener('click', () => {
    if (!sharpeningItemId) return;
    const currentLvl = getSharpLevel(sharpeningItemId);
    if (currentLvl >= 20) return;
    const cost = getSharpCost(currentLvl);
    const dustItem = player.inventory.find(i => i.name === 'Пыль Древних');
    if (!dustItem || dustItem.count < cost) { showToast('Недостаточно Пыли Древних!', 'error'); return; }
    dustItem.count -= cost;
    if (dustItem.count <= 0) player.inventory.splice(player.inventory.indexOf(dustItem), 1);
    player.sharpened[sharpeningItemId] = currentLvl + 1;
    addLog(`✨ Предмет заточен до +${currentLvl + 1}!`, 'lvl'); showToast(`Заточка: +${currentLvl + 1}`, 'success');
    markDirty(); els.sharpModal.classList.add('hidden'); updateAllUI();
  });

  if (els.btnSharpCancel) els.btnSharpCancel.addEventListener('click', () => els.sharpModal.classList.add('hidden'));

  if (els.btnSummonBoss) els.btnSummonBoss.addEventListener('click', () => {
    const locId = player.location;
    if (!locId || locId === 'village') return;
    const cooldown = player.bossCooldowns[locId] || 0;
    if (Date.now() < cooldown) { showToast('Босс на кулдауне!', 'error'); return; }
    if (player.hp <= 0) { showToast('Ты мёртв!', 'error'); return; }

    const bossData = BOSS_STATS[locId];
    if (!bossData) return;

    const scale = 1 + (player.level * 0.15);
    monster = {
      name: bossData.name, emoji: bossData.emoji, level: player.level,
      hp: Math.floor(bossData.hp * scale), maxHp: Math.floor(bossData.hp * scale),
      atk: Math.floor(bossData.atk * scale),
      xp: Math.floor(bossData.xp * scale), gold: Math.floor(bossData.gold * scale),
      loot: bossData.loot, isBoss: true
    };
    player.bossCooldowns[locId] = Date.now() + 30 * 60 * 1000;
    addLog(`👑 Появился ${monster.name}!`, 'crit');
    showToast('Босс вызван!', 'loot');
    markDirty(); updateAllUI();
  });

  function spawnMonster() {
    const locData = LOCATIONS[player.location];
    if (!locData || !locData.monsters.length) return;
    const monsterName = locData.monsters[Math.floor(Math.random() * locData.monsters.length)];
    const base = MONSTER_STATS[monsterName]; if (!base) return;
    const scale = 1 + (player.level * 0.2);
    let hp = Math.floor(base.hp * scale); let atk = Math.floor(base.atk * scale);
    let xp = Math.floor(base.xp * scale); let gold = Math.floor(base.gold * scale);

    monster = { name: monsterName, emoji: base.emoji, level: player.level, hp: hp, maxHp: hp, atk: atk, xp: xp, gold: gold, loot: base.loot, isBoss: false };
    addLog(`⚔️ Появился <b>${monster.name}</b>!`);
    activeBuffs.curse = 0;
    isFighting = false;
    if (els.btnAttack) els.btnAttack.disabled = false;
    updateAllUI();
  }

  function tickCooldowns() {
    let changed = false;
    Object.keys(cooldowns).forEach(k => {
      if (cooldowns[k] > 0) { cooldowns[k]--; changed = true; }
    });
    if (changed) { renderAbilities(); }
    renderBuffs();
  }

  function tryAutoPotion() {
    if (!player.settings.autoPotion) return;
    if (player.hp <= 0) return;
    const stats = getPlayerStats();
    const pct = (player.hp / stats.maxHp) * 100;
    const threshold = player.settings.autoPotionThreshold || 30;
    if (pct > threshold) return;
    for (const pot of POTIONS) {
      const inv = player.inventory.find(i => i.name === pot.name);
      if (inv && inv.count > 0) {
        player.hp = Math.min(stats.maxHp, player.hp + pot.heal);
        inv.count--;
        if (inv.count <= 0) { const idx = player.inventory.indexOf(inv); player.inventory.splice(idx, 1); }
        addLog(`🧪 Авто-зелье: ${pot.name}`, 'heal');
        markDirty();
        return;
      }
    }
  }

  function doAttack() {
    if (isFighting) return;
    if (!monster || player.hp <= 0 || monster.hp <= 0) return;
    isFighting = true;
    if (els.btnAttack) els.btnAttack.disabled = true;

    const stats = getPlayerStats();
    let hits = activeBuffs.double ? 2 : 1; activeBuffs.double = false;

    for (let i = 0; i < hits; i++) {
      let dmg = Math.floor(stats.atk + Math.random() * 5);
      let isCrit = Math.random() < stats.crit || activeBuffs.shadow;
      if (isCrit) {
        const critMult = getCritMultiplier(stats);
        dmg = Math.floor(dmg * (player.class === 'assassin' ? critMult * 1.15 : critMult));
        showCritVisual(); addLog(`💥 КРИТ! Ты нанес ${dmg} урона.`, 'crit'); activeBuffs.shadow = false;
        if (player.activeSpirits.includes('polechka_adult')) { const heal = Math.floor(stats.maxHp * 0.05); player.hp = Math.min(stats.maxHp, player.hp + heal); addLog(`🐈‍⬛ Полечка восстановила ${heal} HP!`, 'heal'); }
        else if (player.activeSpirits.includes('polechka_legend')) { const heal = Math.floor(stats.maxHp * 0.10); player.hp = Math.min(stats.maxHp, player.hp + heal); addLog(`✨ Полечка-Легенда восстановила ${heal} HP!`, 'heal'); }
      } else { addLog(`Ты нанес ${dmg} урона.`, 'dmg'); }
      if (activeBuffs.ignore) { monster.hp -= dmg; activeBuffs.ignore = false; }
      else monster.hp -= dmg;
    }

    renderBuffs();

    if (monster.hp <= 0) {
      const wasBoss = monster.isBoss;
      monster.hp = 0;
      player.gold += monster.gold; player.xp += monster.xp;
      markDirty(); checkLevelUp();

      if (player.activeSpirits.includes('polechka_young') || player.activeSpirits.includes('polechka_adult')) {
        player.polechkaKills++;
        if (player.polechkaKills >= 100 && player.polechkaKills < 300) {
          const idx = player.spirits.indexOf('polechka_young');
          if (idx !== -1) {
            player.spirits[idx] = 'polechka_adult';
            const activeIdx = player.activeSpirits.indexOf('polechka_young');
            if (activeIdx !== -1) player.activeSpirits[activeIdx] = 'polechka_adult';
            addLog(`✨ Полечка выросла и стала Хищницей!`, 'lvl'); showToast(`Полечка эволюционировала!`, 'success');
          }
        }
        if (player.polechkaKills >= 300) {
          const idx = player.spirits.indexOf('polechka_adult');
          if (idx !== -1) {
            player.spirits[idx] = 'polechka_legend';
            const activeIdx = player.activeSpirits.indexOf('polechka_adult');
            if (activeIdx !== -1) player.activeSpirits[activeIdx] = 'polechka_legend';
            addLog(`🌟🌟 Полечка стала ЛЕГЕНДОЙ!`, 'lvl'); showToast(`Полечка: Легенда!`, 'success');
          }
        }
      }

      let droppedLoot = [];

      if (wasBoss && Math.random() < 0.4) {
        const existing = player.inventory.find(i => i.name === 'Крутка Спирита');
        if (existing) existing.count++; else player.inventory.push({ name: 'Крутка Спирита', count: 1 });
        droppedLoot.push('🎰 1 Крутка Спирита');
      }

      if (wasBoss && Math.random() < 0.3) {
        const bossItems = GENERATED_ITEMS.filter(i => player.level >= i.reqLvl);
        if (bossItems.length > 0) {
          const randomBossItem = bossItems[Math.floor(Math.random() * bossItems.length)];
          const existing = player.inventory.find(i => i.name === randomBossItem.id);
          if (existing) existing.count++; else player.inventory.push({ name: randomBossItem.id, count: 1 });
          droppedLoot.push(`${randomBossItem.icon} ${randomBossItem.name}`);
        }
      }

      if (wasBoss) {
        const dustAmount = 15 + Math.floor(Math.random() * 11);
        const existingDust = player.inventory.find(i => i.name === 'Пыль Древних');
        if (existingDust) existingDust.count += dustAmount; else player.inventory.push({ name: 'Пыль Древних', count: dustAmount });
        droppedLoot.push(`✨ ${dustAmount} Пыли Древних`);

        if (player.location === 'abyss') {
          const shardAmount = 1 + Math.floor(Math.random() * 3);
          const existingShard = player.inventory.find(i => i.name === 'Обломок Бездны');
          if (existingShard) existingShard.count += shardAmount; else player.inventory.push({ name: 'Обломок Бездны', count: shardAmount });
          droppedLoot.push(`💎 ${shardAmount} Обломков Бездны`);
        }
      }

      const autoSold = autoSellJunk();

      if (wasBoss) {
        if (els.bossWinName) els.bossWinName.textContent = monster.name;
        if (els.bossWinLoot) els.bossWinLoot.innerHTML = droppedLoot.map(l => `<div style="margin-bottom: 5px;">${l}</div>`).join('');
        if (els.bossWinModal) els.bossWinModal.classList.remove('hidden');
        addLog(`💀 <b>${monster.name}</b> ПОВЕРЖЕН!`, 'lvl');
        tickCooldowns();
        isFighting = false;
        if (els.btnAttack) els.btnAttack.disabled = false;
        updateAllUI();
        return;
      }

      let lootDrop = null;
      if (!wasBoss) {
        if (Math.random() < 0.2) {
          const dustAmount = 1 + Math.floor(Math.random() * 2);
          const existingDust = player.inventory.find(i => i.name === 'Пыль Древних');
          if (existingDust) existingDust.count += dustAmount; else player.inventory.push({ name: 'Пыль Древних', count: dustAmount });
        }
        if (player.level >= 50 && Math.random() < 0.1) lootDrop = 'Кусок Мифа';
        else if (Math.random() < 0.5 && monster.loot && monster.loot.length > 0) lootDrop = monster.loot[Math.floor(Math.random() * monster.loot.length)];
      }

      const autoLootActive = autoBattleInterval && player.settings.autoLoot;

      if (lootDrop) {
        if (autoLootActive) {
          const existing = player.inventory.find(i => i.name === lootDrop);
          if (existing) existing.count++; else player.inventory.push({ name: lootDrop, count: 1 });
          addLog(`📦 Авто-лут: ${lootDrop}`, 'lvl');
          autoSellJunk();
          spawnMonster();
        } else {
          if (autoBattleInterval) stopAutoBattle();
          pendingLoot = lootDrop;
          const itemData = GENERATED_ITEMS.find(i => i.id === pendingLoot);
          els.lootDisplay.textContent = itemData ? `${itemData.icon} ${itemData.name}` : `📦 ${pendingLoot}`;
          els.lootModal.classList.remove('hidden');
        }
      } else {
        addLog(`💀 <b>${monster.name}</b> повержен!`, 'heal');
        if (autoSold > 0) showToast(`Авто-продажа: +${autoSold} 💰`, 'loot');
        spawnMonster();
      }
      tickCooldowns();
      isFighting = false;
      if (els.btnAttack) els.btnAttack.disabled = false;
      updateAllUI();
      return;
    }

    setTimeout(() => {
      if (!monster || monster.hp <= 0 || player.hp <= 0) { isFighting = false; updateAllUI(); return; }
      const statsNow = getPlayerStats();
      if (Math.random() < statsNow.dodge) {
        addLog(`🌀 Ты уклонился!`, 'dodge');
        tickCooldowns();
        isFighting = false;
        updateAllUI();
        return;
      }
      let mDmg = Math.floor(monster.atk + Math.random() * 3);
      if (activeBuffs.curse > 0) { mDmg = Math.floor(mDmg * 0.5); activeBuffs.curse--; }
      mDmg = Math.max(1, mDmg - statsNow.defense);
      if (activeBuffs.block > 0) { mDmg = Math.floor(mDmg * 0.5); activeBuffs.block = 0; }
      player.hp -= mDmg;
      addLog(`${monster.name} бьет тебя на ${mDmg} урона.`, 'dmg');
      if (player.hp <= 0) {
        player.hp = 0;
        if (autoBattleInterval) { stopAutoBattle(); addLog('⚠️ Ты погиб! Авто-бой остановлен.', 'dmg'); }
      } else {
        if (player.class === 'doctor') {
          const heal = Math.floor(statsNow.maxHp * 0.05);
          player.hp = Math.min(statsNow.maxHp, player.hp + heal);
        }
        tryAutoPotion();
      }
      tickCooldowns();
      isFighting = false;
      markDirty(); updateAllUI();
    }, 600);
  }

  if (els.btnBossClose) els.btnBossClose.addEventListener('click', () => {
    els.bossWinModal.classList.add('hidden');
    spawnMonster();
  });

  els.btnAttack.addEventListener('click', () => { if (autoBattleInterval) stopAutoBattle(); isFighting = false; doAttack(); });

  els.btnAuto.addEventListener('click', () => {
    if (autoBattleInterval) { stopAutoBattle(); }
    else {
      if (player.hp <= 0) { showToast('Ты мёртв', 'error'); return; }
      if (!monster) { showToast('Нет моба', 'error'); return; }
      els.btnAuto.classList.add('auto-active'); els.btnAuto.textContent = '⏹️ Стоп';
      autoBattleInterval = setInterval(() => {
        if (player.hp < getPlayerStats().maxHp * 0.2) {
          stopAutoBattle(); addLog('⚠️ ОПАСНО! HP < 20%. Авто-бой выключен.', 'dmg'); showToast('Опасно! Авто-бой выключен', 'error'); return;
        }
        if (!isFighting && monster && monster.hp > 0 && player.hp > 0) doAttack();
      }, 1500);
    }
  });

  function stopAutoBattle() {
    if (autoBattleInterval) {
      clearInterval(autoBattleInterval); autoBattleInterval = null;
      els.btnAuto.classList.remove('auto-active'); els.btnAuto.textContent = '⚡ Авто';
    }
  }

  els.btnRun.addEventListener('click', () => {
    if (isFighting) return;
    if (player.hp <= 0) {
      const stats = getPlayerStats();
      player.hp = stats.maxHp;
      player.gold = Math.floor(player.gold * 0.5);
      player.location = 'village'; markDirty(); goToHub();
      addLog('✨ Воскрес в деревне.', 'lvl');
    } else { goToHub(); }
    updateAllUI();
  });

  els.btnPotion.addEventListener('click', () => {
    if (player.hp <= 0) { showToast('Ты мёртв', 'error'); return; }
    if (player.hp >= getPlayerStats().maxHp) { showToast('HP полное!', 'error'); return; }
    els.potionList.innerHTML = ''; let hasPotions = false;
    POTIONS.forEach(pot => {
      const inv = player.inventory.find(i => i.name === pot.name);
      if (inv && inv.count > 0) {
        hasPotions = true;
        const div = document.createElement('div'); div.className = 'potion-item';
        div.innerHTML = `<div class="potion-item__info"><b>${pot.name}</b><span>${pot.heal >= 9999 ? 'Полное HP' : `+${pot.heal} HP`}</span></div><div class="potion-item__count">x${inv.count}</div>`;
        div.onclick = () => {
          const stats = getPlayerStats();
          player.hp = Math.min(stats.maxHp, player.hp + pot.heal);
          inv.count--;
          if (inv.count <= 0) { const idx = player.inventory.indexOf(inv); player.inventory.splice(idx, 1); }
          addLog(`🧪 Выпил ${pot.name}.`, 'heal'); showToast(`Выпил ${pot.name}`, 'success');
          els.potionModal.classList.add('hidden'); markDirty(); updateAllUI();
        };
        els.potionList.appendChild(div);
      }
    });
    if (!hasPotions) els.potionList.innerHTML = '<p style="color: var(--text-dim); text-align: center;">Нет зелий</p>';
    els.potionModal.classList.remove('hidden');
  });

  if (els.btnPotionCancel) els.btnPotionCancel.addEventListener('click', () => els.potionModal.classList.add('hidden'));

  els.btnLootTake.addEventListener('click', () => {
    if (pendingLoot) {
      const existing = player.inventory.find(i => i.name === pendingLoot);
      if (existing) existing.count++; else player.inventory.push({ name: pendingLoot, count: 1 });
      addLog(`📦 Ты подобрал: ${pendingLoot}`, 'lvl'); showToast(`Подобрано!`, 'loot'); markDirty();
    }
    els.lootModal.classList.add('hidden'); pendingLoot = null; spawnMonster(); updateAllUI();
  });

  els.btnLootSkip.addEventListener('click', () => {
    els.lootModal.classList.add('hidden'); pendingLoot = null;
    addLog(`Выбросил лут.`, ''); showToast('Лут выброшен', 'error'); spawnMonster();
  });

  els.btnDaily.addEventListener('click', () => {
    const now = Date.now(); const cooldown = 24 * 60 * 60 * 1000;
    if (now - player.lastDaily <= cooldown) { showToast('Уже получено!', 'error'); return; }
    player.lastDaily = now;
    const randomBadge = BADGES[Math.floor(Math.random() * BADGES.length)];
    player.activeBadges.push({ id: randomBadge.id, expire: now + cooldown });
    const existing = player.inventory.find(i => i.name === 'Крутка Спирита');
    if (existing) existing.count++; else player.inventory.push({ name: 'Крутка Спирита', count: 1 });
    addLog(`🎁 Ежедневка: бейдж "${randomBadge.name}" + 1 крутка!`, 'lvl'); showToast(`Бейдж + 1 крутка`, 'loot');
    markDirty(); updateAllUI();
  });

  els.tabBtns.forEach(btn => btn.addEventListener('click', () => { els.tabBtns.forEach(b => b.classList.remove('active')); els.panels.forEach(p => p.classList.remove('active')); btn.classList.add('active'); document.getElementById('panel-' + btn.dataset.tab).classList.add('active'); }));

  els.bagTabBtns.forEach(btn => btn.addEventListener('click', () => {
    els.bagTabBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentBagTab = btn.dataset.bagTab;
    renderBag();
  }));

  function startFight(locId) {
    const loc = LOCATIONS[locId];
    if (!loc) return;
    if (player.level < loc.req) { showToast(`Нужен ${loc.req} уровень!`, 'error'); return; }
    if (player.hp <= 0) { showToast('Ты мёртв! Отдохни в Деревне.', 'error'); return; }
    player.location = locId;
    if (els.fightLocation) {
      const icons = { forest: '🌲', cave: '🦇', castle: '🏰', abyss: '🌀' };
      els.fightLocation.textContent = `${icons[locId] || ''} ${loc.name}`;
      els.fightLocation.style.color = loc.accent;
      els.fightLocation.style.textShadow = `0 0 12px ${loc.accent}88`;
    }
    document.documentElement.style.setProperty('--accent', loc.accent);
    document.body.classList.add('rpg-mode');
    document.body.classList.remove('in-forest', 'in-cave', 'in-castle', 'in-abyss');
    if (locId === 'forest') document.body.classList.add('in-forest');
    if (locId === 'cave') document.body.classList.add('in-cave');
    if (locId === 'castle') document.body.classList.add('in-castle');
    if (locId === 'abyss') document.body.classList.add('in-abyss');

    if (player.restTimer > 0) {
      player.restTimer = 0; player.restEnd = 0;
      if (restInterval) clearInterval(restInterval);
      els.btnRest.textContent = '⏳ Отдых (5:00)';
      els.btnRest.disabled = false;
      addLog('Отдых прерван.', '');
    }
    els.screenHub.classList.remove('active'); els.screenFight.classList.add('active');
    spawnMonster();
  }

  document.querySelectorAll('.hub-loc-btn').forEach(btn => {
    btn.addEventListener('click', () => startFight(btn.dataset.loc));
  });

  window.goToHub = function() {
    if (autoBattleInterval) stopAutoBattle();
    if (isFighting) return;
    els.screenFight.classList.remove('active'); els.screenHub.classList.add('active');
    player.location = 'village'; document.documentElement.style.setProperty('--accent', '#6aa9ff');
    document.body.classList.remove('rpg-mode', 'in-forest', 'in-cave', 'in-castle', 'in-abyss');
    monster = null;
    if (player.restTimer <= 0 && player.hp < getPlayerStats().maxHp) startRest();
    updateAllUI();
  };

  window.craftItem = function(id) {
    const item = GENERATED_ITEMS.find(r => r.id === id);
    if (!item || isItemOwned(id)) return;
    if (player.level < item.reqLvl) { showToast(`Нужен ${item.reqLvl} уровень!`, 'error'); return; }
    if (!hasResources(item.craftCost)) { showToast('Не хватает золота или ресурсов!', 'error'); return; }
    player.gold -= item.craftCost.gold;
    item.craftCost.resources.forEach(res => {
      const inv = player.inventory.find(i => i.name === res.name);
      if (inv) {
        inv.count -= res.count;
        if (inv.count <= 0) { const idx = player.inventory.indexOf(inv); player.inventory.splice(idx, 1); }
      }
    });
    const existing = player.inventory.find(i => i.name === id);
    if (existing) existing.count++; else player.inventory.push({ name: id, count: 1 });
    addLog(`🛠️ Скрафчено: ${item.name}!`, 'lvl'); showToast(`Создано: ${item.name}`, 'success');
    markDirty(); updateAllUI();
  };

  window.buyShopItem = function(id) {
    const item = GENERATED_ITEMS.find(r => r.id === id);
    if (!item) return;
    if (player.level < item.reqLvl) { showToast(`Нужен ${item.reqLvl} уровень!`, 'error'); return; }
    if (player.gold < item.price) { showToast('Недостаточно золота!', 'error'); return; }
    player.gold -= item.price;
    const existing = player.inventory.find(i => i.name === id);
    if (existing) existing.count++; else player.inventory.push({ name: id, count: 1 });
    addLog(`🛒 Куплено: ${item.name}!`, 'lvl'); showToast(`Куплено: ${item.name}`, 'success');
    markDirty(); updateAllUI();
  };

  window.equipItem = function(itemId, invIndex) {
    const item = GENERATED_ITEMS.find(r => r.id === itemId);
    if (!item) return;
    if (player.equipped[item.slot]) {
      const oldId = player.equipped[item.slot];
      const oldExist = player.inventory.find(i => i.name === oldId);
      if (oldExist) oldExist.count++; else player.inventory.push({ name: oldId, count: 1 });
    }
    player.equipped[item.slot] = itemId;
    if (player.inventory[invIndex]) {
      player.inventory[invIndex].count--;
      if (player.inventory[invIndex].count <= 0) player.inventory.splice(invIndex, 1);
    }
    const statsNow = getPlayerStats();
    if (player.hp > statsNow.maxHp) player.hp = statsNow.maxHp;
    markDirty(); updateAllUI();
  };

  window.unequipSlot = function(slotId) {
    const id = player.equipped[slotId]; if (!id) return;
    const exist = player.inventory.find(i => i.name === id);
    if (exist) exist.count++; else player.inventory.push({ name: id, count: 1 });
    player.equipped[slotId] = null;
    const statsNow = getPlayerStats();
    if (player.hp > statsNow.maxHp) player.hp = statsNow.maxHp;
    markDirty(); updateAllUI();
  };

  window.discardItem = function(index) {
    const item = player.inventory[index]; if (!item) return;
    item.count--; if (item.count <= 0) player.inventory.splice(index, 1);
    addLog(`Выбросил 1 шт: ${item.name}`, ''); showToast(`Выбросил: ${item.name}`, 'error');
    markDirty(); updateAllUI();
  };

  window.useGachaFromBag = function() { const tab = document.querySelector('.rpg-tab[data-tab="gacha"]'); if (tab) tab.click(); };
  window.removeSpiritSlot = function(index) { player.activeSpirits.splice(index, 1); markDirty(); updateAllUI(); };

  function startRest() {
    player.restEnd = Date.now() + 5 * 60 * 1000;
    player.restTimer = 5 * 60;
    markDirty(); saveGame(); els.btnRest.disabled = true;
    if (restInterval) clearInterval(restInterval);
    restInterval = setInterval(() => {
      const left = Math.max(0, Math.ceil((player.restEnd - Date.now()) / 1000));
      player.restTimer = left;
      markDirty(); saveGame();
      if (left <= 0) {
        clearInterval(restInterval); player.restTimer = 0; player.restEnd = 0;
        const stats = getPlayerStats(); player.hp = stats.maxHp;
        els.btnRest.textContent = '✅ HP Восстановлено!'; els.btnRest.style.borderColor = '#4ade80'; els.btnRest.style.color = '#4ade80';
        addLog('✨ Ты отдохнул и восстановил HP!', 'heal'); showToast('HP полностью восстановлено!', 'success');
        markDirty(); updateAllUI();
      } else {
        const m = Math.floor(left / 60); const s = left % 60;
        els.btnRest.textContent = `⏳ Отдых (${m}:${s < 10 ? '0' + s : s})`;
      }
    }, 1000);
  }

  function checkRestTimer() {
    if (player.restEnd && player.restEnd > Date.now()) {
      els.btnRest.disabled = true;
      const left = Math.max(0, Math.ceil((player.restEnd - Date.now()) / 1000));
      player.restTimer = left;
      const m = Math.floor(left / 60); const s = left % 60;
      els.btnRest.textContent = `⏳ Отдых (${m}:${s < 10 ? '0' + s : s})`;
      if (restInterval) clearInterval(restInterval);
      restInterval = setInterval(() => {
        const leftNow = Math.max(0, Math.ceil((player.restEnd - Date.now()) / 1000));
        player.restTimer = leftNow;
        markDirty(); saveGame();
        if (leftNow <= 0) {
          clearInterval(restInterval); player.restTimer = 0; player.restEnd = 0;
          const stats = getPlayerStats(); player.hp = stats.maxHp;
          els.btnRest.textContent = '✅ HP Восстановлено!'; els.btnRest.style.borderColor = '#4ade80'; els.btnRest.style.color = '#4ade80';
          markDirty(); updateAllUI();
        } else {
          const m2 = Math.floor(leftNow / 60); const s2 = leftNow % 60;
          els.btnRest.textContent = `⏳ Отдых (${m2}:${s2 < 10 ? '0' + s2 : s2})`;
        }
      }, 1000);
    } else {
      player.restTimer = 0; player.restEnd = 0;
      els.btnRest.disabled = false; els.btnRest.textContent = '⏳ Отдых (5:00)';
    }
  }

  els.btnRest.addEventListener('click', () => {
    if (player.restTimer > 0) return;
    if (player.hp >= getPlayerStats().maxHp) { showToast('HP уже полное!', 'error'); return; }
    startRest();
  });

  function showCritVisual() {
    const flash = document.createElement('div'); flash.className = 'crit-flash'; document.body.appendChild(flash); setTimeout(() => flash.remove(), 400);
    const text = document.createElement('div'); text.className = 'crit-text'; text.textContent = '💥 КРИТ!'; document.body.appendChild(text); setTimeout(() => text.remove(), 800);
    if (els.mCard) { els.mCard.classList.add('shake'); setTimeout(() => els.mCard.classList.remove('shake'), 400); }
  }

  function openClassModal() {
    els.classListEl.innerHTML = '';
    Object.keys(CLASSES).forEach(id => {
      const c = CLASSES[id]; const div = document.createElement('div'); div.className = 'class-card';
      div.innerHTML = `<div class="class-card__icon">${c.icon}</div><h4>${c.name}</h4><p>${c.desc}</p><div class="class-card__bonus">Активка: ${c.ability}</div>`;
      div.onclick = () => { player.class = id; player.classChangedAt = Date.now(); addLog(`🎭 Ты выбрал класс: <b>${c.name}</b>!`, 'lvl'); showToast(`Класс: ${c.name}`, 'success'); markDirty(); els.classModal.classList.add('hidden'); updateAllUI(); };
      els.classListEl.appendChild(div);
    });
    els.classModal.classList.remove('hidden');
  }

  if (els.btnChooseClass) els.btnChooseClass.addEventListener('click', () => { if (player.level < 10) { showToast('Нужен 10 уровень!', 'error'); return; } openClassModal(); });
  if (els.btnChangeClass) els.btnChangeClass.addEventListener('click', () => {
    const now = Date.now(); const day = 24 * 60 * 60 * 1000;
    if (now - player.classChangedAt < day && !IS_ADMIN) { showToast('Сменить класс можно раз в день!', 'error'); return; }
    if (player.gold < 5000 && !IS_ADMIN) { showToast('Нужно 5000 золота!', 'error'); return; }
    if (!IS_ADMIN) player.gold -= 5000;
    openClassModal();
  });
  if (els.btnClassCancel) els.btnClassCancel.addEventListener('click', () => els.classModal.classList.add('hidden'));

  function openSpiritPicker(slotIndex) {
    const available = player.spirits.filter(id => !player.activeSpirits.includes(id));
    if (available.length === 0) { showToast('Нет свободных питомцев', 'error'); return; }
    els.spiritPickList.innerHTML = '';
    available.forEach(sId => {
      const s = SPIRITS.find(x => x.id === sId); const div = document.createElement('div'); div.className = 'spirit-pick-card';
      div.innerHTML = `<div class="spirit-pick-card__icon">${s.emoji}</div><h5>${s.name}</h5><p>${s.desc}</p>`;
      div.onclick = () => { player.activeSpirits[slotIndex] = sId; markDirty(); els.spiritModal.classList.add('hidden'); updateAllUI(); };
      els.spiritPickList.appendChild(div);
    });
    els.spiritModal.classList.remove('hidden');
  }

  if (els.btnSpiritCancel) els.btnSpiritCancel.addEventListener('click', () => els.spiritModal.classList.add('hidden'));

  if (IS_ADMIN) {
    const shop = document.getElementById('panel-shop');
    if (shop) {
      const adminBlock = document.createElement('div');
      adminBlock.style.cssText = 'margin-top: 20px; padding: 15px; border: 1px dashed #fbbf24; border-radius: 10px; background: rgba(251,191,36,0.05);';
      adminBlock.innerHTML = `<p style="color: #fbbf24; margin: 0 0 10px; font-size: 0.9rem;">🔧 Админ-панель</p><button class="btn" id="btn-admin-lvl" style="border-color: #fbbf24; color: #fbbf24; margin-right: 10px;">+10 LVL</button><button class="btn" id="btn-admin-gold" style="border-color: #fbbf24; color: #fbbf24; margin-right: 10px;">+10 000 💰</button><button class="btn" id="btn-admin-tickets" style="border-color: #fbbf24; color: #fbbf24;">+10 🎰</button>`;
      shop.querySelector('.game__panel').appendChild(adminBlock);
      document.getElementById('btn-admin-lvl').addEventListener('click', function() { if (!IS_ADMIN) return; for (let i = 0; i < 10; i++) { if (player.level >= 80) break; player.level++; player.maxHp += 20; player.atk += 5; player.nextXp = Math.floor(50 * Math.pow(1.12, player.level - 1)); } player.xp = 0; player.hp = getPlayerStats().maxHp; addLog(`🔧 [ADMIN] +10 уровней (теперь ${player.level} lvl)`, 'lvl'); markDirty(); updateAllUI(); });
      document.getElementById('btn-admin-gold').addEventListener('click', function() { if (!IS_ADMIN) return; player.gold += 10000; addLog(`🔧 [ADMIN] +10000 Золота`, 'lvl'); markDirty(); updateAllUI(); });
      document.getElementById('btn-admin-tickets').addEventListener('click', function() { if (!IS_ADMIN) return; const existing = player.inventory.find(i => i.name === 'Крутка Спирита'); if (existing) existing.count += 10; else player.inventory.push({ name: 'Крутка Спирита', count: 10 }); addLog(`🔧 [ADMIN] +10 круток`, 'lvl'); showToast('+10 круток', 'loot'); markDirty(); updateAllUI(); });
    }
  }

  els.forgeClassFilters.forEach(btn => btn.addEventListener('click', () => { els.forgeClassFilters.forEach(b => b.classList.remove('active')); btn.classList.add('active'); currentForgeClass = btn.dataset.filter; renderForge(); }));
  els.forgeSlotFilters.forEach(btn => btn.addEventListener('click', () => { els.forgeSlotFilters.forEach(b => b.classList.remove('active')); btn.classList.add('active'); currentForgeSlot = btn.dataset.slot; renderForge(); }));
  els.shopClassFilters.forEach(btn => btn.addEventListener('click', () => { els.shopClassFilters.forEach(b => b.classList.remove('active')); btn.classList.add('active'); currentShopClass = btn.dataset.shopFilter; renderShopGear(); }));
  els.shopTypeTabs.forEach(btn => btn.addEventListener('click', () => { els.shopTypeTabs.forEach(b => b.classList.remove('active')); btn.classList.add('active'); currentShopType = btn.dataset.type; renderShopGear(); }));

  const forgeClassGroup = document.getElementById('forge-class-filter');
  if (forgeClassGroup) {
    const craftBtn = document.createElement('button');
    craftBtn.className = 'btn forge-filter-btn';
    craftBtn.textContent = '✅ Можно скрафтить';
    craftBtn.id = 'btn-forge-craftable';
    craftBtn.addEventListener('click', () => {
      forgeOnlyCraftable = !forgeOnlyCraftable;
      craftBtn.classList.toggle('active', forgeOnlyCraftable);
      renderForge();
    });
    forgeClassGroup.appendChild(craftBtn);
  }

  function addSpirit(id) {
    const s = SPIRITS.find(x => x.id === id); if (!s) return;
    const copies = (player.spiritCopies[id] || 0) + 1; player.spiritCopies[id] = copies;
    if (copies === 1) {
      if (!player.spirits.includes(id)) player.spirits.push(id);
      addLog(`✨ Получен спирит: <b>${s.name}</b>!`, 'lvl'); showToast(`Новый спирит: ${s.name}`, 'loot');
    } else if (copies === 3) { addLog(`⭐ ${s.name} эволюционировал (Эво 1)!`, 'lvl'); showToast(`${s.name}: Эволюция 1!`, 'success'); }
    else if (copies === 8) { addLog(`🌟 ${s.name} эволюционировал (Эво 2)!`, 'lvl'); showToast(`${s.name}: Эволюция 2!`, 'success'); }
    else if (copies > 8) { player.gold += 50; addLog(`💰 Дубликат ${s.name} → +50 золота`, 'lvl'); showToast(`Дубликат → +50 💰`, 'loot'); }
    else { addLog(`📦 Копия ${s.name} (${copies}/8)`, ''); showToast(`Копия: ${s.name} (${copies}/8)`, 'success'); }
    markDirty();
  }

  function rollGacha(count) {
    const tickets = player.inventory.find(i => i.name === 'Крутка Спирита');
    if (!tickets || tickets.count < count) { showToast('Недостаточно круток!', 'error'); return; }
    tickets.count -= count;
    if (tickets.count <= 0) { const idx = player.inventory.indexOf(tickets); player.inventory.splice(idx, 1); }
    if (els.gachaAnimArea) els.gachaAnimArea.innerHTML = '';
    const results = [];
    for (let i = 0; i < count; i++) {
      const roll = Math.random();
      if (roll < 0.10) {
        const gachaPool = SPIRITS.filter(s => !s.id.startsWith('polechka_'));
        const randomSpirit = gachaPool[Math.floor(Math.random() * gachaPool.length)];
        addSpirit(randomSpirit.id); results.push({ type: 'spirit', icon: randomSpirit.emoji, name: randomSpirit.name });
      } else if (roll < 0.15) {
        const existing = player.inventory.find(i => i.name === 'Руда Бездны');
        if (existing) existing.count++; else player.inventory.push({ name: 'Руда Бездны', count: 1 });
        results.push({ type: 'ore', icon: '💎', name: 'Руда Бездны' });
      } else {
        const gold = 10 + Math.floor(Math.random() * 41); player.gold += gold; results.push({ type: 'gold', icon: '💰', name: `+${gold} золота` });
      }
    }
    if (els.gachaAnimArea) {
      results.forEach((r, i) => { setTimeout(() => { const span = document.createElement('span'); span.textContent = r.icon; span.title = r.name; els.gachaAnimArea.appendChild(span); }, i * 150); });
    }
    markDirty(); updateAllUI();
  }
  if (els.btnGacha1) els.btnGacha1.addEventListener('click', () => rollGacha(1));
  if (els.btnGacha10) els.btnGacha10.addEventListener('click', () => rollGacha(10));

  document.body.classList.remove('rpg-mode', 'in-forest', 'in-cave', 'in-castle', 'in-abyss');
  loadGame();
  els.screenHub.classList.add('active'); els.screenFight.classList.remove('active');

  setInterval(() => {
    updateDailyButton();
    updateClassBlock();
  }, 1000);
})();