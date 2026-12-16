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
    doctor: { hero: '🧙', weapon2: '🪶' },
    necromancer: { hero: '💀', weapon2: '📿' },
    rick: { hero: '🧪', weapon2: '🌀' },
    default: { hero: '🛡️', weapon2: '🛡️' }
  };

  const LOCATIONS = {
    forest: { name: 'Лес', req: 1, accent: '#4ade80', mult: 1, monsters: ['Волк', 'Паук', 'Леший'] },
    cave: { name: 'Пещера', req: 5, accent: '#a78bfa', mult: 1.1, monsters: ['Летучая мышь', 'Скелет', 'Тролль'] },
    castle: { name: 'Замок', req: 10, accent: '#ff7a7a', mult: 1.2, monsters: ['Рыцарь', 'Орк', 'Дракон'] },
    abyss: { name: 'Руины Бездны', req: 20, accent: '#8b5cf6', mult: 1.3, monsters: ['Призрак', 'Мутант', 'Древний голем'] },
    anomaly: { name: 'Аномалия Бездны', req: 80, accent: '#ff4d4d', mult: 2.5, monsters: ['Тень Рика', 'Мутант Бездны', 'Древо Хаоса'] }
  };

  const LOC_BTN_LABELS = {
    forest: '🌲 В Лес',
    cave: '🦇 В Пещеру',
    castle: '🏰 В Замок',
    abyss: '🌀 Руины Бездны',
    anomaly: '🌌 Аномалия Бездны'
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
    'Древний голем': { hp: 350, atk: 55, xp: 250, gold: 200, emoji: '🗿', loot: ['Обломок Бездны'] },
    'Тень Рика': { hp: 600, atk: 90, xp: 500, gold: 300, emoji: '🌀', loot: ['Деталь пушки', 'Пыль Древних'] },
    'Мутант Бездны': { hp: 700, atk: 100, xp: 550, gold: 350, emoji: '👾', loot: ['Деталь пушки', 'Обломок Бездны'] },
    'Древо Хаоса': { hp: 800, atk: 110, xp: 600, gold: 400, emoji: '🌳', loot: ['Деталь пушки', 'Кусок Мифа'] }
  };

  const BOSS_STATS = {
    forest: { name: 'Волк-Альфа', emoji: '🐺', hp: 500, atk: 30, xp: 300, gold: 200, loot: ['Пыль Древних', 'Шкура'] },
    cave: { name: 'Король Скелетов', emoji: '💀', hp: 800, atk: 50, xp: 500, gold: 350, loot: ['Пыль Древних', 'Кость'] },
    castle: { name: 'Древний Дракон', emoji: '🐉', hp: 1500, atk: 80, xp: 1000, gold: 600, loot: ['Пыль Древних', 'Чешуя'] },
    abyss: { name: 'Владыка Бездны', emoji: '👑', hp: 3000, atk: 120, xp: 2000, gold: 1200, loot: ['Пыль Древних', 'Обломок Бездны'] },
    anomaly: { name: 'Разлом Бездны', emoji: '🌌', hp: 6000, atk: 200, xp: 5000, gold: 2000, loot: ['Деталь пушки', 'Пыль Древних', 'Кусок Мифа'] }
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
    'Кусок Мифа': { price: 200, type: 'craft' },
    'Ключ Босса': { price: 0, type: 'valuable' },
    'Деталь пушки': { price: 0, type: 'quest' },
    'Зелье воскрешения спирита': { price: 150, type: 'valuable' }
  };

  const POTIONS = [
    { id: 'p_50', name: 'Малое зелье', heal: 50, price: 20, req: 1 },
    { id: 'p_150', name: 'Среднее зелье', heal: 150, price: 60, req: 10 },
    { id: 'p_400', name: 'Большое зелье', heal: 400, price: 150, req: 20 },
    { id: 'p_1000', name: 'Эликсир', heal: 1000, price: 500, req: 30 },
    { id: 'p_full', name: 'Зелье Бездны', heal: 99999, price: 2000, req: 50 },
    { id: 'p_revive', name: 'Зелье воскрешения спирита', heal: 0, price: 150, req: 20, isRevive: true }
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
    abyss: { name: 'Бездна', class: 'all', 2: 'crit', 4: 'atk' },
    citadel: { name: 'Цитадель', class: 'rick', 2: 'atk', 4: 'crit' }
  };

  const SET_BASE_NAMES = {
    wolf: { weapon1: 'Клык волка', weapon2: 'Коготь волка', helmet: 'Морда альфы', shoulders: 'Шкура на плечах', armor: 'Шкура вожака', bracers: 'Лапы волка', pants: 'Поножи стаи', amulet: 'Око стаи', ring1: 'Клык-кольцо' },
    stone: { weapon1: 'Каменный молот', weapon2: 'Каменный щит', helmet: 'Каменный шлем', shoulders: 'Каменные наплечники', armor: 'Каменная броня', bracers: 'Каменные наручи', pants: 'Каменные поножи', amulet: 'Каменный амулет', ring1: 'Каменное кольцо' },
    wind: { weapon1: 'Ветряной клинок', weapon2: 'Ветряной щит', helmet: 'Ветряной шлем', shoulders: 'Ветряные наплечники', armor: 'Ветряная броня', bracers: 'Ветряные наручи', pants: 'Ветряные поножи', amulet: 'Ветряной амулет', ring1: 'Ветряное кольцо' },
    flame: { weapon1: 'Пламенный меч', weapon2: 'Пламенный щит', helmet: 'Пламенный шлем', shoulders: 'Пламенные наплечники', armor: 'Пламенная броня', bracers: 'Пламенные наручи', pants: 'Пламенные поножи', amulet: 'Пламенный амулет', ring1: 'Пламенное кольцо' },
    life: { weapon1: 'Посох жизни', weapon2: 'Щит жизни', helmet: 'Шлем жизни', shoulders: 'Наплечники жизни', armor: 'Броня жизни', bracers: 'Наручи жизни', pants: 'Поножи жизни', amulet: 'Амулет жизни', ring1: 'Кольцо жизни' },
    shadow: { weapon1: 'Клинок тени', weapon2: 'Щит тени', helmet: 'Шлем тени', shoulders: 'Наплечники тени', armor: 'Броня тени', bracers: 'Наручи тени', pants: 'Поножи тени', amulet: 'Амулет тени', ring1: 'Кольцо тени' },
    abyss: { weapon1: 'Клинок Бездны', weapon2: 'Щит Бездны', helmet: 'Шлем Бездны', shoulders: 'Наплечники Бездны', armor: 'Броня Бездны', bracers: 'Наручи Бездны', pants: 'Поножи Бездны', amulet: 'Амулет Бездны', ring1: 'Кольцо Бездны' },
    citadel: { weapon1: 'Портальная пушка', weapon2: 'Портальный щит', helmet: 'Очки Рика', shoulders: 'Лабораторный халат', armor: 'Халат учёного', bracers: 'Наручи Цитадели', pants: 'Кроссовки Рика', amulet: 'Фляга с флюидом', ring1: 'Кольцо портала' }
  };

  const RARITY_PREFIX = {
    green: 'Потрёпанный',
    blue: 'Крепкий',
    purple: 'Закалённый',
    yellow: 'Древний',
    red: 'Бездонный'
  };

  const SLOTS = ['weapon1', 'weapon2', 'helmet', 'shoulders', 'armor', 'bracers', 'pants', 'amulet', 'ring1'];
  const SLOT_NAMES = {
    weapon1: 'Оружие 1', weapon2: 'Оружие 2', helmet: 'Шлем', shoulders: 'Наплечники',
    armor: 'Броня', bracers: 'Наручи', pants: 'Поножи', amulet: 'Амулет', ring1: 'Кольцо'
  };
  const SLOT_ICONS = {
    weapon1: '⚔️', weapon2: '🛡️', helmet: '⛑️', shoulders: '🦺',
    armor: '🥋', bracers: '💪', pants: '🦵', amulet: '📿', ring1: '💍'
  };

  const SHOP_TYPES = {
    weapon: ['weapon1', 'weapon2'],
    armor: ['helmet', 'shoulders', 'armor', 'bracers', 'pants'],
    accessory: ['amulet', 'ring1']
  };

  const SPIRIT_GEAR_SLOTS = ['amulet', 'armor'];
  const SPIRIT_GEAR_ICONS = { amulet: '📿', armor: '🛡️' };
  const SPIRIT_GEAR_NAMES = { amulet: 'Амулет спирита', armor: 'Броня спирита' };

  const SPIRIT_ITEMS = [
    { id: 'sg_atk', name: 'Ошейник силы', slot: 'amulet', icon: '📿', price: 500, bonus: { atk: 15, hp: 0, def: 0, crit: 0, dodge: 0, critPower: 0 } },
    { id: 'sg_crit', name: 'Ошейник мудрости', slot: 'amulet', icon: '📿', price: 500, bonus: { atk: 0, hp: 0, def: 0, crit: 0.05, dodge: 0, critPower: 0 } },
    { id: 'sg_hp', name: 'Амулет воды', slot: 'amulet', icon: '📿', price: 500, bonus: { atk: 0, hp: 40, def: 0, crit: 0, dodge: 0, critPower: 0 } },
    { id: 'sg_def', name: 'Броня спирита', slot: 'armor', icon: '🛡️', price: 500, bonus: { atk: 0, hp: 30, def: 10, crit: 0, dodge: 0, critPower: 0 } },
    { id: 'sg_dodge', name: 'Плащ спирита', slot: 'armor', icon: '🛡️', price: 500, bonus: { atk: 0, hp: 20, def: 0, crit: 0, dodge: 0.08, critPower: 0 } },
    { id: 'sg_critp', name: 'Талисман ярости', slot: 'amulet', icon: '📿', price: 500, bonus: { atk: 0, hp: 0, def: 0, crit: 0.02, dodge: 0, critPower: 0.1 } }
  ];

  function getCraftCost(rarId) {
    const m = 1.25;
    if (rarId === 'green') return { gold: Math.ceil(50 * m), resources: [{ name: 'Клык', count: Math.ceil(3 * m) }] };
    if (rarId === 'blue') return { gold: Math.ceil(200 * m), resources: [{ name: 'Сталь', count: Math.ceil(3 * m) }] };
    if (rarId === 'purple') return { gold: Math.ceil(600 * m), resources: [{ name: 'Чешуя', count: Math.ceil(3 * m) }] };
    if (rarId === 'yellow') return { gold: Math.ceil(1500 * m), resources: [{ name: 'Коготь', count: Math.ceil(3 * m) }] };
    if (rarId === 'red') return { gold: Math.ceil(5000 * m), resources: [{ name: 'Кусок Мифа', count: Math.ceil(1 * m) }, { name: 'Обломок Бездны', count: Math.ceil(3 * m) }] };
    return { gold: 0, resources: [] };
  }

  const GENERATED_ITEMS = [];
  Object.keys(SETS).forEach(function (setId) {
    const set = SETS[setId];
    Object.keys(RARITIES).forEach(function (rarId) {
      const rar = RARITIES[rarId];
      SLOTS.forEach(function (slot) {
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
          id: setId + '_' + slot + '_' + rarId,
          name: RARITY_PREFIX[rarId] + ' ' + SET_BASE_NAMES[setId][slot],
          slot: slot, setId: setId, class: set.class, rarity: rarId,
          icon: SLOT_ICONS[slot], reqLvl: rar.req, price: rar.req * 50,
          bonus: bonus, craftCost: getCraftCost(rarId)
        });
      });
    });
  });

  const CLASSES = {
    warrior: { name: 'Воин', icon: '⚔️', desc: '+50% DEF, +20% HP', ability: 'block', cooldown: 3, caster: false },
    assassin: { name: 'Убийца', icon: '🗡️', desc: '+10% крит, x1.75 урон', ability: 'shadow', cooldown: 4, caster: false },
    mage: { name: 'Маг', icon: '🔮', desc: '+30% ATK, -20% HP', ability: 'ignore', cooldown: 3, caster: true },
    hunter: { name: 'Охотник', icon: '🏹', desc: '+15% уклон, +10% крит', ability: 'double', cooldown: 4, caster: false },
    doctor: { name: 'Шаман', icon: '🧙', desc: '+5% реген, хил от ATK', ability: 'heal', cooldown: 2, caster: true },
    necromancer: { name: 'Некромант', icon: '💀', desc: 'Мобы -10% ATK, крит', ability: 'curse', cooldown: 5, caster: true },
    rick: { name: 'Учёный Рик', icon: '🧪', desc: 'Игнор 30% DEF, +10% получаемого урона', ability: 'portal', ability2: 'freeze', cooldown: 3, cooldown2: 6, caster: true }
  };

  const ABILITY_LABELS = {
    block: '🛡️ Блок', shadow: '💨 Тень', ignore: '🔥 Игнор', double: '🎯 Двойной',
    heal: '💚 Лечение', curse: '☠️ Проклятие', portal: '🌀 Портал', freeze: '❄️ Заморозка'
  };

  const ABILITY_MANA_COST = {
    block: 0, shadow: 0, ignore: 15, double: 0, heal: 15, curse: 20, portal: 20, freeze: 30
  };

  const SPIRITS = [
    { id: 'fire', name: 'Игнис', emoji: '🔥', desc: '+5 ATK, +2% крит', bonus: { atk: 5, hp: 0, def: 0, crit: 0.02, dodge: 0, critPower: 0.05 } },
    { id: 'water', name: 'Аква', emoji: '💧', desc: '+20 HP, +2 DEF', bonus: { atk: 0, hp: 20, def: 2, crit: 0, dodge: 0, critPower: 0 } },
    { id: 'earth', name: 'Терра', emoji: '🪨', desc: '+10 HP, +5 DEF', bonus: { atk: 0, hp: 10, def: 5, crit: 0, dodge: 0, critPower: 0 } },
    { id: 'air', name: 'Вентус', emoji: '🌪️', desc: '+5% крит, +5% уклон', bonus: { atk: 0, hp: 0, def: 0, crit: 0.05, dodge: 0.05, critPower: 0 } },
    { id: 'polechka_young', name: 'Полечка (Юная)', emoji: '🐈', desc: '+5 ATK, +2% Крит', bonus: { atk: 5, hp: 0, def: 0, crit: 0.02, dodge: 0, critPower: 0 } },
    { id: 'polechka_adult', name: 'Полечка (Хищница)', emoji: '🐈‍⬛', desc: '+15 ATK, +10% Крит', bonus: { atk: 15, hp: 0, def: 0, crit: 0.1, dodge: 0, critPower: 0 } },
    { id: 'polechka_legend', name: 'Полечка (Легенда)', emoji: '🐈‍⬛✨', desc: '+30 ATK, +15% Крит', bonus: { atk: 30, hp: 0, def: 0, crit: 0.15, dodge: 0, critPower: 0 } },
    { id: 'morty', name: 'Морти', emoji: '👦', desc: 'Синергия с Риком', bonus: { atk: 0, hp: 10, def: 0, crit: 0.05, dodge: 0, critPower: 0 } }
  ];

  const BADGES = [
    { id: 'b_fire', name: 'Огонь', icon: '🔥' },
    { id: 'b_water', name: 'Вода', icon: '💧' },
    { id: 'b_earth', name: 'Земля', icon: '🪨' },
    { id: 'b_air', name: 'Ветер', icon: '🌪️' }
  ];

  let player = {
    level: 1, hp: 100, maxHp: 100, atk: 10, xp: 0, nextXp: 50, gold: 0, mana: 0,
    paragon: 0, paragonXp: 0,
    location: 'village', class: null, classChangedAt: 0,
    inventory: [], spirits: [], activeSpirits: [], spiritCopies: {},
    spiritGear: {}, spiritHp: {}, spiritCooldowns: {},
    equipped: {
      weapon1: null, weapon2: null, helmet: null, shoulders: null,
      armor: null, bracers: null, pants: null, amulet: null, ring1: null
    },
    durability: {},
    lastDaily: 0, activeBadges: [], polechkaKills: 0, mortyTrauma: 0, rickParts: 0,
    restTimer: 0, restEnd: 0, sharpened: {}, bossCooldowns: {},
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
  let sharpListModalEl = null;
  let itemMenuTarget = null;
  let fledThisMonster = false;

  let activeBuffs = { block: 0, shadow: false, ignore: false, double: false, curse: 0, freeze: 0 };
  let cooldowns = { block: 0, shadow: 0, ignore: 0, double: 0, heal: 0, curse: 0, portal: 0, freeze: 0 };

  let currentForgeClass = 'all';
  let currentForgeSlot = 'all';
  let currentShopClass = 'all';
  let currentShopType = 'weapon';
  let currentBagTab = 'gear';
  let sharpeningItemId = null;

  const els = {
    screenHub: document.getElementById('screen-hub'),
    screenFight: document.getElementById('screen-fight'),
    sbHpBar: document.getElementById('sb-hp-bar'),
    sbHp: document.getElementById('sb-hp'),
    sbXpBar: document.getElementById('sb-xp-bar'),
    sbXp: document.getElementById('sb-xp'),
    topLvl: document.getElementById('top-lvl'),
    topGold: document.getElementById('top-gold'),
    topTickets: document.getElementById('top-tickets'),
    topParagon: document.getElementById('top-paragon'),
    btnDaily: document.getElementById('btn-daily'),
    btnRest: document.getElementById('btn-rest'),
    btnSettings: document.getElementById('btn-settings'),
    pName: document.getElementById('p-name'),
    fightAvatar: document.getElementById('p-avatar'),
    pHpBar: document.getElementById('p-hp-bar'),
    pHp: document.getElementById('p-hp'),
    pMaxHp: document.getElementById('p-maxhp'),
    pAtk: document.getElementById('p-atk'),
    pDef: document.getElementById('p-def'),
    pCrit: document.getElementById('p-crit'),
    pDodge: document.getElementById('p-dodge'),
    pCritPower: document.getElementById('p-critpower'),
    pClassName: document.getElementById('p-class-mini'),
    activeSpiritsContainer: document.getElementById('active-spirits-container'),
    pManaWrap: document.getElementById('p-mana-wrap'),
    pManaBar: document.getElementById('p-mana-bar'),
    pManaText: document.getElementById('p-mana-text'),
    pMana: document.getElementById('p-mana'),
    pMaxMana: document.getElementById('p-maxmana'),
    mCard: document.getElementById('monster-card'),
    mAvatar: document.getElementById('m-avatar'),
    mName: document.getElementById('m-name'),
    mHpBar: document.getElementById('m-hp-bar'),
    mHp: document.getElementById('m-hp'),
    mMaxHp: document.getElementById('m-maxhp'),
    mAtk: document.getElementById('m-atk'),
    mReward: document.getElementById('m-reward'),
    log: document.getElementById('rpg-log'),
    btnAttack: document.getElementById('btn-attack'),
    btnRun: document.getElementById('btn-run'),
    btnPotion: document.getElementById('btn-potion'),
    btnPotionCount: document.getElementById('btn-potion-count'),
    btnAuto: document.getElementById('btn-auto'),
    btnBagFight: document.getElementById('btn-bag-fight'),
    btnFlee: document.getElementById('btn-flee'),
    classAbilities: document.getElementById('class-abilities'),
    fightLocation: document.getElementById('fight-location'),
    tabBtns: document.querySelectorAll('.rpg-tab'),
    panels: document.querySelectorAll('.rpg-panel'),
    forgeList: document.getElementById('forge-list'),
    shopGearList: document.getElementById('shop-gear-list'),
    shopPotionsList: document.getElementById('shop-potions-list'),
    bagList: document.getElementById('bag-list'),
    spiritsList: document.getElementById('spirits-list'),
    spiritSlotsInfo: document.getElementById('spirit-slots-info'),
    equipSlots: document.getElementById('equip-slots'),
    lootModal: document.getElementById('loot-modal'),
    lootDisplay: document.getElementById('loot-item-display'),
    btnLootTake: document.getElementById('btn-loot-take'),
    btnLootSkip: document.getElementById('btn-loot-skip'),
    potionModal: document.getElementById('potion-modal'),
    potionList: document.getElementById('potion-list'),
    btnPotionCancel: document.getElementById('btn-potion-cancel'),
    gachaTicketsCount: document.getElementById('gacha-tickets-count'),
    btnGacha1: document.getElementById('btn-gacha-1'),
    btnGacha10: document.getElementById('btn-gacha-10'),
    gachaAnimArea: document.getElementById('gacha-anim-area'),
    classModal: document.getElementById('class-modal'),
    classListEl: document.getElementById('class-list'),
    btnClassCancel: document.getElementById('btn-class-cancel'),
    btnChooseClass: document.getElementById('btn-choose-class'),
    btnChangeClass: document.getElementById('btn-change-class'),
    classCurrentLabel: document.getElementById('class-current-label'),
    spiritModal: document.getElementById('spirit-modal'),
    spiritPickList: document.getElementById('spirit-pick-list'),
    btnSpiritCancel: document.getElementById('btn-spirit-cancel'),
    forgeClassFilters: document.querySelectorAll('#forge-class-filter .forge-filter-btn'),
    forgeSlotFilters: document.querySelectorAll('#forge-slot-filter .forge-filter-btn'),
    shopClassFilters: document.querySelectorAll('#shop-class-filter .shop-filter-btn'),
    shopTypeTabs: document.querySelectorAll('.shop-type-tab'),
    bagTabBtns: document.querySelectorAll('.bag-tab-btn'),
    sharpModal: document.getElementById('sharp-modal'),
    sharpItemName: document.getElementById('sharp-item-name'),
    sharpCurrent: document.getElementById('sharp-current'),
    sharpCost: document.getElementById('sharp-cost'),
    sharpDust: document.getElementById('sharp-dust'),
    btnSharpDo: document.getElementById('btn-sharp-do'),
    btnSharpCancel: document.getElementById('btn-sharp-cancel'),
    btnSummonBoss: document.getElementById('btn-summon-boss'),
    bossKeysCount: document.getElementById('boss-keys-count'),
    bossWinModal: document.getElementById('boss-win-modal'),
    bossWinName: document.getElementById('boss-win-name'),
    bossWinLoot: document.getElementById('boss-win-loot'),
    btnBossClose: document.getElementById('btn-boss-close'),
    btnSellAllResources: document.getElementById('btn-sell-all-resources'),
    bagSort: document.getElementById('bag-sort'),
    buffsContainer: document.getElementById('buffs-container'),
    settingsModal: document.getElementById('settings-modal'),
    btnSettingsClose: document.getElementById('btn-settings-close'),
    setAutosell: document.getElementById('set-autosell'),
    setAutoloot: document.getElementById('set-autoloot'),
    setCompactlog: document.getElementById('set-compactlog'),
    setAutopotion: document.getElementById('set-autopotion'),
    setAutopotionThreshold: document.getElementById('set-autopotion-threshold'),
    saveExport: document.getElementById('save-export'),
    btnCopySave: document.getElementById('btn-copy-save'),
    btnImportSaveOpen: document.getElementById('btn-import-save-open'),
    importSaveBlock: document.getElementById('import-save-block'),
    saveImport: document.getElementById('save-import'),
    btnImportSave: document.getElementById('btn-import-save'),
    btnResetSave: document.getElementById('btn-reset-save'),
    sellModal: document.getElementById('sell-modal'),
    sellItemName: document.getElementById('sell-item-name'),
    sellItemPrice: document.getElementById('sell-item-price'),
    sellQtyMinus: document.getElementById('sell-qty-minus'),
    sellQtyInput: document.getElementById('sell-qty-input'),
    sellQtyPlus: document.getElementById('sell-qty-plus'),
    sellQtyMax: document.getElementById('sell-qty-max'),
    sellTotal: document.getElementById('sell-total'),
    btnSellConfirm: document.getElementById('btn-sell-confirm'),
    btnSellCancel: document.getElementById('btn-sell-cancel'),
    buyPotionModal: document.getElementById('buy-potion-modal'),
    buyPotionName: document.getElementById('buy-potion-name'),
    buyPotionPrice: document.getElementById('buy-potion-price'),
    buyQtyMinus: document.getElementById('buy-qty-minus'),
    buyQtyInput: document.getElementById('buy-qty-input'),
    buyQtyPlus: document.getElementById('buy-qty-plus'),
    buyQtyMax: document.getElementById('buy-qty-max'),
    buyTotal: document.getElementById('buy-total'),
    btnBuyConfirm: document.getElementById('btn-buy-confirm'),
    btnBuyCancel: document.getElementById('btn-buy-cancel'),
    itemMenuModal: document.getElementById('item-menu-modal'),
    itemMenuName: document.getElementById('item-menu-name'),
    btnItemSharp: document.getElementById('btn-item-sharp'),
    btnItemRepair: document.getElementById('btn-item-repair'),
    btnItemUnequip: document.getElementById('btn-item-unequip'),
    btnItemDiscard: document.getElementById('btn-item-discard'),
    btnItemCancel: document.getElementById('btn-item-cancel'),
    bagFightModal: document.getElementById('bag-fight-modal'),
    bagFightContent: document.getElementById('bag-fight-content'),
    btnBagFightClose: document.getElementById('btn-bag-fight-close'),
    spiritReviveModal: document.getElementById('spirit-revive-modal'),
    spiritReviveText: document.getElementById('spirit-revive-text'),
    btnSpiritRevive: document.getElementById('btn-spirit-revive'),
    btnSpiritNoRevive: document.getElementById('btn-spirit-no-revive'),
    btnAnomaly: document.getElementById('btn-anomaly')
  };

  if (!els.btnAttack) return;

  function saveGame() {
    if (!dirty) return;
    localStorage.setItem(SAVE_KEY, JSON.stringify({ player: player }));
    dirty = false;
  }

  function markDirty() {
    dirty = true;
  }

  function formatHMS(ms) {
    const t = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = t % 60;
    return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function maxManaForPlayer() {
    if (!player.class) return 0;
    const c = CLASSES[player.class];
    if (!c || !c.caster) return 0;
    return 50 + player.level * 5;
  }

  function getDurability(id) {
    return player.durability[id] === undefined ? 100 : player.durability[id];
  }

  function setDurability(id, v) {
    player.durability[id] = Math.max(0, Math.min(100, v));
  }

  function getSpiritMultiplier(id) {
    if (id === 'morty') return 1;
    const c = player.spiritCopies[id] || 0;
    if (c >= 8) return 2;
    if (c >= 3) return 1.5;
    return 1;
  }

  function getSharpLevel(id) { return player.sharpened[id] || 0; }
  function getSharpMultiplier(id) { return 1 + getSharpLevel(id) * 0.05; }
  function getSharpCost(lvl) { return 10 * (lvl + 1); }

  function getSpiritGearBonus(spiritId) {
    const b = { atk: 0, hp: 0, def: 0, crit: 0, dodge: 0, critPower: 0 };
    const g = player.spiritGear[spiritId];
    if (!g) return b;
    Object.values(g).forEach(function (id) {
      const it = SPIRIT_ITEMS.find(function (x) { return x.id === id; });
      if (it) {
        b.atk += it.bonus.atk;
        b.hp += it.bonus.hp;
        b.def += it.bonus.def;
        b.crit += it.bonus.crit;
        b.dodge += it.bonus.dodge;
        b.critPower += it.bonus.critPower;
      }
    });
    return b;
  }

  function isSpiritOnCooldown(id) {
    return (player.spiritCooldowns[id] || 0) > Date.now();
  }

  function getSpiritHpMax(id) {
    if (id === 'morty') return 100;
    return 100;
  }

  function getPlayerStats() {
    let atk = player.atk;
    let maxHp = player.maxHp;
    let defense = 0;
    let crit = 0.05;
    let dodge = 0.05;
    let critPower = 0;
    const setCounts = {};

    if (player.activeSpirits) {
      player.activeSpirits.forEach(function (sId) {
        const s = SPIRITS.find(function (x) { return x.id === sId; });
        if (s && s.bonus && !isSpiritOnCooldown(sId)) {
          const m = getSpiritMultiplier(sId);
          atk += s.bonus.atk * m;
          maxHp += s.bonus.hp * m;
          defense += s.bonus.def * m;
          crit += s.bonus.crit * m;
          dodge += s.bonus.dodge * m;
          critPower += (s.bonus.critPower || 0) * m;
          const sg = getSpiritGearBonus(sId);
          atk += sg.atk;
          maxHp += sg.hp;
          defense += sg.def;
          crit += sg.crit;
          dodge += sg.dodge;
          critPower += sg.critPower;
        }
      });
    }

    if (player.class === 'rick' && player.activeSpirits.includes('morty') && !isSpiritOnCooldown('morty')) {
      atk = Math.floor(atk * 1.25);
    }

    Object.values(player.equipped).forEach(function (id) {
      if (!id) return;
      const item = GENERATED_ITEMS.find(function (x) { return x.id === id; });
      if (item) {
        const sharpMult = getSharpMultiplier(id);
        const dur = getDurability(id);
        const durMult = dur <= 0 ? 0 : 1;
        atk += Math.floor((item.bonus.atk || 0) * sharpMult * durMult);
        maxHp += Math.floor((item.bonus.hp || 0) * sharpMult * durMult);
        defense += Math.floor((item.bonus.def || 0) * sharpMult * durMult);
        crit += (item.bonus.crit || 0) * durMult;
        dodge += (item.bonus.dodge || 0) * durMult;
        critPower += (item.bonus.critPower || 0) * durMult;
        if (item.setId) setCounts[item.setId] = (setCounts[item.setId] || 0) + 1;
      }
    });

    Object.keys(setCounts).forEach(function (setId) {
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

    if (player.paragon > 0) {
      atk = Math.floor(atk * (1 + player.paragon * 0.01));
      maxHp = Math.floor(maxHp * (1 + player.paragon * 0.01));
      defense = Math.floor(defense * (1 + player.paragon * 0.01));
      crit += player.paragon * 0.001;
    }

    defense += player.level;

    if (player.class === 'warrior') { defense = Math.floor(defense * 1.5); maxHp = Math.floor(maxHp * 1.2); }
    if (player.class === 'assassin') crit += 0.1;
    if (player.class === 'mage') { atk = Math.floor(atk * 1.3); maxHp = Math.floor(maxHp * 0.8); }
    if (player.class === 'hunter') { dodge += 0.15; crit += 0.1; }
    if (player.class === 'necromancer') crit += 0.1;
    if (player.class === 'rick') { defense = Math.floor(defense * 0.9); }

    let finalCrit = crit;
    let overflow = 0;
    if (finalCrit > 0.8) { overflow = finalCrit - 0.8; finalCrit = 0.8; }
    if (overflow > 0) {
      const conv = Math.floor(overflow * 100 * 5);
      if (player.class === 'warrior') defense += conv;
      else atk += conv;
    }

    dodge = Math.min(1, dodge) * 0.5;

    return { atk: atk, maxHp: maxHp, defense: defense, crit: finalCrit, dodge: dodge, critPower: critPower };
  }

  function getCritMultiplier(stats) {
    return 1.5 * (1 + (stats.critPower || 0));
  }

  function getSpiritSlots() {
    if (player.level >= 40) return 4;
    if (player.level >= 30) return 3;
    if (player.level >= 20) return 2;
    return 1;
  }

  function checkLevelUp() {
    while (player.level < 80 && player.xp >= player.nextXp) {
      player.xp -= player.nextXp;
      player.level++;
      player.maxHp += 20;
      player.atk += 5;
      player.nextXp = Math.floor(50 * Math.pow(1.12, player.level - 1));
      addLog('🎉 Уровень ' + player.level + '!', 'lvl');
      showToast('Уровень ' + player.level + '!', 'success');
    }
    if (player.level >= 80) {
      if (player.level > 80) {
        player.xp = 0;
        player.nextXp = Infinity;
      } else {
        player.nextXp = 10000;
      }
    }
    if (player.level >= 80 && player.xp >= player.nextXp) {
      player.xp -= player.nextXp;
      if (player.paragon < 20) {
        player.paragon++;
        player.nextXp = 10000;
        addLog('✨ Парагон ' + player.paragon + '!', 'lvl');
        showToast('Парагон ' + player.paragon + '!', 'success');
      } else {
        player.xp = 0;
        player.nextXp = Infinity;
      }
    }
    const st = getPlayerStats();
    player.hp = st.maxHp;
    player.mana = maxManaForPlayer();
    markDirty();
  }

  function getPotionCount() {
    let c = 0;
    POTIONS.forEach(function (p) {
      if (p.isRevive) return;
      const inv = player.inventory.find(function (i) { return i.name === p.name; });
      if (inv) c += inv.count;
    });
    return c;
  }

  function getBossKeysCount() {
    const it = player.inventory.find(function (i) { return i.name === 'Ключ Босса'; });
    return it ? it.count : 0;
  }

  function getGachaTicketsCount() {
    const it = player.inventory.find(function (i) { return i.name === 'Крутка Спирита'; });
    return it ? it.count : 0;
  }

  function updateDailyButton() {
    if (!els.btnDaily) return;
    const now = Date.now();
    const cd = 86400000;
    const left = cd - (now - player.lastDaily);
    if (left > 0) {
      els.btnDaily.disabled = true;
      els.btnDaily.style.opacity = '0.5';
      els.btnDaily.textContent = '🎁 Через ' + formatHMS(left);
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
        els.classCurrentLabel.textContent = c.icon + ' ' + c.name;
      } else {
        els.classCurrentLabel.textContent = 'Класс не выбран';
      }
    }
    if (els.btnChooseClass) {
      els.btnChooseClass.style.display = (!player.class && player.level >= 10) ? 'inline-flex' : 'none';
    }
    if (els.btnChangeClass) {
      if (player.class) {
        els.btnChangeClass.style.display = 'inline-flex';
        const now = Date.now();
        const day = 86400000;
        const left = day - (now - player.classChangedAt);
        if (left > 0 && !IS_ADMIN) {
          els.btnChangeClass.disabled = true;
          els.btnChangeClass.textContent = '🔄 Через ' + formatHMS(left);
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
    document.querySelectorAll('.hub-loc-btn').forEach(function (btn) {
      const locId = btn.dataset.loc;
      const loc = LOCATIONS[locId];
      if (!loc) return;
      const locked = player.level < loc.req;
      btn.classList.toggle('locked', locked);
      btn.disabled = locked;
      const base = LOC_BTN_LABELS[locId] || loc.name;
      btn.innerHTML = locked ? base + '<span class="loc-req">🔒 нужен ' + loc.req + ' ур.</span>' : base;
    });
    if (els.btnAnomaly) {
      els.btnAnomaly.style.display = player.level >= 80 ? 'inline-flex' : 'none';
    }
  }

  function renderBuffs() {
    if (!els.buffsContainer) return;
    const items = [];
    if (activeBuffs.block > 0) items.push('🛡️ Блок');
    if (activeBuffs.shadow) items.push('💨 Тень');
    if (activeBuffs.ignore) items.push('🔥 Игнор');
    if (activeBuffs.double) items.push('🎯 Двойной');
    if (activeBuffs.curse > 0) items.push('☠️ Проклятие (' + activeBuffs.curse + ')');
    if (activeBuffs.freeze > 0) items.push('❄️ Заморозка (' + activeBuffs.freeze + ')');
    els.buffsContainer.innerHTML = items.map(function (t) {
      return '<span class="buff-icon">' + t + '</span>';
    }).join('');
  }

  function renderSpiritHpBar() {
    const el = document.getElementById('spirit-hp-list');
    if (!el) return;
    let html = '';
    player.activeSpirits.forEach(function (sId) {
      const s = SPIRITS.find(function (x) { return x.id === sId; });
      if (!s) return;
      const max = getSpiritHpMax(sId);
      let cur = player.spiritHp[sId];
      if (cur === undefined) cur = max;
      const pct = Math.max(0, Math.min(100, (cur / max) * 100));
      const dead = isSpiritOnCooldown(sId) || cur <= 0;
      html += '<div class="spirit-hp-row ' + (dead ? 'is-dead' : '') + '"><span class="spirit-hp-emoji">' + s.emoji + '</span><div class="spirit-hp-bar-bg"><div class="spirit-hp-bar-fill" style="width:' + pct + '%"></div></div></div>';
    });
    el.innerHTML = html;
  }

    function loadGame() {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      try {
        const d = JSON.parse(saved);
        if (d.player) player = Object.assign({}, player, d.player);
      } catch (e) {}
    }
    if (!player.activeSpirits) player.activeSpirits = [];
    if (!player.activeBadges) player.activeBadges = [];
    if (!player.spiritCopies) player.spiritCopies = {};
    if (!player.spiritGear) player.spiritGear = {};
    if (!player.spiritHp) player.spiritHp = {};
    if (!player.spiritCooldowns) player.spiritCooldowns = {};
    if (!player.durability) player.durability = {};
    if (!player.equipped) player.equipped = { weapon1: null, weapon2: null, helmet: null, shoulders: null, armor: null, bracers: null, pants: null, amulet: null, ring1: null };
    if (player.equipped.ring2 !== undefined) delete player.equipped.ring2;
    if (player.polechkaKills === undefined) player.polechkaKills = 0;
    if (player.mortyTrauma === undefined) player.mortyTrauma = 0;
    if (player.rickParts === undefined) player.rickParts = 0;
    if (player.paragon === undefined) player.paragon = 0;
    if (player.paragonXp === undefined) player.paragonXp = 0;
    if (player.restTimer === undefined) player.restTimer = 0;
    if (player.restEnd === undefined) player.restEnd = 0;
    if (!player.sharpened) player.sharpened = {};
    if (!player.bossCooldowns) player.bossCooldowns = {};
    if (!player.settings) player.settings = { autoSell: false, autoLoot: true, compactLog: false, autoPotion: false, autoPotionThreshold: 30 };
    if (player.settings.autoLoot === undefined) player.settings.autoLoot = true;
    if (player.settings.autoPotion === undefined) player.settings.autoPotion = false;
    if (player.settings.autoPotionThreshold === undefined) player.settings.autoPotionThreshold = 30;
    if (player.mana === undefined) player.mana = maxManaForPlayer();
    if (player.inventory) {
      player.inventory = player.inventory.filter(function (it) {
        if (POTIONS.find(function (p) { return p.name === it.name; })) return true;
        if (LOOT_INFO[it.name] !== undefined) return true;
        if (it.name === 'Крутка Спирита') return true;
        if (SPIRIT_ITEMS.find(function (g) { return g.id === it.name; })) return true;
        return !!GENERATED_ITEMS.find(function (g) { return g.id === it.name; });
      });
    }
    const now = Date.now();
    if (player.activeBadges) {
      player.activeBadges = player.activeBadges.filter(function (b) { return b.expire > now; });
    }
    if (!LOCATIONS[player.location]) player.location = 'village';
    if (player.restEnd && player.restEnd > now) {
      player.restTimer = Math.ceil((player.restEnd - now) / 1000);
    } else {
      player.restTimer = 0;
      player.restEnd = 0;
    }
    isFighting = false;
    monster = null;
    pendingLoot = null;
    dirty = false;
    activeBuffs = { block: 0, shadow: false, ignore: false, double: false, curse: 0, freeze: 0 };
    cooldowns = { block: 0, shadow: 0, ignore: 0, double: 0, heal: 0, curse: 0, portal: 0, freeze: 0 };
    if (player.mana > maxManaForPlayer()) player.mana = maxManaForPlayer();
    updateAllUI();
    checkRestTimer();
  }

  function showToast(msg, type) {
    if (currentToast) { currentToast.remove(); currentToast = null; }
    const t = document.createElement('div');
    t.className = 'rpg-toast' + (type ? ' rpg-toast--' + type : '');
    t.textContent = msg;
    document.body.appendChild(t);
    void t.offsetWidth;
    t.classList.add('show');
    currentToast = t;
    setTimeout(function () {
      t.classList.remove('show');
      setTimeout(function () {
        if (t.parentNode) t.remove();
        if (currentToast === t) currentToast = null;
      }, 300);
    }, 2500);
  }

  function addLog(msg, type) {
    const p = document.createElement('p');
    p.innerHTML = msg;
    if (type === 'dmg') p.style.color = '#ff7a7a';
    if (type === 'heal') p.style.color = '#4ade80';
    if (type === 'lvl') p.style.color = '#fbbf24';
    if (type === 'crit') { p.style.color = '#ff7a7a'; p.style.fontWeight = 'bold'; }
    if (type === 'dodge') p.style.color = '#a5d8ff';
    if (els.log) {
      els.log.classList.toggle('rpg-log--compact', player.settings.compactLog);
      els.log.prepend(p);
      const maxLines = player.settings.compactLog ? 4 : 6;
      if (els.log.children.length > maxLines) els.log.lastElementChild.remove();
    }
  }

  function updateAllUI() {
    const st = getPlayerStats();
    if (player.hp > st.maxHp) player.hp = st.maxHp;

    if (!document.getElementById('spirit-hp-list')) {
      const hero = document.querySelector('.rpg-card--hero');
      if (hero) {
        const el = document.createElement('div');
        el.id = 'spirit-hp-list';
        el.className = 'spirit-hp-list';
        hero.appendChild(el);
      }
    }

    if (els.topLvl) els.topLvl.textContent = 'LVL ' + player.level;
    if (els.topGold) els.topGold.textContent = player.gold;
    if (els.topTickets) els.topTickets.textContent = getGachaTicketsCount();
    if (els.topParagon) els.topParagon.textContent = 'P' + (player.paragon || 0);

    els.sbHp.textContent = Math.max(0, player.hp) + ' / ' + st.maxHp;
    els.sbHpBar.style.width = Math.max(0, (player.hp / st.maxHp) * 100) + '%';

    if (player.level >= 80) {
      if (player.paragon >= 20) {
        els.sbXp.textContent = 'MAX';
        els.sbXpBar.style.width = '100%';
      } else {
        els.sbXp.textContent = player.xp + ' / ' + player.nextXp;
        els.sbXpBar.style.width = Math.min(100, (player.xp / player.nextXp) * 100) + '%';
      }
    } else {
      els.sbXp.textContent = player.xp + ' / ' + player.nextXp;
      els.sbXpBar.style.width = Math.min(100, (player.xp / player.nextXp) * 100) + '%';
    }

    if (els.pHp) {
      els.pHp.textContent = Math.max(0, player.hp);
      els.pMaxHp.textContent = st.maxHp;
      els.pHpBar.style.width = Math.max(0, (player.hp / st.maxHp) * 100) + '%';
      els.pAtk.textContent = st.atk;
      els.pDef.textContent = st.defense;
      els.pCrit.textContent = Math.round(st.crit * 100) + '%';
      if (els.pCritPower) els.pCritPower.textContent = Math.round((getCritMultiplier(st) - 1.5) * 100) + '%';
      els.pDodge.textContent = Math.round(st.dodge * 100) + '%';

      const mm = maxManaForPlayer();
      if (mm > 0) {
        if (els.pManaWrap) els.pManaWrap.classList.remove('hidden');
        if (els.pManaText) els.pManaText.classList.remove('hidden');
        if (player.mana > mm) player.mana = mm;
        if (els.pMana) els.pMana.textContent = Math.floor(player.mana);
        if (els.pMaxMana) els.pMaxMana.textContent = mm;
        if (els.pManaBar) els.pManaBar.style.width = Math.max(0, (player.mana / mm) * 100) + '%';
      } else {
        if (els.pManaWrap) els.pManaWrap.classList.add('hidden');
        if (els.pManaText) els.pManaText.classList.add('hidden');
      }

      if (els.pName) {
        const cn = player.class ? CLASSES[player.class].name : 'Без класса';
        els.pName.innerHTML = playerName + ' <small>(' + cn + ')</small>';
      }
      if (els.fightAvatar) {
        const ic = player.class ? CLASS_ICONS[player.class] : CLASS_ICONS.default;
        els.fightAvatar.firstChild ? els.fightAvatar.childNodes[0].nodeValue = ic.hero : null;
        els.fightAvatar.childNodes[0].nodeValue = ic.hero;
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
      if (player.activeSpirits) {
        player.activeSpirits.forEach(function (sId) {
          const s = SPIRITS.find(function (x) { return x.id === sId; });
          if (s) els.activeSpiritsContainer.innerHTML += '<span>' + s.emoji + '</span>';
        });
      }
    }

    if (monster && els.mCard) {
      els.mCard.style.display = 'flex';
      els.mAvatar.textContent = monster.emoji;
      els.mName.textContent = monster.name;
      els.mHp.textContent = Math.max(0, monster.hp);
      els.mMaxHp.textContent = monster.maxHp;
      els.mHpBar.style.width = Math.max(0, (monster.hp / monster.maxHp) * 100) + '%';
      if (els.mAtk) els.mAtk.textContent = monster.atk;
      if (els.mReward) els.mReward.textContent = monster.gold + '💰/' + monster.xp + 'XP';
      els.mCard.classList.toggle('is-boss', !!monster.isBoss);
      els.btnAttack.disabled = player.hp <= 0 || isFighting || monster.hp <= 0;
      if (activeBuffs.curse > 0) els.mCard.classList.add('curse-aura');
      else els.mCard.classList.remove('curse-aura');
    } else if (els.mCard) {
      els.mCard.style.display = 'none';
      if (els.btnAttack) els.btnAttack.disabled = true;
      els.mCard.classList.remove('is-boss');
    }

    if (player.hp <= 0) {
      els.btnRun.textContent = '✨ Воскреснуть';
      els.btnRun.style.borderColor = '#4ade80';
      els.btnRun.style.color = '#4ade80';
    } else {
      els.btnRun.textContent = '🏠 В Деревню';
      els.btnRun.style.borderColor = '#ff7a7a';
      els.btnRun.style.color = '#ff7a7a';
    }

    if (els.btnFlee) {
      const showFlee = player.hp > 0 && player.hp < getPlayerStats().maxHp * 0.5 && !autoBattleInterval && monster && monster.hp > 0 && !fledThisMonster;
      els.btnFlee.style.display = showFlee ? 'inline-flex' : 'none';
    }

    if (els.setAutosell) els.setAutosell.checked = player.settings.autoSell;
    if (els.setAutoloot) els.setAutoloot.checked = player.settings.autoLoot;
    if (els.setCompactlog) els.setCompactlog.checked = player.settings.compactLog;
    if (els.setAutopotion) els.setAutopotion.checked = player.settings.autoPotion;
    if (els.setAutopotionThreshold) els.setAutopotionThreshold.value = String(player.settings.autoPotionThreshold || 30);

    renderBuffs();
    renderSpiritHpBar();
    renderAbilities();
    renderForge();
    renderShopGear();
    renderShopPotions();
    renderEquipSlots();
    renderBag();
    renderSpirits();
    renderGacha();
    renderBossButton();
    saveGame();
  }

  function renderAbilities() {
    if (!els.classAbilities) return;
    if (!player.class) { els.classAbilities.style.display = 'none'; return; }
    els.classAbilities.style.display = 'flex';
    els.classAbilities.innerHTML = '';
    const cls = CLASSES[player.class];
    const abil = [cls.ability];
    if (cls.ability2) abil.push(cls.ability2);
    abil.forEach(function (a) {
      const cd = cooldowns[a] || 0;
      const t = ABILITY_LABELS[a] || a;
      const mc = ABILITY_MANA_COST[a] || 0;
      const btn = document.createElement('button');
      btn.className = 'btn';
      btn.textContent = t + (mc ? ' (' + mc + ' MP)' : '') + ' (' + (cd > 0 ? cd + ' ход' : 'Готово') + ')';
      btn.disabled = cd > 0 || player.hp <= 0 || isFighting || (maxManaForPlayer() > 0 && player.mana < mc);
      btn.style.borderColor = '#a78bfa';
      btn.style.color = '#a78bfa';
      btn.onclick = function () { useAbility(a); };
      els.classAbilities.appendChild(btn);
    });
  }

  function useAbility(a) {
    if (cooldowns[a] > 0 || isFighting) return;
    const st = getPlayerStats();
    const mc = ABILITY_MANA_COST[a] || 0;
    if (maxManaForPlayer() > 0 && player.mana < mc) { showToast('Недостаточно маны!', 'error'); return; }
    if (mc && maxManaForPlayer() > 0) player.mana -= mc;
    if (a === 'block') { activeBuffs.block = 1; cooldowns.block = CLASSES.warrior.cooldown; addLog('🛡️ Ты встал в блок!', 'heal'); }
    if (a === 'shadow') { activeBuffs.shadow = true; cooldowns.shadow = CLASSES.assassin.cooldown; addLog('💨 Следующий удар — гарант-крит!', 'crit'); }
    if (a === 'ignore') { activeBuffs.ignore = true; cooldowns.ignore = CLASSES.mage.cooldown; addLog('🔥 Следующий удар игнорирует защиту!', 'crit'); }
    if (a === 'double') { activeBuffs.double = true; cooldowns.double = CLASSES.hunter.cooldown; addLog('🎯 Следующая атака — двойная!', 'crit'); }
    if (a === 'heal') {
      const heal = Math.floor(st.atk * 1.5);
      player.hp = Math.min(st.maxHp, player.hp + heal);
      cooldowns.heal = CLASSES.doctor.cooldown;
      addLog('💚 Исцеление на ' + heal + ' HP!', 'heal');
      showToast('+' + heal + ' HP', 'success');
      markDirty();
    }
    if (a === 'curse') { activeBuffs.curse = 2; cooldowns.curse = CLASSES.necromancer.cooldown; addLog('☠️ Моб проклят!', 'crit'); }
    if (a === 'portal') { activeBuffs.double = true; activeBuffs.ignore = true; cooldowns.portal = CLASSES.rick.cooldown; addLog('🌀 Портальный залп!', 'crit'); }
    if (a === 'freeze') { activeBuffs.freeze = 1; cooldowns.freeze = CLASSES.rick.cooldown2; addLog('❄️ Время заморожено!', 'crit'); }
    updateAllUI();
  }

  function renderEquipSlots() {
    if (!els.equipSlots) return;
    els.equipSlots.innerHTML = '';
    SLOTS.forEach(function (slotId) {
      const id = player.equipped[slotId];
      const item = id ? GENERATED_ITEMS.find(function (r) { return r.id === id; }) : null;
      const rar = item ? RARITIES[item.rarity] : null;
      const sl = item ? getSharpLevel(item.id) : 0;
      const dur = item ? getDurability(item.id) : 100;
      const div = document.createElement('div');
      div.className = 'equip-slot';
      div.style.cssText = 'border:2px solid ' + (rar ? rar.color : 'var(--glass-border)') + ';border-radius:12px;padding:10px;text-align:center;background:var(--glass);';
      if (item) {
        let ic = item.icon;
        if (item.slot === 'weapon2') ic = player.class ? CLASS_ICONS[player.class].weapon2 : CLASS_ICONS.default.weapon2;
        const nw = sl > 0 ? item.name + ' <span style="color:#a855f7;">+' + sl + '</span>' : item.name;
        const bt = [];
        const sm = getSharpMultiplier(item.id);
        const a = Math.floor((item.bonus.atk || 0) * sm);
        const h = Math.floor((item.bonus.hp || 0) * sm);
        const d = Math.floor((item.bonus.def || 0) * sm);
        if (a) bt.push('+' + a + ' ATK');
        if (h) bt.push('+' + h + ' HP');
        if (d) bt.push('+' + d + ' DEF');
        if (item.bonus.crit) bt.push('+' + Math.round(item.bonus.crit * 100) + '% Крит');
        if (item.bonus.critPower) bt.push('+' + Math.round(item.bonus.critPower * 100) + '% Сила крита');
        const dcls = dur < 20 ? 'durability-badge--low' : dur < 50 ? 'durability-badge--warn' : 'durability-badge--ok';
        div.innerHTML =
          '<div style="font-size:1.5rem;">' + ic + '</div>' +
          '<h4 style="color:' + rar.color + ';font-size:0.8rem;margin:5px 0;' + (sl > 0 ? 'background:linear-gradient(90deg,#a855f7,#ec4899);-webkit-background-clip:text;-webkit-text-fill-color:transparent;' : '') + '">' + nw + '</h4>' +
          '<span class="durability-badge ' + dcls + '">' + dur + '%</span>' +
          '<p style="font-size:0.65rem;color:var(--text-dim);margin-bottom:8px;line-height:1.2;">' + bt.join(', ') + '</p>' +
          '<div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap;">' +
          '<button class="btn" onclick="openItemMenu(\'' + item.id + '\',\'equipped\')" style="padding:2px 6px;font-size:0.7rem;border-color:#a855f7;color:#a855f7;">⋯</button>' +
          '<button class="btn" onclick="openSharpModal(\'' + item.id + '\')" style="padding:2px 6px;font-size:0.7rem;border-color:#a855f7;color:#a855f7;">⚡</button>' +
          '<button class="btn" onclick="unequipSlot(\'' + slotId + '\')" style="padding:2px 6px;font-size:0.7rem;border-color:#ff7a7a;color:#ff7a7a;">Снять</button>' +
          '</div>';
      } else {
        let ic = SLOT_ICONS[slotId];
        if (slotId === 'weapon2') ic = player.class ? CLASS_ICONS[player.class].weapon2 : CLASS_ICONS.default.weapon2;
        div.innerHTML = '<div style="font-size:1.5rem;opacity:0.3;">' + ic + '</div><h4 style="font-size:0.8rem;margin:5px 0;color:var(--text-dim);">' + SLOT_NAMES[slotId] + '</h4>';
      }
      els.equipSlots.appendChild(div);
    });
  }

  function renderBag() {
    if (!els.bagList) return;
    els.bagList.innerHTML = '';
    const gear = player.inventory.filter(function (it) {
      if (POTIONS.find(function (p) { return p.name === it.name; })) return false;
      if (LOOT_INFO[it.name] !== undefined) return false;
      if (it.name === 'Крутка Спирита') return false;
      if (SPIRIT_ITEMS.find(function (g) { return g.id === it.name; })) return false;
      return !!GENERATED_ITEMS.find(function (g) { return g.id === it.name; });
    });
    const res = player.inventory.filter(function (it) {
      if (POTIONS.find(function (p) { return p.name === it.name; })) return false;
      if (GENERATED_ITEMS.find(function (g) { return g.id === it.name; })) return false;
      if (SPIRIT_ITEMS.find(function (g) { return g.id === it.name; })) return false;
      return true;
    });
    const spirit = player.inventory.filter(function (it) {
      return !!SPIRIT_ITEMS.find(function (g) { return g.id === it.name; });
    });
    if (bagSortMode === 'rarity') {
      gear.sort(function (a, b) {
        const ga = GENERATED_ITEMS.find(function (g) { return g.id === a.name; });
        const gb = GENERATED_ITEMS.find(function (g) { return g.id === b.name; });
        return ((gb ? RARITIES[gb.rarity].req : 0) - (ga ? RARITIES[ga.rarity].req : 0));
      });
      res.sort(function (a, b) { return ((LOOT_INFO[b.name] || {}).price || 0) - ((LOOT_INFO[a.name] || {}).price || 0); });
    } else if (bagSortMode === 'price') {
      gear.sort(function (a, b) {
        const ga = GENERATED_ITEMS.find(function (g) { return g.id === a.name; });
        const gb = GENERATED_ITEMS.find(function (g) { return g.id === b.name; });
        return ((gb ? gb.price : 0) - (ga ? ga.price : 0));
      });
      res.sort(function (a, b) { return ((LOOT_INFO[b.name] || {}).price || 0) - ((LOOT_INFO[a.name] || {}).price || 0); });
    }
    const list = currentBagTab === 'gear' ? gear : currentBagTab === 'spirits' ? spirit : res;
    if (list.length === 0) {
      els.bagList.innerHTML = '<p style="text-align:center;color:var(--text-dim);">' + (currentBagTab === 'gear' ? 'Нет снаряжения' : currentBagTab === 'spirits' ? 'Нет предметов для спиритов' : 'Нет ресурсов') + '</p>';
      return;
    }
    list.forEach(function (item) {
      const idx = player.inventory.indexOf(item);
      const div = document.createElement('div');
      div.className = 'bag-item';
      if (currentBagTab === 'gear') {
        const g = GENERATED_ITEMS.find(function (r) { return r.id === item.name; });
        if (!g) return;
        const rar = RARITIES[g.rarity];
        const sl = getSharpLevel(g.id);
        const dur = getDurability(g.id);
        div.style.borderColor = rar.color;
        let ic = g.icon;
        if (g.slot === 'weapon2') ic = player.class ? CLASS_ICONS[player.class].weapon2 : CLASS_ICONS.default.weapon2;
        const nw = sl > 0 ? g.name + ' <span style="color:#a855f7;">+' + sl + '</span>' : g.name;
        const bt = [];
        const sm = getSharpMultiplier(g.id);
        const a = Math.floor((g.bonus.atk || 0) * sm);
        const h = Math.floor((g.bonus.hp || 0) * sm);
        const d = Math.floor((g.bonus.def || 0) * sm);
        if (a) bt.push('+' + a + ' ATK');
        if (h) bt.push('+' + h + ' HP');
        if (d) bt.push('+' + d + ' DEF');
        if (g.bonus.crit) bt.push('+' + Math.round(g.bonus.crit * 100) + '% Крит');
        if (g.bonus.critPower) bt.push('+' + Math.round(g.bonus.critPower * 100) + '% Сила крита');
        const ct = item.count > 1 ? ' <span style="color:var(--accent);font-weight:700;">x' + item.count + '</span>' : '';
        const dcls = dur < 20 ? 'durability-badge--low' : dur < 50 ? 'durability-badge--warn' : 'durability-badge--ok';
        div.innerHTML =
          '<div style="display:flex;flex-direction:column;text-align:left;">' +
          '<span style="color:' + rar.color + ';font-weight:bold;' + (sl > 0 ? 'background:linear-gradient(90deg,#a855f7,#ec4899);-webkit-background-clip:text;-webkit-text-fill-color:transparent;' : '') + '">' + ic + ' ' + nw + ct + '</span>' +
          '<span style="font-size:0.75rem;color:var(--text-dim);">' + SLOT_NAMES[g.slot] + ' <span class="durability-badge ' + dcls + '">' + dur + '%</span></span>' +
          '<span style="font-size:0.75rem;color:var(--accent);margin-top:2px;">' + bt.join(', ') + '</span>' +
          '</div>' +
          '<div style="display:flex;gap:4px;flex-shrink:0;">' +
          '<button class="btn" onclick="openItemMenu(\'' + g.id + '\',\'bag\',' + idx + ')" style="padding:4px 8px;font-size:0.8rem;border-color:#a855f7;color:#a855f7;">⋯</button>' +
          '<button class="btn" onclick="openSharpModal(\'' + g.id + '\')" style="padding:4px 8px;font-size:0.8rem;border-color:#a855f7;color:#a855f7;">⚡</button>' +
          '<button class="btn" onclick="equipItem(\'' + g.id + '\',' + idx + ')" style="padding:4px 8px;font-size:0.8rem;border-color:' + rar.color + ';color:' + rar.color + ';">Надеть</button>' +
          '<button class="btn" onclick="openSellModal(\'' + g.id + '\')" style="padding:4px 8px;font-size:0.8rem;border-color:#fbbf24;color:#fbbf24;">💰</button>' +
          '<button class="btn" onclick="discardItem(' + idx + ')" style="padding:4px 8px;font-size:0.8rem;border-color:#ff7a7a;color:#ff7a7a;">✕</button>' +
          '</div>';
      } else if (currentBagTab === 'spirits') {
        const sg = SPIRIT_ITEMS.find(function (g) { return g.id === item.name; });
        if (!sg) return;
        div.innerHTML =
          '<div style="display:flex;flex-direction:column;text-align:left;">' +
          '<span style="font-weight:bold;color:var(--accent);">' + sg.icon + ' ' + sg.name + (item.count > 1 ? ' x' + item.count : '') + '</span>' +
          '<span style="font-size:0.75rem;color:var(--text-dim);">' + SPIRIT_GEAR_NAMES[sg.slot] + '</span>' +
          '</div>' +
          '<div style="display:flex;gap:4px;flex-shrink:0;">' +
          '<button class="btn" onclick="discardItem(' + idx + ')" style="padding:4px 8px;font-size:0.8rem;border-color:#ff7a7a;color:#ff7a7a;">✕</button>' +
          '</div>';
      } else {
        const info = LOOT_INFO[item.name];
        const tl = info ? (info.type === 'junk' ? 'мусор' : info.type === 'craft' ? 'крафт' : info.type === 'quest' ? 'квест' : 'ценное') : '';
        const tc = info ? (info.type === 'junk' ? 'var(--text-dim)' : info.type === 'craft' ? '#4ade80' : info.type === 'quest' ? '#a855f7' : '#fbbf24') : '';
        let ac = '';
        if (item.name === 'Крутка Спирита') ac = '<button class="btn" onclick="useGachaFromBag()" style="padding:4px 8px;font-size:0.8rem;">Крутить</button>';
        else if (info && info.price > 0) ac = '<button class="btn" onclick="openSellModal(\'' + item.name + '\')" style="padding:4px 8px;font-size:0.8rem;color:#fbbf24;border-color:#fbbf24;">Продать</button>';
        div.innerHTML =
          '<div style="display:flex;flex-direction:column;">' +
          '<span>' + item.name + ' <b style="color:var(--accent);">x' + item.count + '</b></span>' +
          '<span style="font-size:0.7rem;color:' + tc + ';">' + tl + '</span>' +
          '</div>' +
          '<div style="display:flex;gap:4px;align-items:center;">' + ac +
          '<button class="btn" onclick="discardItem(' + idx + ')" style="padding:4px 8px;font-size:0.8rem;border-color:#ff7a7a;color:#ff7a7a;">✕</button>' +
          '</div>';
      }
      els.bagList.appendChild(div);
    });
  }

  function polechkaBarHTML(sId) {
    if (sId === 'polechka_young') {
      const p = Math.min(100, Math.round(player.polechkaKills / 100 * 100));
      return '<div class="polechka-progress"><div class="polechka-progress-fill" style="width:' + p + '%"></div></div><div style="font-size:0.7rem;color:var(--text-dim);">' + Math.min(player.polechkaKills, 100) + '/100</div>';
    }
    if (sId === 'polechka_adult') {
      const p = Math.min(100, Math.round(player.polechkaKills / 300 * 100));
      return '<div class="polechka-progress"><div class="polechka-progress-fill" style="width:' + p + '%"></div></div><div style="font-size:0.7rem;color:var(--text-dim);">' + Math.min(player.polechkaKills, 300) + '/300</div>';
    }
    if (sId === 'morty') {
      const p = Math.min(100, Math.round(player.mortyTrauma / 300 * 100));
      return '<div class="polechka-progress"><div class="polechka-progress-fill" style="width:' + p + '%"></div></div><div style="font-size:0.7rem;color:var(--text-dim);">' + Math.min(player.mortyTrauma, 300) + '/300</div>';
    }
    return '';
  }

  function renderSpirits() {
    if (!els.spiritsList) return;
    const ms = getSpiritSlots();
    els.spiritSlotsInfo.textContent = player.activeSpirits.length + '/' + ms;
    els.spiritsList.innerHTML = '';
    for (let i = 0; i < ms; i++) {
      const aid = player.activeSpirits[i];
      const s = SPIRITS.find(function (x) { return x.id === aid; });
      const div = document.createElement('div');
      div.className = 'spirit-card';
      div.style.border = '2px dashed var(--glass-border)';
      div.style.cursor = 'pointer';
      if (s) {
        const cd = isSpiritOnCooldown(s.id);
        div.style.border = '1px solid var(--accent)';
        const c = player.spiritCopies[s.id] || 1;
        const evo = c >= 8 ? 'Эво 2' : c >= 3 ? 'Эво 1' : 'База';
        const ed = s.desc + ' • ' + evo + ' (' + c + '/8)';
        const gear = player.spiritGear[s.id] || {};
        let gearHtml = '<div class="spirit-gear-row">';
        SPIRIT_GEAR_SLOTS.forEach(function (slot) {
          const gid = gear[slot];
          const gi = gid ? SPIRIT_ITEMS.find(function (x) { return x.id === gid; }) : null;
          gearHtml += '<div class="spirit-gear-slot ' + (gi ? 'is-filled' : '') + '" onclick="openSpiritGearPick(\'' + s.id + '\',\'' + slot + '\')" title="' + SPIRIT_GEAR_NAMES[slot] + '">' + (gi ? gi.icon : SPIRIT_GEAR_ICONS[slot]) + '</div>';
        });
        gearHtml += '</div>';
        div.innerHTML =
          '<div class="spirit-icon">' + s.emoji + '</div>' +
          '<h4>' + s.name + (cd ? ' ⏳' : '') + '</h4>' +
          '<p style="margin-bottom:6px;font-size:0.8rem;">' + ed + '</p>' +
          polechkaBarHTML(s.id) + gearHtml +
          '<button class="btn" onclick="removeSpiritSlot(' + i + ')" style="font-size:0.8rem;padding:4px 8px;border-color:#ff7a7a;color:#ff7a7a;margin-top:8px;">Снять</button>';
      } else {
        div.innerHTML = '<div class="spirit-icon" style="opacity:0.5;">➕</div><h4>Пустой слот</h4><p style="margin-bottom:10px;font-size:0.8rem;">Выбери питомца</p>';
        div.onclick = (function (idx) { return function () { openSpiritPicker(idx); }; })(i);
      }
      els.spiritsList.appendChild(div);
    }
    player.spirits.forEach(function (sId) {
      if (player.activeSpirits.includes(sId)) return;
      const s = SPIRITS.find(function (x) { return x.id === sId; });
      if (!s) return;
      const div = document.createElement('div');
      div.className = 'spirit-card';
      const c = player.spiritCopies[s.id] || 1;
      const evo = c >= 8 ? 'Эво 2' : c >= 3 ? 'Эво 1' : 'База';
      const ed = s.desc + ' • ' + evo + ' (' + c + '/8)';
      div.innerHTML = '<div class="spirit-icon">' + s.emoji + '</div><h4>' + s.name + '</h4><p style="margin-bottom:6px;">' + ed + '</p>' + polechkaBarHTML(s.id);
      els.spiritsList.appendChild(div);
    });
  }

  window.openSpiritGearPick = function (spiritId, slot) {
    const items = player.inventory.filter(function (it) {
      const g = SPIRIT_ITEMS.find(function (x) { return x.id === it.name; });
      return g && g.slot === slot;
    });
    const modal = document.createElement('div');
    modal.className = 'loot-modal';
    modal.innerHTML = '<div class="loot-modal__box" style="max-width:420px;width:90%;text-align:left;">' +
      '<h3 style="text-align:center;">' + SPIRIT_GEAR_NAMES[slot] + '</h3>' +
      '<div id="sgp-list" style="max-height:50vh;overflow-y:auto;margin-bottom:16px;"></div>' +
      '<button class="btn" id="sgp-close" style="border-color:#ff7a7a;color:#ff7a7a;width:100%;">Закрыть</button></div>';
    document.body.appendChild(modal);
    const list = modal.querySelector('#sgp-list');
    if (items.length === 0) {
      list.innerHTML = '<p style="text-align:center;color:var(--text-dim);padding:20px;">Нет подходящих предметов. Купи в магазине.</p>';
    } else {
      items.forEach(function (it) {
        const g = SPIRIT_ITEMS.find(function (x) { return x.id === it.name; });
        const row = document.createElement('div');
        row.className = 'bag-item';
        row.style.marginBottom = '8px';
        const bt = [];
        if (g.bonus.atk) bt.push('+' + g.bonus.atk + ' ATK');
        if (g.bonus.hp) bt.push('+' + g.bonus.hp + ' HP');
        if (g.bonus.def) bt.push('+' + g.bonus.def + ' DEF');
        if (g.bonus.crit) bt.push('+' + Math.round(g.bonus.crit * 100) + '% Крит');
        if (g.bonus.dodge) bt.push('+' + Math.round(g.bonus.dodge * 100) + '% Уклон');
        if (g.bonus.critPower) bt.push('+' + Math.round(g.bonus.critPower * 100) + '% Сила крита');
        row.innerHTML = '<div style="display:flex;flex-direction:column;text-align:left;"><span>' + g.icon + ' ' + g.name + '</span><span style="font-size:0.7rem;color:var(--text-dim);">' + bt.join(', ') + '</span></div>' +
          '<button class="btn" style="padding:4px 8px;font-size:0.8rem;border-color:#4ade80;color:#4ade80;">Надеть</button>';
        row.querySelector('button').onclick = function () {
          if (!player.spiritGear[spiritId]) player.spiritGear[spiritId] = {};
          if (player.spiritGear[spiritId][slot]) {
            const oldId = player.spiritGear[spiritId][slot];
            const oldEx = player.inventory.find(function (i) { return i.name === oldId; });
            if (oldEx) oldEx.count++;
            else player.inventory.push({ name: oldId, count: 1 });
          }
          player.spiritGear[spiritId][slot] = g.id;
          it.count--;
          if (it.count <= 0) {
            const idx = player.inventory.indexOf(it);
            if (idx !== -1) player.inventory.splice(idx, 1);
          }
          markDirty();
          modal.remove();
          updateAllUI();
        };
        list.appendChild(row);
      });
    }
    modal.querySelector('#sgp-close').onclick = function () { modal.remove(); };
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
  };

  function renderGacha() {
    if (!els.gachaTicketsCount) return;
    const t = getGachaTicketsCount();
    els.gachaTicketsCount.textContent = t;
    els.btnGacha1.disabled = t < 1;
    els.btnGacha10.disabled = t < 10;
  }

  function hasResources(cost) {
    if (player.gold < cost.gold) return false;
    for (const r of cost.resources) {
      const inv = player.inventory.find(function (i) { return i.name === r.name; });
      if (!inv || inv.count < r.count) return false;
    }
    return true;
  }

  function isItemOwned(id) {
    if (Object.values(player.equipped).includes(id)) return true;
    return player.inventory.some(function (i) { return i.name === id && i.count > 0; });
  }

  function renderForge() {
    if (!els.forgeList) return;
    els.forgeList.innerHTML = '';
    GENERATED_ITEMS.forEach(function (item) {
      if (currentForgeClass !== 'all' && item.class !== currentForgeClass) return;
      if (currentForgeSlot !== 'all' && item.slot !== currentForgeSlot) return;
      const rd = RARITIES[item.rarity];
      const owned = isItemOwned(item.id);
      const locked = player.level < item.reqLvl;
      const can = !locked && !owned && hasResources(item.craftCost);
      if (forgeOnlyCraftable && !can) return;
      const div = document.createElement('div');
      div.className = 'shop-item';
      div.style.borderColor = rd.color;
      div.style.boxShadow = '0 0 15px ' + rd.color + '44';
      if (locked) div.style.opacity = '0.6';
      const bt = [];
      if (item.bonus.atk) bt.push('+' + item.bonus.atk + ' ATK');
      if (item.bonus.hp) bt.push('+' + item.bonus.hp + ' HP');
      if (item.bonus.def) bt.push('+' + item.bonus.def + ' DEF');
      if (item.bonus.crit) bt.push('+' + Math.round(item.bonus.crit * 100) + '% Крит');
      if (item.bonus.critPower) bt.push('+' + Math.round(item.bonus.critPower * 100) + '% Сила крита');
      if (item.bonus.dodge) bt.push('+' + Math.round(item.bonus.dodge * 100) + '% Уклон');
      const rp = [item.craftCost.gold + ' 💰'];
      item.craftCost.resources.forEach(function (r) {
        const h = (player.inventory.find(function (i) { return i.name === r.name; }) || {}).count || 0;
        rp.push(r.count + ' ' + r.name + ' (' + h + ')');
      });
      let bh = locked
        ? '<button class="btn" disabled style="opacity:0.5;">🔒 Нужен ' + item.reqLvl + ' lvl</button>'
        : owned
          ? '<button class="btn" disabled style="opacity:0.5;">Уже есть</button>'
          : '<button class="btn" onclick="craftItem(\'' + item.id + '\')" ' + (!can ? 'disabled style="opacity:0.6;"' : '') + '>Создать</button>';
      div.innerHTML =
        '<div class="shop-icon">' + item.icon + '</div>' +
        '<h4 style="color:' + rd.color + ';">' + item.name + '</h4>' +
        '<p style="font-size:0.8rem;">' + SLOT_NAMES[item.slot] + '</p>' +
        '<div style="margin-bottom:10px;font-size:0.75rem;">' + bt.join(', ') + '</div>' +
        '<div style="margin-bottom:10px;font-size:0.7rem;color:#fbbf24;">' + rp.join(' + ') + '</div>' + bh;
      els.forgeList.appendChild(div);
    });
    if (els.forgeList.children.length === 0) els.forgeList.innerHTML = '<p style="text-align:center;color:var(--text-dim);grid-column:1/-1;">Ничего не найдено</p>';
  }

  const shopCollapsed = { green: true, blue: true, purple: false, yellow: false, red: false };

  function renderShopGear() {
    if (!els.shopGearList) return;
    els.shopGearList.innerHTML = '';
    const sft = SHOP_TYPES[currentShopType] || [];
    const items = GENERATED_ITEMS.filter(function (i) {
      return (i.rarity === 'green' || i.rarity === 'blue') && sft.includes(i.slot) && (currentShopClass === 'all' || i.class === currentShopClass);
    });
    const br = { green: [], blue: [] };
    items.forEach(function (it) { br[it.rarity].push(it); });
    Object.keys(RARITIES).forEach(function (rarId) {
      if (rarId !== 'green' && rarId !== 'blue') return;
      const group = br[rarId];
      if (!group.length) return;
      const rar = RARITIES[rarId];
      const isC = shopCollapsed[rarId];
      const ge = document.createElement('div');
      ge.className = 'shop-rarity-group';
      ge.style.cssText = 'margin-bottom:12px;';
      const h = document.createElement('button');
      h.className = 'btn shop-rarity-header';
      h.style.cssText = 'width:100%;display:flex;justify-content:space-between;align-items:center;border-color:' + rar.color + ';color:' + rar.color + ';background:' + rar.color + '11;';
      h.innerHTML = '<span>' + (isC ? '▶' : '▼') + ' ' + rar.name + ' (' + group.length + ')</span>';
      h.onclick = function () { shopCollapsed[rarId] = !shopCollapsed[rarId]; renderShopGear(); };
      ge.appendChild(h);
      if (!isC) {
        const grid = document.createElement('div');
        grid.className = 'forge-grid';
        grid.style.marginTop = '10px';
        group.forEach(function (item) {
          const locked = player.level < item.reqLvl;
          const div = document.createElement('div');
          div.className = 'shop-item';
          div.style.borderColor = rar.color;
          div.style.boxShadow = '0 0 15px ' + rar.color + '44';
          if (locked) div.style.opacity = '0.6';
          const bt = [];
          if (item.bonus.atk) bt.push('+' + item.bonus.atk + ' ATK');
          if (item.bonus.hp) bt.push('+' + item.bonus.hp + ' HP');
          if (item.bonus.def) bt.push('+' + item.bonus.def + ' DEF');
          if (item.bonus.crit) bt.push('+' + Math.round(item.bonus.crit * 100) + '% Крит');
          if (item.bonus.critPower) bt.push('+' + Math.round(item.bonus.critPower * 100) + '% Сила крита');
          if (item.bonus.dodge) bt.push('+' + Math.round(item.bonus.dodge * 100) + '% Уклон');
          let bh = locked
            ? '<button class="btn" disabled style="opacity:0.5;">🔒 Нужен ' + item.reqLvl + ' lvl</button>'
            : '<button class="btn" onclick="buyShopItem(\'' + item.id + '\')" style="border-color:#fbbf24;color:#fbbf24;">Купить (' + item.price + ' 💰)</button>';
          div.innerHTML =
            '<div class="shop-icon">' + item.icon + '</div>' +
            '<h4 style="color:' + rar.color + ';">' + item.name + '</h4>' +
            '<p style="font-size:0.8rem;">' + SLOT_NAMES[item.slot] + '</p>' +
            '<div style="margin-bottom:15px;font-size:0.8rem;">' + bt.join(', ') + '</div>' + bh;
          grid.appendChild(div);
        });
        ge.appendChild(grid);
      }
      els.shopGearList.appendChild(ge);
    });
    if (els.shopGearList.children.length === 0) els.shopGearList.innerHTML = '<p style="text-align:center;color:var(--text-dim);">Ничего не найдено</p>';
  }

  function renderShopPotions() {
    if (!els.shopPotionsList) return;
    els.shopPotionsList.innerHTML = '';
    POTIONS.forEach(function (pot) {
      const locked = player.level < pot.req;
      const div = document.createElement('div');
      div.className = 'shop-item';
      div.style.borderColor = '#4ade80';
      div.style.boxShadow = '0 0 15px rgba(74, 222, 128, 0.2)';
      if (locked) div.style.opacity = '0.6';
      let bh = locked
        ? '<button class="btn" disabled style="opacity:0.5;">🔒 Нужен ' + pot.req + ' lvl</button>'
        : '<button class="btn" onclick="openBuyPotionModal(\'' + pot.id + '\')" style="border-color:#4ade80;color:#4ade80;">Купить (' + pot.price + ' 💰)</button>';
      const desc = pot.isRevive ? 'Воскрешает павшего спирита' : (pot.heal >= 9999 ? 'полное HP' : '+' + pot.heal + ' HP');
      div.innerHTML =
        '<div class="shop-icon">🧪</div>' +
        '<h4>' + pot.name + '</h4>' +
        '<p style="font-size:0.8rem;">' + desc + '</p>' + bh;
      els.shopPotionsList.appendChild(div);
    });
    SPIRIT_ITEMS.forEach(function (sg) {
      const div = document.createElement('div');
      div.className = 'shop-item';
      div.style.borderColor = '#a855f7';
      div.style.boxShadow = '0 0 15px rgba(168,85,247,0.2)';
      const bt = [];
      if (sg.bonus.atk) bt.push('+' + sg.bonus.atk + ' ATK');
      if (sg.bonus.hp) bt.push('+' + sg.bonus.hp + ' HP');
      if (sg.bonus.def) bt.push('+' + sg.bonus.def + ' DEF');
      if (sg.bonus.crit) bt.push('+' + Math.round(sg.bonus.crit * 100) + '% Крит');
      if (sg.bonus.dodge) bt.push('+' + Math.round(sg.bonus.dodge * 100) + '% Уклон');
      if (sg.bonus.critPower) bt.push('+' + Math.round(sg.bonus.critPower * 100) + '% Сила крита');
      div.innerHTML =
        '<div class="shop-icon">' + sg.icon + '</div>' +
        '<h4>' + sg.name + '</h4>' +
        '<p style="font-size:0.75rem;color:var(--text-dim);">' + SPIRIT_GEAR_NAMES[sg.slot] + '</p>' +
        '<p style="font-size:0.75rem;margin-bottom:10px;">' + bt.join(', ') + '</p>' +
        '<button class="btn" onclick="openBuyPotionModal(\'' + sg.id + '\')" style="border-color:#a855f7;color:#a855f7;">Купить (' + sg.price + ' 💰)</button>';
      els.shopPotionsList.appendChild(div);
    });
  }

  function renderBossButton() {
    if (!els.btnSummonBoss) return;
    if (player.location === 'village') { els.btnSummonBoss.style.display = 'none'; return; }
    els.btnSummonBoss.style.display = 'inline-flex';
    const keys = getBossKeysCount();
    els.btnSummonBoss.disabled = keys < 1;
    if (els.bossKeysCount) els.bossKeysCount.textContent = '(🗝️ ' + keys + ')';
  }

  function autoSellJunk() {
    if (!player.settings.autoSell) return 0;
    let tg = 0;
    player.inventory = player.inventory.filter(function (it) {
      const info = LOOT_INFO[it.name];
      if (info && info.type === 'junk') {
        tg += (it.count || 1) * info.price;
        return false;
      }
      return true;
    });
    if (tg > 0) { player.gold += tg; markDirty(); }
    return tg;
  }

  function destroyEquipped(id) {
    const slot = Object.keys(player.equipped).find(function (k) { return player.equipped[k] === id; });
    if (slot) player.equipped[slot] = null;
    player.inventory = player.inventory.filter(function (it) { return it.name !== id; });
    delete player.durability[id];
    const item = GENERATED_ITEMS.find(function (g) { return g.id === id; });
    addLog('💥 ' + (item ? item.name : 'Предмет') + ' разрушен!', 'dmg');
    showToast('Предмет разрушен!', 'error');
  }

  function damageDurability(pct) {
    const ids = Object.values(player.equipped).filter(function (x) { return !!x; });
    ids.forEach(function (id) {
      const cur = getDurability(id);
      const nv = cur - pct;
      setDurability(id, nv);
      const item = GENERATED_ITEMS.find(function (g) { return g.id === id; });
      if (nv <= 0) {
        destroyEquipped(id);
      } else if (nv <= 10 && cur > 10) {
        showToast('⚠️ ' + (item ? item.name : 'Предмет') + ' почти разрушен!', 'error');
      }
    });
    markDirty();
  }

  window.openSellModal = function (name) {
    const item = player.inventory.find(function (i) { return i.name === name; });
    if (!item) return;
    let price = 0;
    const info = LOOT_INFO[name];
    if (info) price = info.price;
    else {
      const g = GENERATED_ITEMS.find(function (g) { return g.id === name; });
      if (!g) return;
      price = Math.floor(g.price * 0.5);
    }
    sellItemName = name;
    sellPrice = price;
    sellMax = item.count;
    if (els.sellItemName) els.sellItemName.textContent = name;
    if (els.sellItemPrice) els.sellItemPrice.textContent = price;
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

  if (els.sellQtyMinus) els.sellQtyMinus.addEventListener('click', function () {
    if (!els.sellQtyInput) return;
    let q = parseInt(els.sellQtyInput.value, 10) || 1;
    if (q > 1) els.sellQtyInput.value = q - 1;
    updateSellTotal();
  });
  if (els.sellQtyPlus) els.sellQtyPlus.addEventListener('click', function () {
    if (!els.sellQtyInput) return;
    let q = parseInt(els.sellQtyInput.value, 10) || 1;
    if (q < sellMax) els.sellQtyInput.value = q + 1;
    updateSellTotal();
  });
  if (els.sellQtyMax) els.sellQtyMax.addEventListener('click', function () {
    if (!els.sellQtyInput) return;
    els.sellQtyInput.value = sellMax;
    updateSellTotal();
  });
  if (els.sellQtyInput) els.sellQtyInput.addEventListener('input', updateSellTotal);
  if (els.btnSellCancel) els.btnSellCancel.addEventListener('click', function () {
    if (els.sellModal) els.sellModal.classList.add('hidden');
    sellItemName = null;
  });
  if (els.btnSellConfirm) els.btnSellConfirm.addEventListener('click', function () {
    if (!sellItemName || !els.sellQtyInput) return;
    const item = player.inventory.find(function (i) { return i.name === sellItemName; });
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
    addLog('💰 Продано ' + sellItemName + ' x' + q + ' за ' + earned + ' 💰', 'lvl');
    showToast('+' + earned + ' 💰', 'loot');
    if (els.sellModal) els.sellModal.classList.add('hidden');
    sellItemName = null;
    markDirty();
    updateAllUI();
  });

  window.openBuyPotionModal = function (potId) {
    const pot = POTIONS.find(function (p) { return p.id === potId; });
    const sg = SPIRIT_ITEMS.find(function (s) { return s.id === potId; });
    if (!pot && !sg) return;
    if (pot && player.level < pot.req) { showToast('Нужен ' + pot.req + ' уровень!', 'error'); return; }
    const price = pot ? pot.price : sg.price;
    const name = pot ? pot.name : sg.name;
    buyMax = Math.floor(player.gold / price);
    if (buyMax < 1) { showToast('Недостаточно золота!', 'error'); return; }
    buyPotionId = potId;
    buyPotionPrice = price;
    if (els.buyPotionName) els.buyPotionName.textContent = name;
    if (els.buyPotionPrice) els.buyPotionPrice.textContent = price;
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

  if (els.buyQtyMinus) els.buyQtyMinus.addEventListener('click', function () {
    if (!els.buyQtyInput) return;
    let q = parseInt(els.buyQtyInput.value, 10) || 1;
    if (q > 1) els.buyQtyInput.value = q - 1;
    updateBuyTotal();
  });
  if (els.buyQtyPlus) els.buyQtyPlus.addEventListener('click', function () {
    if (!els.buyQtyInput) return;
    let q = parseInt(els.buyQtyInput.value, 10) || 1;
    if (q < buyMax) els.buyQtyInput.value = q + 1;
    updateBuyTotal();
  });
  if (els.buyQtyMax) els.buyQtyMax.addEventListener('click', function () {
    if (!els.buyQtyInput) return;
    els.buyQtyInput.value = buyMax;
    updateBuyTotal();
  });
  if (els.buyQtyInput) els.buyQtyInput.addEventListener('input', updateBuyTotal);
  if (els.btnBuyCancel) els.btnBuyCancel.addEventListener('click', function () {
    if (els.buyPotionModal) els.buyPotionModal.classList.add('hidden');
    buyPotionId = null;
  });
  if (els.btnBuyConfirm) els.btnBuyConfirm.addEventListener('click', function () {
    if (!buyPotionId || !els.buyQtyInput) return;
    let q = parseInt(els.buyQtyInput.value, 10) || 1;
    if (q < 1) q = 1;
    const ma = Math.floor(player.gold / buyPotionPrice);
    if (q > ma) q = ma;
    if (q < 1) { showToast('Недостаточно золота!', 'error'); return; }
    player.gold -= q * buyPotionPrice;
    const pot = POTIONS.find(function (p) { return p.id === buyPotionId; });
    const sg = SPIRIT_ITEMS.find(function (s) { return s.id === buyPotionId; });
    if (pot) {
      const ex = player.inventory.find(function (i) { return i.name === pot.name; });
      if (ex) ex.count += q; else player.inventory.push({ name: pot.name, count: q });
      addLog('🧪 Куплено ' + pot.name + ' x' + q + ' за ' + q * pot.price + ' 💰', 'lvl');
    } else if (sg) {
      const ex = player.inventory.find(function (i) { return i.name === sg.id; });
      if (ex) ex.count += q; else player.inventory.push({ name: sg.id, count: q });
      addLog('🐾 Куплено ' + sg.name + ' x' + q + ' за ' + q * sg.price + ' 💰', 'lvl');
    }
    showToast('Куплено x' + q, 'success');
    if (els.buyPotionModal) els.buyPotionModal.classList.add('hidden');
    buyPotionId = null;
    markDirty();
    updateAllUI();
  });

  if (els.btnSellAllResources) els.btnSellAllResources.addEventListener('click', function () {
    let tg = 0, sc = 0;
    player.inventory = player.inventory.filter(function (it) {
      const info = LOOT_INFO[it.name];
      if (info && info.type === 'junk') {
        tg += it.count * info.price;
        sc += it.count;
        return false;
      }
      return true;
    });
    if (tg > 0) {
      player.gold += tg;
      addLog('💰 Продано мусора x' + sc + ' за ' + tg + ' 💰', 'lvl');
      showToast('+' + tg + ' 💰', 'loot');
      markDirty();
      updateAllUI();
    } else {
      showToast('Мусора для продажи нет', 'error');
    }
  });

  if (els.bagSort) els.bagSort.addEventListener('change', function () {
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

  if (els.btnSettings) els.btnSettings.addEventListener('click', function () {
    syncSettingsUI();
    if (els.settingsModal) els.settingsModal.classList.remove('hidden');
  });
  if (els.btnSettingsClose) els.btnSettingsClose.addEventListener('click', function () {
    if (els.settingsModal) els.settingsModal.classList.add('hidden');
  });

  if (els.setAutosell) els.setAutosell.addEventListener('change', function () { player.settings.autoSell = els.setAutosell.checked; markDirty(); saveGame(); });
  if (els.setAutoloot) els.setAutoloot.addEventListener('change', function () { player.settings.autoLoot = els.setAutoloot.checked; markDirty(); saveGame(); });
  if (els.setCompactlog) els.setCompactlog.addEventListener('change', function () {
    player.settings.compactLog = els.setCompactlog.checked;
    if (els.log) els.log.classList.toggle('rpg-log--compact', player.settings.compactLog);
    markDirty(); saveGame();
  });
  if (els.setAutopotion) els.setAutopotion.addEventListener('change', function () { player.settings.autoPotion = els.setAutopotion.checked; markDirty(); saveGame(); });
  if (els.setAutopotionThreshold) els.setAutopotionThreshold.addEventListener('change', function () {
    player.settings.autoPotionThreshold = parseInt(els.setAutopotionThreshold.value, 10) || 30;
    markDirty(); saveGame();
  });

  if (els.btnCopySave) els.btnCopySave.addEventListener('click', function () {
    if (!els.saveExport) return;
    const t = els.saveExport.value || '';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { showToast('Сохранение скопировано', 'success'); }).catch(function () { showToast('Не удалось скопировать', 'error'); });
    } else {
      els.saveExport.select();
      try { document.execCommand('copy'); showToast('Сохранение скопировано', 'success'); } catch (e) { showToast('Не удалось скопировать', 'error'); }
    }
  });

  if (els.btnImportSaveOpen) els.btnImportSaveOpen.addEventListener('click', function () {
    if (els.importSaveBlock) els.importSaveBlock.classList.toggle('hidden');
  });

  if (els.btnImportSave) els.btnImportSave.addEventListener('click', function () {
    if (!els.saveImport) return;
    try {
      const d = JSON.parse(els.saveImport.value);
      if (!d || !d.player) throw new Error('bad');
      localStorage.setItem(SAVE_KEY, JSON.stringify(d));
      showToast('Сохранение загружено, перезагрузка...', 'success');
      setTimeout(function () { location.reload(); }, 700);
    } catch (e) {
      showToast('Неверный формат сохранения', 'error');
    }
  });

  if (els.btnResetSave) els.btnResetSave.addEventListener('click', function () {
    if (confirm('Точно сбросить весь прогресс RPG? Это нельзя отменить.')) {
      localStorage.removeItem(SAVE_KEY);
      location.reload();
    }
  });

  window.openSharpModal = function (id) {
    const item = GENERATED_ITEMS.find(function (r) { return r.id === id; });
    if (!item) return;
    sharpeningItemId = id;
    const lvl = getSharpLevel(id);
    const cost = getSharpCost(lvl);
    const dust = (player.inventory.find(function (i) { return i.name === 'Пыль Древних'; }) || {}).count || 0;
    if (els.sharpItemName) els.sharpItemName.textContent = item.name;
    if (els.sharpCurrent) els.sharpCurrent.textContent = lvl;
    if (els.sharpCost) els.sharpCost.textContent = cost;
    if (els.sharpDust) els.sharpDust.textContent = dust;
    if (els.btnSharpDo) {
      els.btnSharpDo.disabled = dust < cost || lvl >= 20;
      els.btnSharpDo.textContent = lvl >= 20 ? 'Макс. уровень' : 'Точить';
    }
    els.sharpModal.classList.remove('hidden');
  };

  if (els.btnSharpDo) els.btnSharpDo.addEventListener('click', function () {
    if (!sharpeningItemId) return;
    const lvl = getSharpLevel(sharpeningItemId);
    if (lvl >= 20) return;
    const cost = getSharpCost(lvl);
    const dust = player.inventory.find(function (i) { return i.name === 'Пыль Древних'; });
    if (!dust || dust.count < cost) { showToast('Недостаточно Пыли Древних!', 'error'); return; }
    dust.count -= cost;
    if (dust.count <= 0) player.inventory.splice(player.inventory.indexOf(dust), 1);
    player.sharpened[sharpeningItemId] = lvl + 1;
    addLog('✨ Предмет заточен до +' + (lvl + 1) + '!', 'lvl');
    showToast('Заточка: +' + (lvl + 1), 'success');
    markDirty();
    els.sharpModal.classList.add('hidden');
    updateAllUI();
  });

  if (els.btnSharpCancel) els.btnSharpCancel.addEventListener('click', function () { els.sharpModal.classList.add('hidden'); });

  window.openItemMenu = function (itemId, src, idx) {
    const item = GENERATED_ITEMS.find(function (r) { return r.id === itemId; });
    if (!item) return;
    itemMenuTarget = { id: itemId, src: src, idx: idx };
    if (els.itemMenuName) els.itemMenuName.textContent = item.name + ' (' + getDurability(itemId) + '%)';
    if (els.btnItemDiscard) els.btnItemDiscard.style.display = src === 'bag' ? 'inline-flex' : 'none';
    if (els.btnItemRepair) els.btnItemRepair.style.display = 'inline-flex';
    if (els.itemMenuModal) els.itemMenuModal.classList.remove('hidden');
  };

  if (els.btnItemCancel) els.btnItemCancel.addEventListener('click', function () {
    if (els.itemMenuModal) els.itemMenuModal.classList.add('hidden');
    itemMenuTarget = null;
  });

  if (els.btnItemSharp) els.btnItemSharp.addEventListener('click', function () {
    if (!itemMenuTarget) return;
    const id = itemMenuTarget.id;
    if (els.itemMenuModal) els.itemMenuModal.classList.add('hidden');
    itemMenuTarget = null;
    window.openSharpModal(id);
  });

  if (els.btnItemRepair) els.btnItemRepair.addEventListener('click', function () {
    if (!itemMenuTarget) return;
    const id = itemMenuTarget.id;
    const item = GENERATED_ITEMS.find(function (r) { return r.id === id; });
    if (!item) return;
    const dur = getDurability(id);
    if (dur >= 100) { showToast('Прочность уже полная', 'error'); return; }
    const cost = Math.max(10, Math.floor(item.price * 0.1));
    if (player.gold < cost) { showToast('Нужно ' + cost + ' 💰', 'error'); return; }
    player.gold -= cost;
    setDurability(id, 100);
    addLog('🔧 ' + item.name + ' отремонтирован', 'lvl');
    showToast('Ремонт: -' + cost + ' 💰', 'loot');
    markDirty();
    if (els.itemMenuModal) els.itemMenuModal.classList.add('hidden');
    itemMenuTarget = null;
    updateAllUI();
  });

  if (els.btnItemUnequip) els.btnItemUnequip.addEventListener('click', function () {
    if (!itemMenuTarget) return;
    const id = itemMenuTarget.id;
    const item = GENERATED_ITEMS.find(function (r) { return r.id === id; });
    if (!item) return;
    if (els.itemMenuModal) els.itemMenuModal.classList.add('hidden');
    itemMenuTarget = null;
    window.unequipSlot(item.slot);
  });

  if (els.btnItemDiscard) els.btnItemDiscard.addEventListener('click', function () {
    if (!itemMenuTarget) return;
    if (itemMenuTarget.src !== 'bag') return;
    const idx = itemMenuTarget.idx;
    if (els.itemMenuModal) els.itemMenuModal.classList.add('hidden');
    itemMenuTarget = null;
    window.discardItem(idx);
  });

  if (els.btnSummonBoss) els.btnSummonBoss.addEventListener('click', function () {
    const locId = player.location;
    if (!locId || locId === 'village') return;
    if (player.hp <= 0) { showToast('Ты мёртв!', 'error'); return; }
    const keys = getBossKeysCount();
    if (keys < 1) { showToast('Нет Ключа Босса!', 'error'); return; }
    const bd = BOSS_STATS[locId];
    if (!bd) return;
    const keyItem = player.inventory.find(function (i) { return i.name === 'Ключ Босса'; });
    keyItem.count--;
    if (keyItem.count <= 0) player.inventory.splice(player.inventory.indexOf(keyItem), 1);
    const scale = 1 + (player.level * 0.15) + (player.paragon * 0.05);
    monster = {
      name: bd.name, emoji: bd.emoji, level: player.level,
      hp: Math.floor(bd.hp * scale), maxHp: Math.floor(bd.hp * scale),
      atk: Math.floor(bd.atk * scale),
      xp: Math.floor(bd.xp * scale), gold: Math.floor(bd.gold * scale),
      loot: bd.loot, isBoss: true
    };
    addLog('👑 Появился ' + monster.name + '!', 'crit');
    showToast('Босс вызван!', 'loot');
    markDirty();
    updateAllUI();
  });

  function spawnMonster() {
    const ld = LOCATIONS[player.location];
    if (!ld || !ld.monsters.length) return;
    const mn = ld.monsters[Math.floor(Math.random() * ld.monsters.length)];
    const base = MONSTER_STATS[mn];
    if (!base) return;
    const sc = 1 + (player.level * 0.2);
    const lm = ld.mult || 1;
    const hp = Math.floor(base.hp * sc * lm);
    const atk = Math.floor(base.atk * sc * lm);
    const xp = Math.floor(base.xp * sc * lm);
    const gold = Math.floor(base.gold * sc * lm);
    monster = { name: mn, emoji: base.emoji, level: player.level, hp: hp, maxHp: hp, atk: atk, xp: xp, gold: gold, loot: base.loot, isBoss: false };
    addLog('⚔️ Появился <b>' + monster.name + '</b>!');
    activeBuffs.curse = 0;
    activeBuffs.freeze = 0;
    isFighting = false;
    fledThisMonster = false;
    if (els.btnAttack) els.btnAttack.disabled = false;
    player.activeSpirits.forEach(function (sId) {
      if (!isSpiritOnCooldown(sId)) {
        player.spiritHp[sId] = getSpiritHpMax(sId);
      }
    });
    updateAllUI();
  }

  function tickCooldowns() {
    let ch = false;
    Object.keys(cooldowns).forEach(function (k) {
      if (cooldowns[k] > 0) { cooldowns[k]--; ch = true; }
    });
    if (ch) renderAbilities();
    renderBuffs();
  }

  function tryAutoPotion() {
    if (!player.settings.autoPotion) return;
    if (player.hp <= 0) return;
    const st = getPlayerStats();
    const pct = (player.hp / st.maxHp) * 100;
    const th = player.settings.autoPotionThreshold || 30;
    if (pct > th) return;
    for (const pot of POTIONS) {
      if (pot.isRevive) continue;
      const inv = player.inventory.find(function (i) { return i.name === pot.name; });
      if (inv && inv.count > 0) {
        player.hp = Math.min(st.maxHp, player.hp + pot.heal);
        inv.count--;
        if (inv.count <= 0) { const idx = player.inventory.indexOf(inv); player.inventory.splice(idx, 1); }
        addLog('🧪 Авто-зелье: ' + pot.name, 'heal');
        markDirty();
        return;
      }
    }
  }

  function damageSpirit() {
    const active = player.activeSpirits.filter(function (sId) { return !isSpiritOnCooldown(sId); });
    if (active.length === 0) return;
    const sId = active[Math.floor(Math.random() * active.length)];
    const max = getSpiritHpMax(sId);
    let cur = player.spiritHp[sId];
    if (cur === undefined) cur = max;
    const dmg = Math.floor(monster.atk * 0.5);
    cur -= dmg;
    player.spiritHp[sId] = Math.max(0, cur);
    if (cur <= 0) {
      player.spiritCooldowns[sId] = Date.now() + 300000;
      const sName = (SPIRITS.find(function (x) { return x.id === sId; }) || {}).name || sId;
      addLog('💀 Спирит ' + sName + ' пал!', 'dmg');
      const rev = player.inventory.find(function (i) { return i.name === 'Зелье воскрешения спирита'; });
      if (rev && rev.count > 0 && els.spiritReviveModal && els.spiritReviveText) {
        els.spiritReviveText.textContent = 'Воскресить ' + sName + '?';
        els.spiritReviveModal.dataset.spirit = sId;
        els.spiritReviveModal.classList.remove('hidden');
      } else {
        showToast('Спирит ушёл в кд на 5 минут', 'error');
      }
    }
  }

  if (els.btnSpiritRevive) els.btnSpiritRevive.addEventListener('click', function () {
    const sId = els.spiritReviveModal.dataset.spirit;
    if (!sId) return;
    const rev = player.inventory.find(function (i) { return i.name === 'Зелье воскрешения спирита'; });
    if (!rev || rev.count <= 0) { showToast('Нет зелья', 'error'); return; }
    rev.count--;
    if (rev.count <= 0) {
      const idx = player.inventory.indexOf(rev);
      player.inventory.splice(idx, 1);
    }
    delete player.spiritCooldowns[sId];
    player.spiritHp[sId] = getSpiritHpMax(sId);
    addLog('✨ Спирит воскрешён!', 'heal');
    showToast('Спирит воскрешён', 'success');
    if (els.spiritReviveModal) els.spiritReviveModal.classList.add('hidden');
    markDirty();
    updateAllUI();
  });

  if (els.btnSpiritNoRevive) els.btnSpiritNoRevive.addEventListener('click', function () {
    if (els.spiritReviveModal) els.spiritReviveModal.classList.add('hidden');
  });

  function showCritVisual() {
    const flash = document.createElement('div');
    flash.className = 'crit-flash';
    document.body.appendChild(flash);
    setTimeout(function () { flash.remove(); }, 400);
    const text = document.createElement('div');
    text.className = 'crit-text';
    text.textContent = '💥 КРИТ!';
    document.body.appendChild(text);
    setTimeout(function () { text.remove(); }, 800);
    if (els.mCard) {
      els.mCard.classList.add('shake');
      setTimeout(function () { els.mCard.classList.remove('shake'); }, 400);
    }
  }

  function doAttack() {
    if (isFighting) return;
    if (!monster || player.hp <= 0 || monster.hp <= 0) return;
    isFighting = true;
    if (els.btnAttack) els.btnAttack.disabled = true;
    const st = getPlayerStats();
    let hits = activeBuffs.double ? 2 : 1;
    activeBuffs.double = false;
    for (let i = 0; i < hits; i++) {
      let dmg = Math.floor(st.atk + Math.random() * 5);
      let isCrit = Math.random() < st.crit || activeBuffs.shadow;
      if (isCrit) {
        const cm = getCritMultiplier(st);
        dmg = Math.floor(dmg * (player.class === 'assassin' ? cm * 1.15 : cm));
        showCritVisual();
        addLog('💥 КРИТ! Ты нанес ' + dmg + ' урона.', 'crit');
        activeBuffs.shadow = false;
        if (player.activeSpirits.includes('polechka_adult') && !isSpiritOnCooldown('polechka_adult')) {
          const heal = Math.floor(st.maxHp * 0.05);
          player.hp = Math.min(st.maxHp, player.hp + heal);
          addLog('🐈‍⬛ Полечка восстановила ' + heal + ' HP!', 'heal');
        } else if (player.activeSpirits.includes('polechka_legend') && !isSpiritOnCooldown('polechka_legend')) {
          const heal = Math.floor(st.maxHp * 0.10);
          player.hp = Math.min(st.maxHp, player.hp + heal);
          addLog('✨ Полечка-Легенда восстановила ' + heal + ' HP!', 'heal');
        }
        if (player.activeSpirits.includes('morty') && !isSpiritOnCooldown('morty')) {
          const heal = Math.floor(dmg * 0.1);
          player.hp = Math.min(st.maxHp, player.hp + heal);
          addLog('👦 Морти восстановил ' + heal + ' HP!', 'heal');
        }
      } else {
        addLog('Ты нанес ' + dmg + ' урона.', 'dmg');
      }
      if (activeBuffs.ignore) {
        monster.hp -= dmg;
        activeBuffs.ignore = false;
      } else {
        monster.hp -= dmg;
      }
    }
    renderBuffs();
    if (monster.hp <= 0) {
      const wasBoss = monster.isBoss;
      monster.hp = 0;
      const mortyBonus = player.class === 'rick' && player.activeSpirits.includes('morty') && !isSpiritOnCooldown('morty');
      const xpGain = mortyBonus ? Math.floor(monster.xp * 1.15) : monster.xp;
      player.gold += monster.gold;
      player.xp += xpGain;
      markDirty();
      checkLevelUp();
      if (player.activeSpirits.includes('polechka_young') || player.activeSpirits.includes('polechka_adult')) {
        player.polechkaKills++;
        if (player.polechkaKills >= 100 && player.polechkaKills < 300) {
          const idx = player.spirits.indexOf('polechka_young');
          if (idx !== -1) {
            player.spirits[idx] = 'polechka_adult';
            const ai = player.activeSpirits.indexOf('polechka_young');
            if (ai !== -1) player.activeSpirits[ai] = 'polechka_adult';
            addLog('✨ Полечка выросла и стала Хищницей!', 'lvl');
            showToast('Полечка эволюционировала!', 'success');
          }
        }
        if (player.polechkaKills >= 300) {
          const idx = player.spirits.indexOf('polechka_adult');
          if (idx !== -1) {
            player.spirits[idx] = 'polechka_legend';
            const ai = player.activeSpirits.indexOf('polechka_adult');
            if (ai !== -1) player.activeSpirits[ai] = 'polechka_legend';
            addLog('🌟🌟 Полечка стала ЛЕГЕНДОЙ!', 'lvl');
            showToast('Полечка: Легенда!', 'success');
          }
        }
      }
      if (player.activeSpirits.includes('morty') && !isSpiritOnCooldown('morty')) {
        player.mortyTrauma++;
        if (player.mortyTrauma >= 100 && player.mortyTrauma < 300 && player.mortyTrauma % 5 === 0) {
          showToast('Морти становится сильнее...', 'success');
        }
        if (player.mortyTrauma === 100) showToast('Морти: Напарник!', 'success');
        if (player.mortyTrauma === 300) showToast('Морти: Легенда!', 'success');
      }
      if (!wasBoss) {
        if (Math.random() < 0.05) {
          const ex = player.inventory.find(function (i) { return i.name === 'Ключ Босса'; });
          if (ex) ex.count++; else player.inventory.push({ name: 'Ключ Босса', count: 1 });
          addLog('🗝️ Выпал Ключ Босса!', 'lvl');
        }
        if (player.location === 'anomaly' && Math.random() < 0.1) {
          const ex = player.inventory.find(function (i) { return i.name === 'Деталь пушки'; });
          if (ex) ex.count++; else player.inventory.push({ name: 'Деталь пушки', count: 1 });
          player.rickParts = Math.min(3, (player.rickParts || 0) + 1);
          addLog('🔩 Выпала Деталь пушки! (' + player.rickParts + '/3)', 'lvl');
        }
        if (player.level >= 20 && Math.random() < 0.05) {
          const sg = SPIRIT_ITEMS[Math.floor(Math.random() * SPIRIT_ITEMS.length)];
          const ex = player.inventory.find(function (i) { return i.name === sg.id; });
          if (ex) ex.count++; else player.inventory.push({ name: sg.id, count: 1 });
          addLog('🐾 Выпал предмет для спирита: ' + sg.name, 'lvl');
        }
      }
      const dropped = [];
      if (wasBoss && Math.random() < 0.4) {
        const ex = player.inventory.find(function (i) { return i.name === 'Крутка Спирита'; });
        if (ex) ex.count++; else player.inventory.push({ name: 'Крутка Спирита', count: 1 });
        dropped.push('🎰 1 Крутка Спирита');
      }
      if (wasBoss && Math.random() < 0.3) {
        const bi = GENERATED_ITEMS.filter(function (i) { return player.level >= i.reqLvl; });
        if (bi.length > 0) {
          const rbi = bi[Math.floor(Math.random() * bi.length)];
          const ex = player.inventory.find(function (i) { return i.name === rbi.id; });
          if (ex) ex.count++; else player.inventory.push({ name: rbi.id, count: 1 });
          dropped.push(rbi.icon + ' ' + rbi.name);
        }
      }
      if (wasBoss) {
        const da = 15 + Math.floor(Math.random() * 11);
        const ed = player.inventory.find(function (i) { return i.name === 'Пыль Древних'; });
        if (ed) ed.count += da; else player.inventory.push({ name: 'Пыль Древних', count: da });
        dropped.push('✨ ' + da + ' Пыли Древних');
        if (player.location === 'abyss') {
          const sa = 1 + Math.floor(Math.random() * 3);
          const es = player.inventory.find(function (i) { return i.name === 'Обломок Бездны'; });
          if (es) es.count += sa; else player.inventory.push({ name: 'Обломок Бездны', count: sa });
          dropped.push('💎 ' + sa + ' Обломков Бездны');
        }
        if (player.location === 'anomaly') {
          const ex = player.inventory.find(function (i) { return i.name === 'Деталь пушки'; });
          if (ex) ex.count++; else player.inventory.push({ name: 'Деталь пушки', count: 1 });
          player.rickParts = Math.min(3, (player.rickParts || 0) + 1);
          dropped.push('🔩 Деталь пушки (' + player.rickParts + '/3)');
        }
      }
      const autoSold = autoSellJunk();
      if (wasBoss) {
        if (els.bossWinName) els.bossWinName.textContent = monster.name;
        if (els.bossWinLoot) els.bossWinLoot.innerHTML = dropped.map(function (l) { return '<div style="margin-bottom:5px;">' + l + '</div>'; }).join('');
        if (els.bossWinModal) els.bossWinModal.classList.remove('hidden');
        addLog('💀 <b>' + monster.name + '</b> ПОВЕРЖЕН!', 'lvl');
        tickCooldowns();
        isFighting = false;
        if (els.btnAttack) els.btnAttack.disabled = false;
        updateAllUI();
        return;
      }
      let ld = null;
      if (!wasBoss) {
        if (Math.random() < 0.2) {
          const da = 1 + Math.floor(Math.random() * 2);
          const ed = player.inventory.find(function (i) { return i.name === 'Пыль Древних'; });
          if (ed) ed.count += da; else player.inventory.push({ name: 'Пыль Древних', count: da });
        }
        if (player.level >= 50 && Math.random() < 0.1) ld = 'Кусок Мифа';
        else if (Math.random() < 0.5 && monster.loot && monster.loot.length > 0) ld = monster.loot[Math.floor(Math.random() * monster.loot.length)];
      }
      const autoLootActive = autoBattleInterval && player.settings.autoLoot;
      if (ld) {
        if (autoLootActive) {
          const ex = player.inventory.find(function (i) { return i.name === ld; });
          if (ex) ex.count++; else player.inventory.push({ name: ld, count: 1 });
          addLog('📦 Авто-лут: ' + ld, 'lvl');
          autoSellJunk();
          spawnMonster();
        } else {
          if (autoBattleInterval) stopAutoBattle();
          pendingLoot = ld;
          const id = GENERATED_ITEMS.find(function (i) { return i.id === pendingLoot; });
          els.lootDisplay.textContent = id ? (id.icon + ' ' + id.name) : ('📦 ' + pendingLoot);
          els.lootModal.classList.remove('hidden');
        }
      } else {
        addLog('💀 <b>' + monster.name + '</b> повержен!', 'heal');
        if (autoSold > 0) showToast('Авто-продажа: +' + autoSold + ' 💰', 'loot');
        spawnMonster();
      }
      tickCooldowns();
      isFighting = false;
      if (els.btnAttack) els.btnAttack.disabled = false;
      updateAllUI();
      return;
    }

    setTimeout(function () {
      if (!monster || monster.hp <= 0 || player.hp <= 0) {
        isFighting = false;
        updateAllUI();
        return;
      }
      if (activeBuffs.freeze > 0) {
        activeBuffs.freeze--;
        addLog('❄️ Моб заморожен и пропускает ход!', 'heal');
        tickCooldowns();
        isFighting = false;
        updateAllUI();
        return;
      }
      const sn = getPlayerStats();
      if (Math.random() < sn.dodge) {
        addLog('🌀 Ты уклонился!', 'dodge');
        tickCooldowns();
        isFighting = false;
        updateAllUI();
        return;
      }
      let md = Math.floor(monster.atk + Math.random() * 3);
      const isCritMob = Math.random() < 0.1;
      if (isCritMob) {
        md = Math.floor(md * 2);
        addLog('💥 КРИТ моба!', 'dmg');
      }
      if (activeBuffs.curse > 0) {
        md = Math.floor(md * 0.5);
        activeBuffs.curse--;
      }
      md = Math.max(1, md - sn.defense);
      if (activeBuffs.block > 0) {
        md = Math.floor(md * 0.5);
        activeBuffs.block = 0;
      }
      player.hp -= md;
      addLog(monster.name + ' бьет тебя на ' + md + ' урона.', 'dmg');
      if (Math.random() < 0.1) damageSpirit();
      if (player.hp <= 0) {
        player.hp = 0;
        if (autoBattleInterval) {
          stopAutoBattle();
          addLog('⚠️ Ты погиб! Авто-бой остановлен.', 'dmg');
        }
        damageDurability(2);
      } else {
        if (player.class === 'doctor') {
          const heal = Math.floor(sn.maxHp * 0.05);
          player.hp = Math.min(sn.maxHp, player.hp + heal);
        }
        tryAutoPotion();
      }
      tickCooldowns();
      isFighting = false;
      markDirty();
      updateAllUI();
    }, 600);
  }

  if (els.btnFlee) els.btnFlee.addEventListener('click', function () {
    if (isFighting || !monster) return;
    if (fledThisMonster) { showToast('Уже пробовал сбежать', 'error'); return; }
    if (player.hp >= getPlayerStats().maxHp * 0.5) { showToast('Побег доступен при HP < 50%', 'error'); return; }
    fledThisMonster = true;
    if (Math.random() < 0.5) {
      damageDurability(5);
      addLog('🏃 Ты сбежал из боя!', 'lvl');
      showToast('Побег удался!', 'success');
      goToHub();
    } else {
      addLog('🏃 Побег не удался!', 'dmg');
      showToast('Побег не удался!', 'error');
      const md = Math.floor(monster.atk * 0.5);
      player.hp = Math.max(1, player.hp - md);
      addLog(monster.name + ' бьет тебя на ' + md + ' урона.', 'dmg');
      updateAllUI();
    }
  });

  if (els.btnBossClose) els.btnBossClose.addEventListener('click', function () {
    els.bossWinModal.classList.add('hidden');
    spawnMonster();
  });

  els.btnAttack.addEventListener('click', function () {
    if (autoBattleInterval) stopAutoBattle();
    isFighting = false;
    doAttack();
  });

  els.btnAuto.addEventListener('click', function () {
    if (autoBattleInterval) { stopAutoBattle(); }
    else {
      if (player.hp <= 0) { showToast('Ты мёртв', 'error'); return; }
      if (!monster) { showToast('Нет моба', 'error'); return; }
      els.btnAuto.classList.add('auto-active');
      els.btnAuto.textContent = '⏹️ Стоп';
      autoBattleInterval = setInterval(function () {
        if (player.hp < getPlayerStats().maxHp * 0.2) {
          stopAutoBattle();
          addLog('⚠️ ОПАСНО! HP < 20%. Авто-бой выключен.', 'dmg');
          showToast('Опасно! Авто-бой выключен', 'error');
          return;
        }
        if (!isFighting && monster && monster.hp > 0 && player.hp > 0) doAttack();
      }, 1500);
    }
  });

  function stopAutoBattle() {
    if (autoBattleInterval) {
      clearInterval(autoBattleInterval);
      autoBattleInterval = null;
      els.btnAuto.classList.remove('auto-active');
      els.btnAuto.textContent = '⚡ Авто';
    }
  }

  els.btnRun.addEventListener('click', function () {
    if (isFighting) return;
    if (player.hp <= 0) {
      const st = getPlayerStats();
      player.hp = st.maxHp;
      player.gold = Math.floor(player.gold * 0.5);
      player.location = 'village';
      markDirty();
      goToHub();
      addLog('✨ Воскрес в деревне.', 'lvl');
    } else {
      goToHub();
    }
    updateAllUI();
  });

  els.btnPotion.addEventListener('click', function () {
    if (player.hp <= 0) { showToast('Ты мёртв', 'error'); return; }
    if (player.hp >= getPlayerStats().maxHp) { showToast('HP полное!', 'error'); return; }
    els.potionList.innerHTML = '';
    let hasPotions = false;
    POTIONS.forEach(function (pot) {
      if (pot.isRevive) return;
      const inv = player.inventory.find(function (i) { return i.name === pot.name; });
      if (inv && inv.count > 0) {
        hasPotions = true;
        const div = document.createElement('div');
        div.className = 'potion-item';
        div.innerHTML = '<div class="potion-item__info"><b>' + pot.name + '</b><span>' + (pot.heal >= 9999 ? 'Полное HP' : '+' + pot.heal + ' HP') + '</span></div><div class="potion-item__count">x' + inv.count + '</div>';
        div.onclick = function () {
          const st = getPlayerStats();
          player.hp = Math.min(st.maxHp, player.hp + pot.heal);
          inv.count--;
          if (inv.count <= 0) {
            const idx = player.inventory.indexOf(inv);
            player.inventory.splice(idx, 1);
          }
          addLog('🧪 Выпил ' + pot.name + '.', 'heal');
          showToast('Выпил ' + pot.name, 'success');
          els.potionModal.classList.add('hidden');
          markDirty();
          updateAllUI();
        };
        els.potionList.appendChild(div);
      }
    });
    if (!hasPotions) els.potionList.innerHTML = '<p style="color:var(--text-dim);text-align:center;">Нет зелий</p>';
    els.potionModal.classList.remove('hidden');
  });

  if (els.btnPotionCancel) els.btnPotionCancel.addEventListener('click', function () {
    els.potionModal.classList.add('hidden');
  });

  els.btnLootTake.addEventListener('click', function () {
    if (pendingLoot) {
      const ex = player.inventory.find(function (i) { return i.name === pendingLoot; });
      if (ex) ex.count++; else player.inventory.push({ name: pendingLoot, count: 1 });
      addLog('📦 Ты подобрал: ' + pendingLoot, 'lvl');
      showToast('Подобрано!', 'loot');
      markDirty();
    }
    els.lootModal.classList.add('hidden');
    pendingLoot = null;
    spawnMonster();
    updateAllUI();
  });

  els.btnLootSkip.addEventListener('click', function () {
    els.lootModal.classList.add('hidden');
    pendingLoot = null;
    addLog('Выбросил лут.', '');
    showToast('Лут выброшен', 'error');
    spawnMonster();
  });

  els.btnDaily.addEventListener('click', function () {
    const now = Date.now();
    const cd = 86400000;
    if (now - player.lastDaily <= cd) { showToast('Уже получено!', 'error'); return; }
    player.lastDaily = now;
    const rb = BADGES[Math.floor(Math.random() * BADGES.length)];
    player.activeBadges.push({ id: rb.id, expire: now + cd });
    const ex = player.inventory.find(function (i) { return i.name === 'Крутка Спирита'; });
    if (ex) ex.count++; else player.inventory.push({ name: 'Крутка Спирита', count: 1 });
    addLog('🎁 Ежедневка: бейдж "' + rb.name + '" + 1 крутка!', 'lvl');
    showToast('Бейдж + 1 крутка', 'loot');
    markDirty();
    updateAllUI();
  });

  els.tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      els.tabBtns.forEach(function (b) { b.classList.remove('active'); });
      els.panels.forEach(function (p) { p.classList.remove('active'); });
      btn.classList.add('active');
      const panel = document.getElementById('panel-' + btn.dataset.tab);
      if (panel) panel.classList.add('active');
    });
  });

  els.bagTabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      els.bagTabBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentBagTab = btn.dataset.bagTab;
      renderBag();
    });
  });

  function startFight(locId) {
    const loc = LOCATIONS[locId];
    if (!loc) return;
    if (player.level < loc.req) { showToast('Нужен ' + loc.req + ' уровень!', 'error'); return; }
    if (player.hp <= 0) { showToast('Ты мёртв! Отдохни в Деревне.', 'error'); return; }
    player.location = locId;
    if (els.fightLocation) {
      const icons = { forest: '🌲', cave: '🦇', castle: '🏰', abyss: '🌀', anomaly: '🌌' };
      els.fightLocation.textContent = (icons[locId] || '') + ' ' + loc.name;
      els.fightLocation.style.color = loc.accent;
      els.fightLocation.style.textShadow = '0 0 12px ' + loc.accent + '88';
    }
    document.documentElement.style.setProperty('--accent', loc.accent);
    document.body.classList.add('rpg-mode');
    document.body.classList.remove('in-forest', 'in-cave', 'in-castle', 'in-abyss', 'in-anomaly');
    if (locId === 'forest') document.body.classList.add('in-forest');
    if (locId === 'cave') document.body.classList.add('in-cave');
    if (locId === 'castle') document.body.classList.add('in-castle');
    if (locId === 'abyss') document.body.classList.add('in-abyss');
    if (locId === 'anomaly') document.body.classList.add('in-abyss');
    if (player.restTimer > 0) {
      player.restTimer = 0;
      player.restEnd = 0;
      if (restInterval) clearInterval(restInterval);
      els.btnRest.textContent = '⏳ Отдых (5:00)';
      els.btnRest.disabled = false;
      addLog('Отдых прерван.', '');
    }
    els.screenHub.classList.remove('active');
    els.screenFight.classList.add('active');
    player.activeSpirits.forEach(function (sId) {
      if (!isSpiritOnCooldown(sId) && player.spiritHp[sId] === undefined) {
        player.spiritHp[sId] = getSpiritHpMax(sId);
      }
    });
    spawnMonster();
  }

  document.querySelectorAll('.hub-loc-btn').forEach(function (btn) {
    if (btn.id === 'btn-anomaly') return;
    btn.addEventListener('click', function () { startFight(btn.dataset.loc); });
  });

  if (els.btnAnomaly) els.btnAnomaly.addEventListener('click', function () { startFight('anomaly'); });

  window.goToHub = function () {
    if (autoBattleInterval) stopAutoBattle();
    if (isFighting) return;
    els.screenFight.classList.remove('active');
    els.screenHub.classList.add('active');
    player.location = 'village';
    document.documentElement.style.setProperty('--accent', '#6aa9ff');
    document.body.classList.remove('rpg-mode', 'in-forest', 'in-cave', 'in-castle', 'in-abyss', 'in-anomaly');
    monster = null;
    if (player.restTimer <= 0 && player.hp < getPlayerStats().maxHp) startRest();
    updateAllUI();
  };

  window.craftItem = function (id) {
    const item = GENERATED_ITEMS.find(function (r) { return r.id === id; });
    if (!item || isItemOwned(id)) return;
    if (player.level < item.reqLvl) { showToast('Нужен ' + item.reqLvl + ' уровень!', 'error'); return; }
    if (!hasResources(item.craftCost)) { showToast('Не хватает золота или ресурсов!', 'error'); return; }
    player.gold -= item.craftCost.gold;
    item.craftCost.resources.forEach(function (r) {
      const inv = player.inventory.find(function (i) { return i.name === r.name; });
      if (inv) {
        inv.count -= r.count;
        if (inv.count <= 0) { const idx = player.inventory.indexOf(inv); player.inventory.splice(idx, 1); }
      }
    });
    const ex = player.inventory.find(function (i) { return i.name === id; });
    if (ex) ex.count++; else player.inventory.push({ name: id, count: 1 });
    setDurability(id, 100);
    addLog('🛠️ Скрафчено: ' + item.name + '!', 'lvl');
    showToast('Создано: ' + item.name, 'success');
    markDirty();
    updateAllUI();
  };

  window.buyShopItem = function (id) {
    const item = GENERATED_ITEMS.find(function (r) { return r.id === id; });
    if (!item) return;
    if (item.rarity !== 'green' && item.rarity !== 'blue') return;
    if (player.level < item.reqLvl) { showToast('Нужен ' + item.reqLvl + ' уровень!', 'error'); return; }
    if (player.gold < item.price) { showToast('Недостаточно золота!', 'error'); return; }
    player.gold -= item.price;
    const ex = player.inventory.find(function (i) { return i.name === id; });
    if (ex) ex.count++; else player.inventory.push({ name: id, count: 1 });
    setDurability(id, 100);
    addLog('🛒 Куплено: ' + item.name + '!', 'lvl');
    showToast('Куплено: ' + item.name, 'success');
    markDirty();
    updateAllUI();
  };

  window.equipItem = function (id, idx) {
    const item = GENERATED_ITEMS.find(function (r) { return r.id === id; });
    if (!item) return;
    if (player.equipped[item.slot]) {
      const oid = player.equipped[item.slot];
      const oe = player.inventory.find(function (i) { return i.name === oid; });
      if (oe) oe.count++; else player.inventory.push({ name: oid, count: 1 });
    }
    player.equipped[item.slot] = id;
    if (player.inventory[idx]) {
      player.inventory[idx].count--;
      if (player.inventory[idx].count <= 0) player.inventory.splice(idx, 1);
    }
    const st = getPlayerStats();
    if (player.hp > st.maxHp) player.hp = st.maxHp;
    markDirty();
    updateAllUI();
  };

  window.unequipSlot = function (slotId) {
    const id = player.equipped[slotId];
    if (!id) return;
    const ex = player.inventory.find(function (i) { return i.name === id; });
    if (ex) ex.count++; else player.inventory.push({ name: id, count: 1 });
    player.equipped[slotId] = null;
    const st = getPlayerStats();
    if (player.hp > st.maxHp) player.hp = st.maxHp;
    markDirty();
    updateAllUI();
  };

  window.discardItem = function (idx) {
    const item = player.inventory[idx];
    if (!item) return;
    item.count--;
    if (item.count <= 0) player.inventory.splice(idx, 1);
    addLog('Выбросил 1 шт: ' + item.name, '');
    showToast('Выбросил: ' + item.name, 'error');
    markDirty();
    updateAllUI();
  };

  window.useGachaFromBag = function () {
    const tab = document.querySelector('.rpg-tab[data-tab="gacha"]');
    if (tab) tab.click();
  };

  window.removeSpiritSlot = function (i) {
    player.activeSpirits.splice(i, 1);
    markDirty();
    updateAllUI();
  };

  function startRest() {
    player.restEnd = Date.now() + 300000;
    player.restTimer = 300;
    markDirty();
    saveGame();
    els.btnRest.disabled = true;
    if (restInterval) clearInterval(restInterval);
    restInterval = setInterval(function () {
      const left = Math.max(0, Math.ceil((player.restEnd - Date.now()) / 1000));
      player.restTimer = left;
      markDirty();
      saveGame();
      if (left <= 0) {
        clearInterval(restInterval);
        player.restTimer = 0;
        player.restEnd = 0;
        const st = getPlayerStats();
        player.hp = st.maxHp;
        player.mana = maxManaForPlayer();
        player.spiritCooldowns = {};
        player.spiritHp = {};
        els.btnRest.textContent = '✅ HP Восстановлено!';
        els.btnRest.style.borderColor = '#4ade80';
        els.btnRest.style.color = '#4ade80';
        addLog('✨ Ты отдохнул и восстановил HP!', 'heal');
        showToast('HP полностью восстановлено!', 'success');
        markDirty();
        updateAllUI();
      } else {
        const m = Math.floor(left / 60);
        const s = left % 60;
        els.btnRest.textContent = '⏳ Отдых (' + m + ':' + (s < 10 ? '0' + s : s) + ')';
      }
    }, 1000);
  }

  function checkRestTimer() {
    if (player.restEnd && player.restEnd > Date.now()) {
      els.btnRest.disabled = true;
      const left = Math.max(0, Math.ceil((player.restEnd - Date.now()) / 1000));
      player.restTimer = left;
      const m = Math.floor(left / 60);
      const s = left % 60;
      els.btnRest.textContent = '⏳ Отдых (' + m + ':' + (s < 10 ? '0' + s : s) + ')';
      if (restInterval) clearInterval(restInterval);
      restInterval = setInterval(function () {
        const ln = Math.max(0, Math.ceil((player.restEnd - Date.now()) / 1000));
        player.restTimer = ln;
        markDirty();
        saveGame();
        if (ln <= 0) {
          clearInterval(restInterval);
          player.restTimer = 0;
          player.restEnd = 0;
          const st = getPlayerStats();
          player.hp = st.maxHp;
          player.mana = maxManaForPlayer();
          player.spiritCooldowns = {};
          player.spiritHp = {};
          els.btnRest.textContent = '✅ HP Восстановлено!';
          els.btnRest.style.borderColor = '#4ade80';
          els.btnRest.style.color = '#4ade80';
          markDirty();
          updateAllUI();
        } else {
          const m2 = Math.floor(ln / 60);
          const s2 = ln % 60;
          els.btnRest.textContent = '⏳ Отдых (' + m2 + ':' + (s2 < 10 ? '0' + s2 : s2) + ')';
        }
      }, 1000);
    } else {
      player.restTimer = 0;
      player.restEnd = 0;
      els.btnRest.disabled = false;
      els.btnRest.textContent = '⏳ Отдых (5:00)';
    }
  }

  els.btnRest.addEventListener('click', function () {
    if (player.restTimer > 0) return;
    if (player.hp >= getPlayerStats().maxHp) { showToast('HP уже полное!', 'error'); return; }
    startRest();
  });

  function openClassModal() {
    els.classListEl.innerHTML = '';
    Object.keys(CLASSES).forEach(function (id) {
      const c = CLASSES[id];
      const div = document.createElement('div');
      div.className = 'class-card';
      if (id === 'rick') {
        if (player.level < 80) return;
        if ((player.rickParts || 0) < 3) {
          div.style.opacity = '0.5';
          div.innerHTML = '<div class="class-card__icon">' + c.icon + '</div><h4>' + c.name + '</h4><p>Собери 3 Детали пушки (' + (player.rickParts || 0) + '/3)</p><div class="class-card__bonus">Фарми Аномалию 80+</div>';
          els.classListEl.appendChild(div);
          return;
        }
      }
      const label = ABILITY_LABELS[c.ability] || c.ability;
      div.innerHTML = '<div class="class-card__icon">' + c.icon + '</div><h4>' + c.name + '</h4><p>' + c.desc + '</p><div class="class-card__bonus">Активка: ' + label + '</div>';
      div.onclick = function () {
        player.class = id;
        player.classChangedAt = Date.now();
        player.mana = maxManaForPlayer();
        addLog('🎭 Ты выбрал класс: <b>' + c.name + '</b>!', 'lvl');
        showToast('Класс: ' + c.name, 'success');
        markDirty();
        els.classModal.classList.add('hidden');
        updateAllUI();
      };
      els.classListEl.appendChild(div);
    });
    els.classModal.classList.remove('hidden');
  }

  if (els.btnChooseClass) els.btnChooseClass.addEventListener('click', function () {
    if (player.level < 10) { showToast('Нужен 10 уровень!', 'error'); return; }
    openClassModal();
  });

  if (els.btnChangeClass) els.btnChangeClass.addEventListener('click', function () {
    const now = Date.now();
    const day = 86400000;
    if (now - player.classChangedAt < day && !IS_ADMIN) { showToast('Сменить класс можно раз в день!', 'error'); return; }
    if (player.gold < 5000 && !IS_ADMIN) { showToast('Нужно 5000 золота!', 'error'); return; }
    if (!IS_ADMIN) player.gold -= 5000;
    openClassModal();
  });

  if (els.btnClassCancel) els.btnClassCancel.addEventListener('click', function () {
    els.classModal.classList.add('hidden');
  });

  function openSpiritPicker(slotIndex) {
    const av = player.spirits.filter(function (id) { return !player.activeSpirits.includes(id); });
    if (av.length === 0) { showToast('Нет свободных питомцев', 'error'); return; }
    els.spiritPickList.innerHTML = '';
    av.forEach(function (sId) {
      const s = SPIRITS.find(function (x) { return x.id === sId; });
      const div = document.createElement('div');
      div.className = 'spirit-pick-card';
      div.innerHTML = '<div class="spirit-pick-card__icon">' + s.emoji + '</div><h5>' + s.name + '</h5><p>' + s.desc + '</p>';
      div.onclick = function () {
        player.activeSpirits[slotIndex] = sId;
        markDirty();
        els.spiritModal.classList.add('hidden');
        updateAllUI();
      };
      els.spiritPickList.appendChild(div);
    });
    els.spiritModal.classList.remove('hidden');
  }

  if (els.btnSpiritCancel) els.btnSpiritCancel.addEventListener('click', function () {
    els.spiritModal.classList.add('hidden');
  });

  if (IS_ADMIN) {
    const shop = document.getElementById('panel-shop');
    if (shop) {
      const ab = document.createElement('div');
      ab.style.cssText = 'margin-top:20px;padding:15px;border:1px dashed #fbbf24;border-radius:10px;background:rgba(251,191,36,0.05);';
      ab.innerHTML = '<p style="color:#fbbf24;margin:0 0 10px;font-size:0.9rem;">🔧 Админ-панель</p>' +
        '<button class="btn" id="btn-admin-lvl" style="border-color:#fbbf24;color:#fbbf24;margin-right:10px;">+10 LVL</button>' +
        '<button class="btn" id="btn-admin-gold" style="border-color:#fbbf24;color:#fbbf24;margin-right:10px;">+10 000 💰</button>' +
        '<button class="btn" id="btn-admin-tickets" style="border-color:#fbbf24;color:#fbbf24;">+10 🎰</button>';
      shop.querySelector('.game__panel').appendChild(ab);
      document.getElementById('btn-admin-lvl').addEventListener('click', function () {
        if (!IS_ADMIN) return;
        for (let i = 0; i < 10; i++) {
          if (player.level >= 80) break;
          player.level++;
          player.maxHp += 20;
          player.atk += 5;
          player.nextXp = Math.floor(50 * Math.pow(1.12, player.level - 1));
        }
        player.xp = 0;
        player.hp = getPlayerStats().maxHp;
        player.mana = maxManaForPlayer();
        addLog('🔧 [ADMIN] +10 уровней (теперь ' + player.level + ' lvl)', 'lvl');
        markDirty();
        updateAllUI();
      });
      document.getElementById('btn-admin-gold').addEventListener('click', function () {
        if (!IS_ADMIN) return;
        player.gold += 10000;
        addLog('🔧 [ADMIN] +10000 Золота', 'lvl');
        markDirty();
        updateAllUI();
      });
      document.getElementById('btn-admin-tickets').addEventListener('click', function () {
        if (!IS_ADMIN) return;
        const ex = player.inventory.find(function (i) { return i.name === 'Крутка Спирита'; });
        if (ex) ex.count += 10; else player.inventory.push({ name: 'Крутка Спирита', count: 10 });
        addLog('🔧 [ADMIN] +10 круток', 'lvl');
        showToast('+10 круток', 'loot');
        markDirty();
        updateAllUI();
      });
    }
  }

  els.forgeClassFilters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      els.forgeClassFilters.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentForgeClass = btn.dataset.filter;
      renderForge();
    });
  });

  els.forgeSlotFilters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      els.forgeSlotFilters.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentForgeSlot = btn.dataset.slot;
      renderForge();
    });
  });

  els.shopClassFilters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      els.shopClassFilters.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentShopClass = btn.dataset.shopFilter;
      renderShopGear();
    });
  });

  els.shopTypeTabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      els.shopTypeTabs.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentShopType = btn.dataset.type;
      renderShopGear();
    });
  });

  const fcg = document.getElementById('forge-class-filter');
  if (fcg) {
    const cb = document.createElement('button');
    cb.className = 'btn forge-filter-btn';
    cb.textContent = '✅ Можно скрафтить';
    cb.id = 'btn-forge-craftable';
    cb.addEventListener('click', function () {
      forgeOnlyCraftable = !forgeOnlyCraftable;
      cb.classList.toggle('active', forgeOnlyCraftable);
      renderForge();
    });
    fcg.appendChild(cb);
  }

  const forgePanelEl = document.querySelector('#panel-forge .game__panel');
  if (forgePanelEl) {
    const sb = document.createElement('button');
    sb.className = 'btn';
    sb.id = 'btn-forge-sharp-list';
    sb.textContent = '⚡ Заточка предметов';
    sb.style.cssText = 'display:block;margin:0 auto 16px;border-color:#a855f7;color:#a855f7;width:100%;max-width:320px;';
    sb.addEventListener('click', openSharpListModal);
    const h3 = forgePanelEl.querySelector('h3');
    if (h3) h3.after(sb); else forgePanelEl.prepend(sb);
  }

  function ensureSharpListModal() {
    if (sharpListModalEl) return sharpListModalEl;
    const m = document.createElement('div');
    m.id = 'sharp-list-modal';
    m.className = 'loot-modal hidden';
    m.innerHTML = '<div class="loot-modal__box" style="max-width:520px;width:92%;text-align:left;">' +
      '<h3 style="text-align:center;">⚡ Заточка предметов</h3>' +
      '<div id="sharp-list-content" style="max-height:60vh;overflow-y:auto;margin-bottom:16px;"></div>' +
      '<div class="game__controls"><button class="btn" id="btn-sharp-list-close" style="border-color:#ff7a7a;color:#ff7a7a;">Закрыть</button></div></div>';
    document.body.appendChild(m);
    m.querySelector('#btn-sharp-list-close').addEventListener('click', function () { m.classList.add('hidden'); });
    m.addEventListener('click', function (e) { if (e.target === m) m.classList.add('hidden'); });
    sharpListModalEl = m;
    return m;
  }

  function openSharpListModal() {
    const m = ensureSharpListModal();
    const c = m.querySelector('#sharp-list-content');
    c.innerHTML = '';
    const items = [];
    Object.entries(player.equipped).forEach(function (pair) {
      if (!pair[1]) return;
      const it = GENERATED_ITEMS.find(function (g) { return g.id === pair[1]; });
      if (it) items.push({ item: it, equipped: true });
    });
    player.inventory.forEach(function (inv) {
      const it = GENERATED_ITEMS.find(function (g) { return g.id === inv.name; });
      if (it) items.push({ item: it, equipped: false, count: inv.count });
    });
    if (items.length === 0) {
      c.innerHTML = '<p style="text-align:center;color:var(--text-dim);">Нечего точить</p>';
    } else {
      const dust = (player.inventory.find(function (i) { return i.name === 'Пыль Древних'; }) || {}).count || 0;
      const di = document.createElement('p');
      di.style.cssText = 'text-align:center;font-size:0.85rem;color:var(--text-dim);margin-bottom:12px;';
      di.innerHTML = 'У тебя: <b style="color:#a855f7;">✨ ' + dust + '</b> Пыли Древних';
      c.appendChild(di);
      items.forEach(function (obj) {
        const item = obj.item;
        const rar = RARITIES[item.rarity];
        const sl = getSharpLevel(item.id);
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;margin-bottom:8px;background:var(--glass);border:1px solid ' + rar.color + ';border-radius:10px;';
        const info = document.createElement('div');
        info.style.cssText = 'min-width:0;flex:1;';
        info.innerHTML = '<div style="color:' + rar.color + ';font-weight:700;font-size:0.9rem;' + (sl > 0 ? 'background:linear-gradient(90deg,#a855f7,#ec4899);-webkit-background-clip:text;-webkit-text-fill-color:transparent;' : '') + '">' + item.icon + ' ' + item.name + (sl > 0 ? ' +' + sl : '') + '</div>' +
          '<div style="font-size:0.7rem;color:var(--text-dim);">' + SLOT_NAMES[item.slot] + (obj.equipped ? ' • надето' : (obj.count > 1 ? ' • x' + obj.count : '')) + '</div>';
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.style.cssText = 'padding:6px 10px;font-size:0.8rem;border-color:#a855f7;color:#a855f7;flex-shrink:0;';
        btn.textContent = 'Точить';
        btn.addEventListener('click', function () {
          m.classList.add('hidden');
          window.openSharpModal(item.id);
        });
        row.appendChild(info);
        row.appendChild(btn);
        c.appendChild(row);
      });
    }
    m.classList.remove('hidden');
  }

  window.openBagFightModal = function () {
    if (!els.bagFightModal) return;
    const c = els.bagFightContent;
    c.innerHTML = '';
    const titleGear = document.createElement('div');
    titleGear.className = 'fight-bag-section-title';
    titleGear.textContent = 'Надетая экипировка';
    c.appendChild(titleGear);
    let anyEquipped = false;
    SLOTS.forEach(function (slotId) {
      const id = player.equipped[slotId];
      if (!id) return;
      const g = GENERATED_ITEMS.find(function (r) { return r.id === id; });
      if (!g) return;
      anyEquipped = true;
      const rar = RARITIES[g.rarity];
      const dur = getDurability(g.id);
      const row = document.createElement('div');
      row.className = 'bag-item';
      row.style.borderColor = rar.color;
      row.innerHTML = '<div style="display:flex;flex-direction:column;text-align:left;"><span style="color:' + rar.color + ';font-weight:bold;">' + g.icon + ' ' + g.name + '</span><span style="font-size:0.75rem;color:var(--text-dim);">' + SLOT_NAMES[g.slot] + ' • ' + dur + '%</span></div>' +
        '<button class="btn" onclick="unequipSlot(\'' + slotId + '\');window.openBagFightModal();" style="padding:4px 8px;font-size:0.8rem;border-color:#ff7a7a;color:#ff7a7a;">Снять</button>';
      c.appendChild(row);
    });
    if (!anyEquipped) c.insertAdjacentHTML('beforeend', '<p style="font-size:0.8rem;color:var(--text-dim);">Пусто</p>');

    const titleGearBag = document.createElement('div');
    titleGearBag.className = 'fight-bag-section-title';
    titleGearBag.textContent = 'Снаряжение в рюкзаке';
    c.appendChild(titleGearBag);
    const gearBag = player.inventory.filter(function (it) {
      return !!GENERATED_ITEMS.find(function (g) { return g.id === it.name; });
    });
    if (gearBag.length === 0) c.insertAdjacentHTML('beforeend', '<p style="font-size:0.8rem;color:var(--text-dim);">Нет снаряжения</p>');
    gearBag.forEach(function (it) {
      const g = GENERATED_ITEMS.find(function (r) { return r.id === it.name; });
      if (!g) return;
      const rar = RARITIES[g.rarity];
      const dur = getDurability(g.id);
      const idx = player.inventory.indexOf(it);
      const row = document.createElement('div');
      row.className = 'bag-item';
      row.style.borderColor = rar.color;
      row.innerHTML = '<div style="display:flex;flex-direction:column;text-align:left;"><span style="color:' + rar.color + ';font-weight:bold;">' + g.icon + ' ' + g.name + '</span><span style="font-size:0.75rem;color:var(--text-dim);">' + SLOT_NAMES[g.slot] + ' • ' + dur + '%</span></div>' +
        '<button class="btn" onclick="equipItem(\'' + g.id + '\',' + idx + ');window.openBagFightModal();" style="padding:4px 8px;font-size:0.8rem;border-color:' + rar.color + ';color:' + rar.color + ';">Надеть</button>';
      c.appendChild(row);
    });

    const titlePot = document.createElement('div');
    titlePot.className = 'fight-bag-section-title';
    titlePot.textContent = 'Зелья';
    c.appendChild(titlePot);
    let anyPot = false;
    POTIONS.forEach(function (pot) {
      const inv = player.inventory.find(function (i) { return i.name === pot.name; });
      if (!inv || inv.count <= 0) return;
      anyPot = true;
      const row = document.createElement('div');
      row.className = 'bag-item';
      const desc = pot.isRevive ? 'Воскрешение спирита' : (pot.heal >= 9999 ? 'Полное HP' : '+' + pot.heal + ' HP');
      row.innerHTML = '<div style="display:flex;flex-direction:column;text-align:left;"><span>' + pot.name + ' <b style="color:var(--accent);">x' + inv.count + '</b></span><span style="font-size:0.75rem;color:var(--text-dim);">' + desc + '</span></div>' +
        '<button class="btn" onclick="usePotionInFight(\'' + pot.id + '\')" style="padding:4px 8px;font-size:0.8rem;border-color:#4ade80;color:#4ade80;">' + (pot.isRevive ? 'Использовать' : 'Выпить') + '</button>';
      c.appendChild(row);
    });
    if (!anyPot) c.insertAdjacentHTML('beforeend', '<p style="font-size:0.8rem;color:var(--text-dim);">Нет зелий</p>');

    els.bagFightModal.classList.remove('hidden');
  };

  window.usePotionInFight = function (potId) {
    const pot = POTIONS.find(function (p) { return p.id === potId; });
    if (!pot) return;
    const inv = player.inventory.find(function (i) { return i.name === pot.name; });
    if (!inv || inv.count <= 0) return;
    if (pot.isRevive) {
      const dead = Object.keys(player.spiritCooldowns).find(function (id) { return isSpiritOnCooldown(id); });
      if (!dead) { showToast('Нет павших спиритов', 'error'); return; }
      inv.count--;
      if (inv.count <= 0) {
        const idx = player.inventory.indexOf(inv);
        player.inventory.splice(idx, 1);
      }
      delete player.spiritCooldowns[dead];
      player.spiritHp[dead] = getSpiritHpMax(dead);
      addLog('✨ Спирит воскрешён!', 'heal');
      showToast('Спирит воскрешён', 'success');
      markDirty();
      updateAllUI();
      window.openBagFightModal();
      return;
    }
    const st = getPlayerStats();
    if (player.hp >= st.maxHp) { showToast('HP полное!', 'error'); return; }
    player.hp = Math.min(st.maxHp, player.hp + pot.heal);
    inv.count--;
    if (inv.count <= 0) {
      const idx = player.inventory.indexOf(inv);
      player.inventory.splice(idx, 1);
    }
    addLog('🧪 Выпил ' + pot.name + '.', 'heal');
    showToast('Выпил ' + pot.name, 'success');
    markDirty();
    updateAllUI();
    window.openBagFightModal();
  };

  if (els.btnBagFight) els.btnBagFight.addEventListener('click', function () { window.openBagFightModal(); });
  if (els.btnBagFightClose) els.btnBagFightClose.addEventListener('click', function () { els.bagFightModal.classList.add('hidden'); });

  function addSpirit(id) {
    const s = SPIRITS.find(function (x) { return x.id === id; });
    if (!s) return;
    if (id === 'morty') {
      if (!player.spirits.includes('morty')) player.spirits.push('morty');
      addLog('👦 Получен Морти!', 'lvl');
      showToast('Новый спирит: Морти', 'loot');
      markDirty();
      return;
    }
    const c = (player.spiritCopies[id] || 0) + 1;
    player.spiritCopies[id] = c;
    if (c === 1) {
      if (!player.spirits.includes(id)) player.spirits.push(id);
      addLog('✨ Получен спирит: <b>' + s.name + '</b>!', 'lvl');
      showToast('Новый спирит: ' + s.name, 'loot');
    } else if (c === 3) {
      addLog('⭐ ' + s.name + ' эволюционировал (Эво 1)!', 'lvl');
      showToast(s.name + ': Эволюция 1!', 'success');
    } else if (c === 8) {
      addLog('🌟 ' + s.name + ' эволюционировал (Эво 2)!', 'lvl');
      showToast(s.name + ': Эволюция 2!', 'success');
    } else if (c > 8) {
      player.gold += 50;
      addLog('💰 Дубликат ' + s.name + ' → +50 золота', 'lvl');
      showToast('Дубликат → +50 💰', 'loot');
    } else {
      addLog('📦 Копия ' + s.name + ' (' + c + '/8)', '');
      showToast('Копия: ' + s.name + ' (' + c + '/8)', 'success');
    }
    markDirty();
  }

  function rollGacha(count) {
    const tickets = player.inventory.find(function (i) { return i.name === 'Крутка Спирита'; });
    if (!tickets || tickets.count < count) { showToast('Недостаточно круток!', 'error'); return; }
    tickets.count -= count;
    if (tickets.count <= 0) {
      const idx = player.inventory.indexOf(tickets);
      player.inventory.splice(idx, 1);
    }
    if (els.gachaAnimArea) els.gachaAnimArea.innerHTML = '';
    const results = [];
    for (let i = 0; i < count; i++) {
      const roll = Math.random();
      if (roll < 0.10) {
        const pool = SPIRITS.filter(function (s) { return !s.id.startsWith('polechka_') && s.id !== 'morty'; });
        const rs = pool[Math.floor(Math.random() * pool.length)];
        addSpirit(rs.id);
        results.push({ type: 'spirit', icon: rs.emoji, name: rs.name });
      } else if (roll < 0.15) {
        const ex = player.inventory.find(function (i) { return i.name === 'Руда Бездны'; });
        if (ex) ex.count++; else player.inventory.push({ name: 'Руда Бездны', count: 1 });
        results.push({ type: 'ore', icon: '💎', name: 'Руда Бездны' });
      } else {
        const g = 10 + Math.floor(Math.random() * 41);
        player.gold += g;
        results.push({ type: 'gold', icon: '💰', name: '+' + g + ' золота' });
      }
    }
    if (els.gachaAnimArea) {
      results.forEach(function (r, i) {
        setTimeout(function () {
          const sp = document.createElement('span');
          sp.textContent = r.icon;
          sp.title = r.name;
          els.gachaAnimArea.appendChild(sp);
        }, i * 150);
      });
    }
    markDirty();
    updateAllUI();
  }

  if (els.btnGacha1) els.btnGacha1.addEventListener('click', function () { rollGacha(1); });
  if (els.btnGacha10) els.btnGacha10.addEventListener('click', function () { rollGacha(10); });

  document.body.classList.remove('rpg-mode', 'in-forest', 'in-cave', 'in-castle', 'in-abyss', 'in-anomaly');
  loadGame();
  els.screenHub.classList.add('active');
  els.screenFight.classList.remove('active');

  setInterval(function () {
    updateDailyButton();
    updateClassBlock();
  }, 1000);

})();
