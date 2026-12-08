/* =========================================
   BEYOND THE STARS
   GAME STATE MANAGER

   Version : 1.0
   STEP    : 09

   Responsibilities:
   - Player Status
   - Survival System
   - Food Storage
   - Sleep System
   - Spaceship Status
   - Telescope Progress
   - Encyclopedia
   - Story Progress
   - Game Data Persistence
========================================= */


(() => {


/* =========================================
   01. GAME DATABASE
========================================= */


/* ---------- CHAPTER DATABASE ---------- */

const CHAPTERS = [

    {
        id: "prologue",
        title: "잊혀진 기억",
        description: "부모님과 함께했던 기억을 되찾는다."
    },

    {
        id: "departure",
        title: "별을 향한 출발",
        description: "우주선을 제작하고 지구를 찾아 떠난다."
    },

    {
        id: "survival",
        title: "고독한 우주 생활",
        description: "우주선 내부에서 생존한다."
    },

    {
        id: "exploration",
        title: "별들의 기록",
        description: "망원경으로 우주의 천체를 관측한다."
    },

    {
        id: "earth_discovery",
        title: "푸른 행성",
        description: "마침내 지구를 발견한다."
    },

    {
        id: "revelation",
        title: "진실",
        description: "DEV의 정체를 깨닫는다."
    },

    {
        id: "new_humanity",
        title: "새로운 시작",
        description: "새로운 인류를 위한 동료를 만든다."
    }

];


/* ---------- FOOD DATABASE ---------- */

const FOOD_DATABASE = {

    mealPack: {

        name: "우주 식량",

        description: "균형 잡힌 영양소가 포함된 식사",

        hunger: -35,

        health: 5,

        fatigue: 0

    },


    energyBar: {

        name: "에너지바",

        description: "간편하게 섭취할 수 있는 에너지 식품",

        hunger: -20,

        health: 0,

        fatigue: -5

    },


    fruitCup: {

        name: "과일 컵",

        description: "수분과 비타민이 풍부한 과일",

        hunger: -15,

        health: 8,

        fatigue: 0

    }

};


/* ---------- CELESTIAL DATABASE ---------- */

const CELESTIAL_CATALOG = [

    {
        id: "moon",
        name: "달",
        type: "위성",
        difficulty: 1
    },

    {
        id: "mars",
        name: "화성",
        type: "행성",
        difficulty: 2
    },

    {
        id: "jupiter",
        name: "목성",
        type: "행성",
        difficulty: 3
    },

    {
        id: "saturn",
        name: "토성",
        type: "행성",
        difficulty: 3
    },

    {
        id: "neptune",
        name: "해왕성",
        type: "행성",
        difficulty: 4
    },

    {
        id: "europa",
        name: "유로파",
        type: "위성",
        difficulty: 4
    },

    {
        id: "nebula",
        name: "성운",
        type: "성운",
        difficulty: 5
    },

    {
        id: "pulsar",
        name: "펄서",
        type: "중성자별",
        difficulty: 5
    },

    {
        id: "exoplanet",
        name: "외계 행성",
        type: "외계 행성",
        difficulty: 6
    },

    {
        id: "blackhole",
        name: "블랙홀",
        type: "블랙홀",
        difficulty: 7
    }

];


/* =========================================
   02. DEFAULT GAME STATE
========================================= */


function createDefaultState() {

    return {

        schemaVersion: 1,

        sessionStarted: false,

        gameOver: false,


        /* ---------- STORY ---------- */

        story: {

            currentChapter: "prologue",

            completedChapters: [],

            flags: {

                parentsMemoriesRestored: false,

                shipCompleted: false,

                earthCoordinatesUnlocked: false,

                allCelestialBodiesDiscovered: false,

                earthDiscovered: false,

                devIdentityRevealed: false,

                aiCompanionCreated: false,

                storyCompleted: false

            }

        },


        /* ---------- PLAYER ---------- */

        player: {

            name: "DEV",

            health: 100,

            maxHealth: 100,

            hunger: 15,

            fatigue: 10

        },


        /* ---------- FOOD STORAGE ---------- */

        foodStorage: {

            mealPack: 5,

            energyBar: 3,

            fruitCup: 2

        },


        /* ---------- SPACESHIP ---------- */

        ship: {

            hull: 100,

            oxygen: 100,

            power: 100,

            fuel: 100,


            systems: {

                lifeSupport: "online",

                telescope: "online",

                bedroom: "online",

                foodStorage: "online"

            }

        },


        /* ---------- TELESCOPE ---------- */

        telescope: {

            isOpen: false,

            isScanning: false,

            targetId: null,

            scanProgress: 0,

            observationsCompleted: 0

        },


        /* ---------- ENCYCLOPEDIA ---------- */

        encyclopedia: {

            discovered: [],

            total: CELESTIAL_CATALOG.length,

            completionRewardClaimed: false

        },


        /* ---------- GAME STATISTICS ---------- */

        statistics: {

            playSeconds: 0,

            mealsConsumed: 0,

            sleepSessions: 0,

            observations: 0,

            damageTaken: 0

        },


        lastUpdatedAt: Date.now()

    };

}


let state = createDefaultState();


let initialized = false;

let survivalTimer = null;

let lastTickTime = null;

let gameOverTriggered = false;


/* =========================================
   03. UTILITY FUNCTIONS
========================================= */


function clone(data) {

    if (typeof structuredClone === "function") {

        return structuredClone(data);

    }

    return JSON.parse(JSON.stringify(data));

}


function clamp(value, min, max) {

    return Math.max(

        min,

        Math.min(max, value)

    );

}


function emit(eventName, data = {}) {

    if (

        window.BTS &&

        window.BTS.events

    ) {

        window.BTS.events.emit(

            eventName,

            data

        );

    }

}


function notify(message, type = "info") {

    if (

        window.BTS &&

        window.BTS.ui

    ) {

        window.BTS.ui.notify(

            message,

            type

        );

    }

}


function stateChanged(section, details = {}) {

    state.lastUpdatedAt = Date.now();


    emit("bts:statechange", {

        section,

        details,

        state: clone(state)

    });

}


/* =========================================
   04. PLAYER STATUS SYSTEM
========================================= */


const PlayerManager = {


    getStatus() {

        return clone(state.player);

    },


    setStatus(status, value) {

        if (!(status in state.player)) {

            return false;

        }


        if (status === "name") {

            state.player.name = String(value);

        }


        if (status === "health") {

            state.player.health = clamp(

                Number(value),

                0,

                state.player.maxHealth

            );

        }


        if (status === "hunger") {

            state.player.hunger = clamp(

                Number(value),

                0,

                100

            );

        }


        if (status === "fatigue") {

            state.player.fatigue = clamp(

                Number(value),

                0,

                100

            );

        }


        this.checkDeath();


        stateChanged("player", {

            status,

            value

        });


        emit("bts:playerchange", {

            player: clone(state.player)

        });


        return true;

    },


    adjustStatus(status, amount) {

        if (!(status in state.player)) {

            return false;

        }


        if (status === "name" || status === "maxHealth") {

            return false;

        }


        return this.setStatus(

            status,

            state.player[status] + amount

        );

    },


    heal(amount) {

        return this.adjustStatus(

            "health",

            Math.abs(amount)

        );

    },


    damage(amount, reason = "unknown") {

        const damage = Math.abs(amount);

        state.statistics.damageTaken += damage;


        this.adjustStatus(

            "health",

            -damage

        );


        emit("bts:playerdamage", {

            amount: damage,

            reason,

            health: state.player.health

        });

    },


    checkDeath() {

        if (state.player.health > 0) return;


        if (gameOverTriggered) return;


        gameOverTriggered = true;

        state.gameOver = true;


        emit("bts:playerdeath", {

            reason: "health_depleted"

        });


        emit("bts:gameover");

        notify(

            "DEV의 체력이 모두 소진되었습니다.",

            "error"

        );

    },


    reset() {

        state.player = createDefaultState().player;

        state.gameOver = false;

        gameOverTriggered = false;


        stateChanged("player");

    }

};


/* =========================================
   05. SURVIVAL SYSTEM
========================================= */


/*
    Hunger:
    0   = 배부름
    100 = 극심한 배고픔

    Fatigue:
    0   = 피로 없음
    100 = 극심한 피로

    Survival updates every second.
*/


const SurvivalManager = {


    hungerRate: 0.055,

    fatigueRate: 0.035,


    init() {

        if (survivalTimer) return;


        survivalTimer = setInterval(

            () => {

                this.update();

            },

            1000

        );

    },


    update() {

        if (!state.sessionStarted) return;

        if (state.gameOver) return;


        if (!window.BTS) return;

        if (window.BTS.app.paused) return;

        if (!window.BTS.app.started) return;


        if (window.BTS.app.currentScene === "title") {

            return;

        }


        if (document.hidden) return;


        const now = Date.now();


        if (!lastTickTime) {

            lastTickTime = now;

            return;

        }


        const delta = Math.min(

            5,

            (now - lastTickTime) / 1000

        );


        lastTickTime = now;


        state.statistics.playSeconds += delta;


        /* HUNGER */

        state.player.hunger = clamp(

            state.player.hunger +

            this.hungerRate * delta,

            0,

            100

        );


        /* FATIGUE */

        state.player.fatigue = clamp(

            state.player.fatigue +

            this.fatigueRate * delta,

            0,

            100

        );


        /* CRITICAL HUNGER */

        if (state.player.hunger >= 90) {

            PlayerManager.damage(

                0.15 * delta,

                "starvation"

            );

        }


        /* EXTREME FATIGUE */

        if (state.player.fatigue >= 95) {

            PlayerManager.damage(

                0.10 * delta,

                "exhaustion"

            );

        }


        emit("bts:needsupdate", {

            health: state.player.health,

            hunger: state.player.hunger,

            fatigue: state.player.fatigue

        });


        state.lastUpdatedAt = now;

    },


    stop() {

        if (!survivalTimer) return;


        clearInterval(survivalTimer);

        survivalTimer = null;

    }

};


/* =========================================
   06. FOOD STORAGE SYSTEM
========================================= */


const FoodManager = {


    getStorage() {

        return clone(state.foodStorage);

    },


    getFoodCount(foodId) {

        return state.foodStorage[foodId] || 0;

    },


    addFood(foodId, amount = 1) {

        if (!(foodId in FOOD_DATABASE)) {

            return false;

        }


        amount = Math.floor(Number(amount));


        if (!Number.isFinite(amount) || amount <= 0) {

            return false;

        }


        state.foodStorage[foodId] += amount;


        stateChanged("foodStorage", {

            foodId,

            amount

        });


        emit("bts:foodadded", {

            foodId,

            amount,

            storage: clone(state.foodStorage)

        });


        return true;

    },


    consume(foodId) {

        if (!(foodId in FOOD_DATABASE)) {

            notify(

                "존재하지 않는 식품입니다.",

                "error"

            );

            return false;

        }


        if (state.gameOver) return false;


        if (state.foodStorage[foodId] <= 0) {

            notify(

                "식품이 부족합니다.",

                "error"

            );

            return false;

        }


        const food = FOOD_DATABASE[foodId];


        state.foodStorage[foodId]--;


        /* APPLY NUTRITION */

        PlayerManager.adjustStatus(

            "hunger",

            food.hunger

        );


        if (food.health !== 0) {

            PlayerManager.adjustStatus(

                "health",

                food.health

            );

        }


        if (food.fatigue !== 0) {

            PlayerManager.adjustStatus(

                "fatigue",

                food.fatigue

            );

        }


        state.statistics.mealsConsumed++;


        emit("bts:foodconsumed", {

            foodId,

            food,

            player: clone(state.player)

        });


        stateChanged("foodStorage", {

            foodId

        });


        notify(

            `${food.name}을(를) 섭취했습니다.`,

            "success"

        );


        return true;

    },


    getDatabase() {

        return clone(FOOD_DATABASE);

    }

};


/* =========================================
   07. SLEEP SYSTEM
========================================= */


const SleepManager = {


    sleep() {

        if (state.gameOver) return false;


        if (

            state.ship.systems.bedroom !== "online"

        ) {

            notify(

                "침실 시스템을 사용할 수 없습니다.",

                "error"

            );

            return false;

        }


        const previousFatigue = state.player.fatigue;


        /* RECOVER FATIGUE */

        state.player.fatigue = Math.max(

            0,

            state.player.fatigue - 70

        );


        /* RECOVER HEALTH */

        state.player.health = Math.min(

            state.player.maxHealth,

            state.player.health + 10

        );


        /* HUNGER INCREASES SLIGHTLY */

        state.player.hunger = clamp(

            state.player.hunger + 8,

            0,

            100

        );


        state.statistics.sleepSessions++;


        emit("bts:sleep", {

            previousFatigue,

            currentFatigue: state.player.fatigue,

            player: clone(state.player)

        });


        stateChanged("sleep");


        notify(

            "휴식을 통해 피로가 회복되었습니다.",

            "success"

        );


        return true;

    }

};


/* =========================================
   08. SPACESHIP SYSTEM
========================================= */


const ShipManager = {


    getStatus() {

        return clone(state.ship);

    },


    setStatus(property, value) {

        const allowed = [

            "hull",

            "oxygen",

            "power",

            "fuel"

        ];


        if (!allowed.includes(property)) {

            return false;

        }


        state.ship[property] = clamp(

            Number(value),

            0,

            100

        );


        stateChanged("ship", {

            property,

            value

        });


        emit("bts:shipchange", {

            ship: clone(state.ship)

        });


        return true;

    },


    repair(amount = 10) {

        state.ship.hull = clamp(

            state.ship.hull + amount,

            0,

            100

        );


        stateChanged("ship");


        return state.ship.hull;

    },


    consumeFuel(amount) {

        amount = Math.abs(Number(amount));


        if (!Number.isFinite(amount)) return false;


        if (state.ship.fuel < amount) {

            notify(

                "연료가 부족합니다.",

                "error"

            );

            return false;

        }


        state.ship.fuel -= amount;


        stateChanged("ship");


        emit("bts:fuelconsumed", {

            amount,

            remaining: state.ship.fuel

        });


        return true;

    },


    setSystem(systemName, status) {

        if (!(systemName in state.ship.systems)) {

            return false;

        }


        const allowedStatus = [

            "online",

            "offline",

            "damaged"

        ];


        if (!allowedStatus.includes(status)) {

            return false;

        }


        state.ship.systems[systemName] = status;


        emit("bts:shipsystemchange", {

            systemName,

            status

        });


        stateChanged("ship");


        return true;

    }

};


/* =========================================
   09. TELESCOPE SYSTEM
========================================= */


const TelescopeManager = {


    open() {

        if (state.gameOver) return false;


        if (

            state.ship.systems.telescope !== "online"

        ) {

            notify(

                "망원경 시스템이 작동하지 않습니다.",

                "error"

            );

            return false;

        }


        state.telescope.isOpen = true;


        emit("bts:telescopeopen");


        stateChanged("telescope");


        return true;

    },


    close() {

        state.telescope.isOpen = false;

        state.telescope.isScanning = false;


        emit("bts:telescopeclose");


        stateChanged("telescope");

    },


    beginObservation(targetId) {

        const target = CELESTIAL_CATALOG.find(

            item => item.id === targetId

        );


        if (!target) return false;


        if (state.gameOver) return false;


        if (

            state.ship.systems.telescope !== "online"

        ) {

            return false;

        }


        if (

            state.encyclopedia.discovered.includes(targetId)

        ) {

            notify(

                "이미 발견한 천체입니다.",

                "info"

            );

            return false;

        }


        state.telescope.isOpen = true;

        state.telescope.isScanning = true;

        state.telescope.targetId = targetId;

        state.telescope.scanProgress = 0;


        emit("bts:observationstart", {

            target

        });


        stateChanged("telescope");


        return true;

    },


    setProgress(progress) {

        if (!state.telescope.isScanning) {

            return false;

        }


        state.telescope.scanProgress = clamp(

            Number(progress),

            0,

            100

        );


        emit("bts:observationprogress", {

            targetId: state.telescope.targetId,

            progress: state.telescope.scanProgress

        });


        return true;

    },


    completeObservation() {

        if (!state.telescope.isScanning) {

            return false;

        }


        if (state.telescope.scanProgress < 100) {

            notify(

                "천체 관측이 아직 완료되지 않았습니다.",

                "warning"

            );

            return false;

        }


        const targetId = state.telescope.targetId;


        state.telescope.isScanning = false;

        state.telescope.targetId = null;

        state.telescope.scanProgress = 0;


        return EncyclopediaManager.discover(targetId);

    },


    getStatus() {

        return clone(state.telescope);

    }

};


/* =========================================
   10. ENCYCLOPEDIA SYSTEM
========================================= */


const EncyclopediaManager = {


    getCatalog() {

        return clone(CELESTIAL_CATALOG);

    },


    getDiscovered() {

        return clone(

            state.encyclopedia.discovered

        );

    },


    discover(targetId) {

        const target = CELESTIAL_CATALOG.find(

            item => item.id === targetId

        );


        if (!target) return false;


        if (

            state.encyclopedia.discovered.includes(targetId)

        ) {

            return false;

        }


        state.encyclopedia.discovered.push(targetId);


        state.statistics.observations++;


        const progress = this.getProgress();


        emit("bts:celestialdiscovered", {

            target,

            progress

        });


        notify(

            `${target.name} 도감이 등록되었습니다.`,

            "success"

        );


        stateChanged("encyclopedia");


        /* CHECK 100% COMPLETION */

        if (progress.percentage >= 100) {

            this.complete();

        }


        return true;

    },


    getProgress() {

        const discovered =

            state.encyclopedia.discovered.length;


        const total = CELESTIAL_CATALOG.length;


        return {

            discovered,

            total,

            percentage: Math.floor(

                (discovered / total) * 100

            )

        };

    },


    isComplete() {

        return (

            this.getProgress().percentage >= 100

        );

    },


    complete() {

        if (

            state.encyclopedia.completionRewardClaimed

        ) {

            return;

        }


        state.encyclopedia.completionRewardClaimed = true;


        state.story.flags.allCelestialBodiesDiscovered = true;

        state.story.flags.earthCoordinatesUnlocked = true;


        emit("bts:encyclopediacomplete", {

            progress: this.getProgress()

        });


        emit("bts:earthunlock");


        notify(

            "천체 도감 100% 달성! 지구의 좌표가 발견되었습니다.",

            "success",

            5000

        );


        stateChanged("encyclopedia");

    }

};


/* =========================================
   11. STORY PROGRESSION SYSTEM
========================================= */


const StoryManager = {


    getCurrentChapter() {

        return CHAPTERS.find(

            chapter =>

                chapter.id === state.story.currentChapter

        );

    },


    getAllChapters() {

        return clone(CHAPTERS);

    },


    setChapter(chapterId) {

        const chapter = CHAPTERS.find(

            item => item.id === chapterId

        );


        if (!chapter) return false;


        const previousChapter =

            state.story.currentChapter;


        state.story.currentChapter = chapterId;


        emit("bts:chapterchange", {

            previousChapter,

            currentChapter: chapter

        });


        stateChanged("story");


        notify(

            `CHAPTER : ${chapter.title}`,

            "info"

        );


        return true;

    },


    completeChapter(chapterId) {

        if (!chapterId) {

            chapterId = state.story.currentChapter;

        }


        if (

            !CHAPTERS.some(

                chapter => chapter.id === chapterId

            )

        ) {

            return false;

        }


        if (

            state.story.completedChapters.includes(chapterId)

        ) {

            return false;

        }


        state.story.completedChapters.push(chapterId);


        emit("bts:chaptercomplete", {

            chapterId

        });


        stateChanged("story");


        return true;

    },


    setFlag(flag, value = true) {

        if (!(flag in state.story.flags)) {

            return false;

        }


        state.story.flags[flag] = Boolean(value);


        emit("bts:storyflagchange", {

            flag,

            value: Boolean(value)

        });


        stateChanged("story");


        return true;

    },


    getFlag(flag) {

        return state.story.flags[flag] ?? false;

    },


    discoverEarth() {

        if (!EncyclopediaManager.isComplete()) {

            notify(

                "모든 천체를 관측해야 지구를 발견할 수 있습니다.",

                "warning"

            );

            return false;

        }


        state.story.flags.earthDiscovered = true;


        this.setChapter("earth_discovery");


        emit("bts:earthdiscovered");


        stateChanged("story");


        return true;

    },


    revealIdentity() {

        if (!state.story.flags.earthDiscovered) {

            return false;

        }


        state.story.flags.devIdentityRevealed = true;


        this.setChapter("revelation");


        emit("bts:identityrevealed");


        stateChanged("story");


        return true;

    },


    createAICompanion() {

        if (!state.story.flags.devIdentityRevealed) {

            return false;

        }


        state.story.flags.aiCompanionCreated = true;


        state.story.flags.storyCompleted = true;


        this.setChapter("new_humanity");


        this.completeChapter("new_humanity");


        emit("bts:storycomplete");


        stateChanged("story");


        notify(

            "새로운 인류의 시작.",

            "success",

            5000

        );


        return true;

    }

};


/* =========================================
   12. SAVE / LOAD SYSTEM
========================================= */


const PersistenceManager = {


    save() {

        if (!window.BTS) return false;


        return window.BTS.save.write({

            gameState: clone(state)

        });

    },


    restore(saveData) {

        if (!saveData) return false;


        const savedState =

            saveData.gameData?.gameState ||

            saveData.gameState;


        if (!savedState) {

            return false;

        }


        const defaults = createDefaultState();


        state = {

            ...defaults,

            ...savedState,


            player: {

                ...defaults.player,

                ...savedState.player

            },


            story: {

                ...defaults.story,

                ...savedState.story,


                flags: {

                    ...defaults.story.flags,

                    ...savedState.story?.flags

                }

            },


            foodStorage: {

                ...defaults.foodStorage,

                ...savedState.foodStorage

            },


            ship: {

                ...defaults.ship,

                ...savedState.ship,


                systems: {

                    ...defaults.ship.systems,

                    ...savedState.ship?.systems

                }

            },


            telescope: {

                ...defaults.telescope,

                ...savedState.telescope

            },


            encyclopedia: {

                ...defaults.encyclopedia,

                ...savedState.encyclopedia

            },


            statistics: {

                ...defaults.statistics,

                ...savedState.statistics

            }

        };


        /* VALIDATE ENCYCLOPEDIA */

        state.encyclopedia.discovered =

            state.encyclopedia.discovered.filter(

                id =>

                    CELESTIAL_CATALOG.some(

                        item => item.id === id

                    )

            );


        state.encyclopedia.total =

            CELESTIAL_CATALOG.length;


        gameOverTriggered = state.gameOver;


        emit("bts:staterestored", {

            state: clone(state)

        });


        stateChanged("restore");


        notify(

            "게임 데이터를 불러왔습니다.",

            "success"

        );


        return true;

    },


    load() {

        if (!window.BTS) return false;


        const saved = window.BTS.save.read();


        if (!saved) {

            notify(

                "저장된 데이터가 없습니다.",

                "warning"

            );

            return false;

        }


        return this.restore(saved);

    },


    reset() {

        state = createDefaultState();


        gameOverTriggered = false;

        lastTickTime = Date.now();


        emit("bts:statereset");


        stateChanged("reset");


    },


    getSnapshot() {

        return clone(state);

    }

};


/* =========================================
   13. MAIN GAME STATE API
========================================= */


const GameState = {


    init() {

        if (initialized) return;


        initialized = true;


        this.bindEvents();


        SurvivalManager.init();


        console.log(

            "BEYOND THE STARS : GAME STATE INITIALIZED"

        );


        emit("bts:stateready");

    },


    bindEvents() {


        /* GAME START */

        window.BTS.events.on(

            "bts:start",

            () => {

                state.sessionStarted = true;

                lastTickTime = Date.now();


                stateChanged("session");

            }

        );


        /* NEW GAME */

        window.BTS.events.on(

            "bts:newgame",

            () => {

                state.sessionStarted = true;

                stateChanged("session");

            }

        );


        /* RESET GAME */

        window.BTS.events.on(

            "bts:reset",

            () => {

                PersistenceManager.reset();

            }

        );


        /* SAVE GAME */

        window.BTS.events.on(

            "bts:save",

            () => {

                PersistenceManager.save();

            }

        );


        /* LOAD GAME */

        window.BTS.events.on(

            "bts:loaded",

            data => {

                PersistenceManager.restore(data);

            }

        );


        /* CONTINUE GAME */

        window.BTS.events.on(

            "bts:continue",

            () => {

                this.continueGame();

            }

        );


        /* GAME PAUSE */

        window.BTS.events.on(

            "bts:pause",

            () => {

                lastTickTime = null;

            }

        );


        /* GAME RESUME */

        window.BTS.events.on(

            "bts:resume",

            () => {

                lastTickTime = Date.now();

            }

        );


        /* WINDOW HIDDEN */

        window.BTS.events.on(

            "bts:windowhidden",

            () => {

                lastTickTime = null;

            }

        );


        /* WINDOW VISIBLE */

        window.BTS.events.on(

            "bts:windowvisible",

            () => {

                lastTickTime = Date.now();

            }

        );


    },


    continueGame() {

        const saved = window.BTS.save.read();


        if (!saved) {

            notify(

                "이어할 수 있는 저장 데이터가 없습니다.",

                "warning"

            );

            return false;

        }


        /* RESTORE GAME DATA */

        const elapsed = saved.elapsedTime || 0;


        window.BTS.game.start();


        /* RESTORE PLAY TIME */

        window.BTS.app.startTime =

            Date.now() - elapsed * 1000;


        window.BTS.app.pausedTime = 0;


        state.sessionStarted = true;


        /* RESTORE SCENE */

        if (

            saved.scene &&

            document.querySelector(

                `[data-screen="${saved.scene}"]`

            )

        ) {

            window.BTS.screen.show(saved.scene);

        }


        lastTickTime = Date.now();


        return true;

    },


    /* ---------- PUBLIC DATA ---------- */


    getState() {

        return PersistenceManager.getSnapshot();

    },


    getPlayer() {

        return PlayerManager.getStatus();

    },


    getShip() {

        return ShipManager.getStatus();

    },


    getFoodStorage() {

        return FoodManager.getStorage();

    },


    getEncyclopediaProgress() {

        return EncyclopediaManager.getProgress();

    },


    getChapters() {

        return StoryManager.getAllChapters();

    },


    getCurrentChapter() {

        return StoryManager.getCurrentChapter();

    },


    getFoodDatabase() {

        return FoodManager.getDatabase();

    },


    getCelestialCatalog() {

        return EncyclopediaManager.getCatalog();

    },


    /* ---------- PLAYER ---------- */


    setPlayerStatus: (status, value) =>

        PlayerManager.setStatus(status, value),


    adjustPlayerStatus: (status, amount) =>

        PlayerManager.adjustStatus(status, amount),


    damage: (amount, reason) =>

        PlayerManager.damage(amount, reason),


    heal: amount =>

        PlayerManager.heal(amount),


    /* ---------- FOOD ---------- */


    eat: foodId =>

        FoodManager.consume(foodId),


    addFood: (foodId, amount) =>

        FoodManager.addFood(foodId, amount),


    /* ---------- SLEEP ---------- */


    sleep: () =>

        SleepManager.sleep(),


    /* ---------- SHIP ---------- */


    setShipStatus: (property, value) =>

        ShipManager.setStatus(property, value),


    repairShip: amount =>

        ShipManager.repair(amount),


    consumeFuel: amount =>

        ShipManager.consumeFuel(amount),


    setShipSystem: (name, status) =>

        ShipManager.setSystem(name, status),


    /* ---------- TELESCOPE ---------- */


    openTelescope: () =>

        TelescopeManager.open(),


    closeTelescope: () =>

        TelescopeManager.close(),


    beginObservation: targetId =>

        TelescopeManager.beginObservation(targetId),


    setObservationProgress: progress =>

        TelescopeManager.setProgress(progress),


    completeObservation: () =>

        TelescopeManager.completeObservation(),


    /* ---------- ENCYCLOPEDIA ---------- */


    discoverCelestialBody: targetId =>

        EncyclopediaManager.discover(targetId),


    getDiscoveredCelestialBodies: () =>

        EncyclopediaManager.getDiscovered(),


    /* ---------- STORY ---------- */


    setChapter: chapterId =>

        StoryManager.setChapter(chapterId),


    completeChapter: chapterId =>

        StoryManager.completeChapter(chapterId),


    setStoryFlag: (flag, value) =>

        StoryManager.setFlag(flag, value),


    getStoryFlag: flag =>

        StoryManager.getFlag(flag),


    discoverEarth: () =>

        StoryManager.discoverEarth(),


    revealIdentity: () =>

        StoryManager.revealIdentity(),


    createAICompanion: () =>

        StoryManager.createAICompanion(),


    /* ---------- SAVE / LOAD ---------- */


    save: () =>

        PersistenceManager.save(),


    load: () =>

        PersistenceManager.load(),


    reset: () =>

        PersistenceManager.reset()


};


/* =========================================
   14. GLOBAL CONNECTION
========================================= */


window.GameState = GameState;


/* CONNECT TO EXISTING BTS API */

if (window.BTS) {

    window.BTS.state = GameState;

}


/* =========================================
   15. INITIALIZATION
========================================= */


document.addEventListener(

    "DOMContentLoaded",

    () => {

        GameState.init();

    }

);


/* =========================================
   END OF GAME STATE
========================================= */


})();