/* =========================================
   BEYOND THE STARS
   STORY MANAGEMENT SYSTEM

   Version : 1.0
   STEP    : 11

   Features:
   - Chapter Management
   - Story Progression
   - Memory Restoration
   - Spaceship Construction
   - Space Exploration
   - Earth Discovery
   - Identity Revelation
   - Final Ending
   - Event Integration
========================================= */


(() => {


/* =========================================
   01. STORY CONFIGURATION
========================================= */


const STORY_CONFIG = {

    name: "BEYOND THE STARS",

    totalChapters: 7,

    autoStartPrologue: true,

    crashTransitionDelay: 4500,

    enableStoryNotifications: true

};


/* =========================================
   02. CHAPTER DATABASE
========================================= */


const STORY_CHAPTERS = {


    prologue: {

        id: "prologue",

        number: 0,

        title: "잊혀진 기억",

        subtitle: "MEMORIES OF THE PAST",

        description:

            "부모님과 함께했던 기억을 되찾는다.",

        objective:

            "잊혀진 기억의 조각을 되찾으세요.",

        next: "departure"

    },


    departure: {

        id: "departure",

        number: 1,

        title: "별을 향한 출발",

        subtitle: "BEYOND THE HORIZON",

        description:

            "우주선을 제작하고 지구를 찾아 떠난다.",

        objective:

            "우주선을 제작하고 출발을 준비하세요.",

        next: "survival"

    },


    survival: {

        id: "survival",

        number: 2,

        title: "고독한 우주 생활",

        subtitle: "LIFE IN SPACE",

        description:

            "우주선 내부에서 생존하며 생활한다.",

        objective:

            "우주선 내부의 생활 시스템을 관리하세요.",

        next: "exploration"

    },


    exploration: {

        id: "exploration",

        number: 3,

        title: "별들의 기록",

        subtitle: "THE UNKNOWN UNIVERSE",

        description:

            "망원경으로 다양한 천체를 관측한다.",

        objective:

            "우주의 모든 천체를 관측하세요.",

        next: "earth_discovery"

    },


    earth_discovery: {

        id: "earth_discovery",

        number: 4,

        title: "푸른 행성",

        subtitle: "THE BLUE PLANET",

        description:

            "마침내 지구를 발견한다.",

        objective:

            "지구의 신호를 확인하세요.",

        next: "revelation"

    },


    revelation: {

        id: "revelation",

        number: 5,

        title: "진실",

        subtitle: "THE TRUTH",

        description:

            "DEV의 정체를 깨닫는다.",

        objective:

            "자신의 존재에 대한 진실을 마주하세요.",

        next: "new_humanity"

    },


    new_humanity: {

        id: "new_humanity",

        number: 6,

        title: "새로운 시작",

        subtitle: "A NEW HUMANITY",

        description:

            "새로운 인류를 위한 동료를 제작한다.",

        objective:

            "새로운 AI 동료를 만들어 주세요.",

        next: null

    }

};


/* =========================================
   03. STORY OBJECTIVES
========================================= */


const STORY_OBJECTIVES = {


    prologue: [

        "부모님의 목소리를 기억하세요.",

        "잊혀진 기억을 되찾으세요."

    ],


    departure: [

        "우주선 제작을 시작하세요.",

        "우주선의 시스템을 완성하세요.",

        "우주로 출발하세요."

    ],


    survival: [

        "식품 저장고를 확인하세요.",

        "우주선의 생명 유지 장치를 확인하세요.",

        "피로와 배고픔을 관리하세요."

    ],


    exploration: [

        "망원경을 활성화하세요.",

        "다양한 천체를 관측하세요.",

        "천체 도감 100%를 달성하세요."

    ],


    earth_discovery: [

        "새로운 천체의 신호를 확인하세요.",

        "지구의 좌표를 확인하세요.",

        "착륙을 준비하세요."

    ],


    revelation: [

        "시스템의 분석 결과를 확인하세요.",

        "DEV의 정체를 확인하세요."

    ],


    new_humanity: [

        "새로운 AI 동료를 제작하세요.",

        "새로운 인류의 시작을 지켜보세요."

    ]

};


/* =========================================
   04. STORY CONTROLLER
========================================= */


const StoryController = {


    initialized: false,

    active: false,

    completed: false,


    currentObjectiveIndex: 0,

    currentObjective: null,


    crashTimer: null,

    transitionLocked: false,


    /* =====================================
       INITIALIZATION
    ===================================== */


    init() {


        if (this.initialized) return;


        if (!window.BTS || !window.GameState) {

            console.error(

                "Story system dependency missing."

            );

            return;

        }


        this.bindEvents();


        this.initialized = true;


        console.log(

            "BEYOND THE STARS : STORY SYSTEM READY"

        );


        BTS.events.emit(

            "bts:storyready"

        );

    },


    /* =====================================
       EVENT BINDING
    ===================================== */


    bindEvents() {


        /* NEW GAME */

        BTS.events.on(

            "bts:newgame",

            () => {

                this.startNewGame();

            }

        );


        /* RESET */

        BTS.events.on(

            "bts:reset",

            () => {

                this.reset();

            }

        );


        /* DIALOGUE COMPLETE */

        BTS.events.on(

            "bts:dialoguecomplete",

            data => {

                this.handleDialogueComplete(data);

            }

        );


        /* ENCYCLOPEDIA COMPLETE */

        BTS.events.on(

            "bts:earthunlock",

            () => {

                this.onEarthUnlocked();

            }

        );


        /* CRASH COMPLETE */

        BTS.events.on(

            "bts:crashcomplete",

            () => {

                this.completeCrashSequence();

            }

        );


        /* STATE RESTORED */

        BTS.events.on(

            "bts:staterestored",

            () => {

                this.restoreProgress();

            }

        );


        /* GAME OVER */

        BTS.events.on(

            "bts:gameover",

            () => {

                this.active = false;

            }

        );

    },


    /* =====================================
       NEW GAME
    ===================================== */


    startNewGame() {


        this.reset();


        this.active = true;

        this.completed = false;


        GameState.setChapter("prologue");


        this.setObjective(0);


        BTS.events.emit(

            "bts:storybegin",

            {

                chapter: "prologue"

            }

        );


        this.notify(

            "새로운 여정이 시작됩니다.",

            "info"

        );


        if (STORY_CONFIG.autoStartPrologue) {

            this.scheduleDialogue(

                "prologue_intro"

            );

        }

    },


    /* =====================================
       RESET
    ===================================== */


    reset() {


        if (this.crashTimer) {

            clearTimeout(this.crashTimer);

            this.crashTimer = null;

        }


        this.active = false;

        this.completed = false;


        this.currentObjectiveIndex = 0;

        this.currentObjective = null;


        this.transitionLocked = false;


    },


    /* =====================================
       GET CURRENT CHAPTER
    ===================================== */


    getCurrentChapter() {


        const chapterId =

            GameState.getCurrentChapter()?.id ||

            "prologue";


        return STORY_CHAPTERS[chapterId] || null;

    },


    /* =====================================
       GET ALL CHAPTERS
    ===================================== */


    getChapters() {


        return Object.values(

            STORY_CHAPTERS

        ).map(chapter => ({ ...chapter }));

    },


    /* =====================================
       CHANGE CHAPTER
    ===================================== */


    changeChapter(chapterId) {


        const chapter = STORY_CHAPTERS[chapterId];


        if (!chapter) {

            console.warn(

                "Unknown chapter:",

                chapterId

            );

            return false;

        }


        const previous =

            GameState.getCurrentChapter()?.id;


        if (previous === chapterId) {

            return false;

        }


        GameState.setChapter(chapterId);


        this.currentObjectiveIndex = 0;


        this.setObjective(0);


        BTS.events.emit(

            "bts:storychapterchange",

            {

                previous,

                current: chapter

            }

        );


        return true;

    },


    /* =====================================
       OBJECTIVE SYSTEM
    ===================================== */


    setObjective(index = 0) {


        const chapter = this.getCurrentChapter();


        if (!chapter) return false;


        const objectives =

            STORY_OBJECTIVES[chapter.id];


        if (!objectives) return false;


        index = Math.max(

            0,

            Math.min(

                index,

                objectives.length - 1

            )

        );


        this.currentObjectiveIndex = index;


        this.currentObjective = {

            chapter: chapter.id,

            index,

            total: objectives.length,

            text: objectives[index]

        };


        BTS.events.emit(

            "bts:objectivechange",

            {

                objective: this.currentObjective,

                chapter

            }

        );


        return true;

    },


    nextObjective() {


        const chapter = this.getCurrentChapter();


        if (!chapter) return false;


        const objectives =

            STORY_OBJECTIVES[chapter.id];


        if (

            this.currentObjectiveIndex >=

            objectives.length - 1

        ) {

            return false;

        }


        this.setObjective(

            this.currentObjectiveIndex + 1

        );


        return true;

    },


    getObjective() {

        return this.currentObjective;

    },


    /* =====================================
       DIALOGUE SCHEDULER
    ===================================== */


    scheduleDialogue(scriptId, delay = 100) {


        setTimeout(() => {


            if (!this.active) return;


            if (!window.DialogueManager) {

                console.warn(

                    "DialogueManager not available."

                );

                return;

            }


            if (DialogueManager.isActive()) {

                return;

            }


            BTS.dialogue.start(scriptId);


        }, delay);

    },


    /* =====================================
       DIALOGUE EVENT HANDLER
    ===================================== */


    handleDialogueComplete(data) {


        if (!data || !data.id) return;


        switch (data.id) {


            /* PROLOGUE */

            case "prologue_intro":


                this.scheduleDialogue(

                    "memory_fragment_01"

                );


                break;


            /* MEMORY RESTORED */

            case "memory_fragment_01":


                GameState.setStoryFlag(

                    "parentsMemoriesRestored",

                    true

                );


                GameState.completeChapter(

                    "prologue"

                );


                this.changeChapter(

                    "departure"

                );


                BTS.events.emit(

                    "bts:shipconstructionunlocked"

                );


                this.notify(

                    "우주선 제작이 시작되었습니다.",

                    "success"

                );


                break;


            /* SHIP SYSTEM */

            case "ship_system_start":


                GameState.completeChapter(

                    "departure"

                );


                GameState.setStoryFlag(

                    "shipCompleted",

                    true

                );


                this.changeChapter(

                    "survival"

                );


                BTS.events.emit(

                    "bts:shiplaunched"

                );


                this.notify(

                    "우주선이 우주로 출발했습니다.",

                    "success"

                );


                break;


            /* EARTH DISCOVERY */

            case "earth_discovery":


                this.handleEarthDiscovery();


                break;


            /* IDENTITY REVELATION */

            case "identity_revelation":


                this.handleIdentityRevelation();


                break;


            /* FINAL ENDING */

            case "final_ending":


                this.handleEndingComplete();


                break;


        }

    },


    /* =====================================
       SHIP CONSTRUCTION
    ===================================== */


    completeShipConstruction() {


        if (!this.active) return false;


        if (

            !GameState.getStoryFlag(

                "parentsMemoriesRestored"

            )

        ) {

            this.notify(

                "먼저 부모님의 기억을 되찾아야 합니다.",

                "warning"

            );

            return false;

        }


        if (

            GameState.getStoryFlag(

                "shipCompleted"

            )

        ) {

            return false;

        }


        GameState.setStoryFlag(

            "shipCompleted",

            true

        );


        BTS.events.emit(

            "bts:shipconstructioncomplete"

        );


        this.scheduleDialogue(

            "ship_system_start"

        );


        return true;

    },


    /* =====================================
       START SPACE EXPLORATION
    ===================================== */


    beginExploration() {


        if (!this.active) return false;


        if (

            !GameState.getStoryFlag(

                "shipCompleted"

            )

        ) {

            return false;

        }


        if (

            GameState.getCurrentChapter()?.id ===

            "exploration"

        ) {

            return false;

        }


        GameState.completeChapter(

            "survival"

        );


        this.changeChapter(

            "exploration"

        );


        BTS.events.emit(

            "bts:explorationstart"

        );


        this.notify(

            "우주 탐험을 시작합니다.",

            "success"

        );


        return true;

    },


    /* =====================================
       EARTH UNLOCK
    ===================================== */


    onEarthUnlocked() {


        if (!this.active) return;


        if (

            GameState.getStoryFlag(

                "earthDiscovered"

            )

        ) {

            return;

        }


        this.changeChapter(

            "earth_discovery"

        );


        this.notify(

            "미확인 좌표가 발견되었습니다.",

            "success"

        );


        BTS.events.emit(

            "bts:earthsignal"

        );


        this.scheduleDialogue(

            "earth_discovery",

            1000

        );

    },


    /* =====================================
       EARTH DISCOVERY
    ===================================== */


    handleEarthDiscovery() {


        const success =

            GameState.discoverEarth();


        if (!success) return;


        GameState.completeChapter(

            "exploration"

        );


        this.setObjective(1);


        BTS.events.emit(

            "bts:landingsequence"

        );


        BTS.events.emit(

            "bts:crashsequence"

        );


        this.notify(

            "착륙 절차를 시작합니다.",

            "warning"

        );


        /*
            실제 불시착 애니메이션이 연결되기 전까지
            자동 전환을 위한 안전장치.
        */


        this.crashTimer = setTimeout(

            () => {

                this.completeCrashSequence();

            },

            STORY_CONFIG.crashTransitionDelay

        );

    },


    /* =====================================
       CRASH SEQUENCE COMPLETE
    ===================================== */


    completeCrashSequence() {


        if (!this.active) return;


        if (this.transitionLocked) return;


        if (

            !GameState.getStoryFlag(

                "earthDiscovered"

            )

        ) {

            return;

        }


        this.transitionLocked = true;


        if (this.crashTimer) {

            clearTimeout(this.crashTimer);

            this.crashTimer = null;

        }


        BTS.events.emit(

            "bts:crashcomplete"

        );


        this.changeChapter(

            "revelation"

        );


        this.scheduleDialogue(

            "identity_revelation",

            500

        );

    },


    /* =====================================
       IDENTITY REVELATION
    ===================================== */


    handleIdentityRevelation() {


        const success =

            GameState.revealIdentity();


        if (!success) return;


        GameState.completeChapter(

            "earth_discovery"

        );


        GameState.completeChapter(

            "revelation"

        );


        this.changeChapter(

            "new_humanity"

        );


        BTS.events.emit(

            "bts:companionconstructionunlocked"

        );


        this.notify(

            "새로운 동료를 제작할 수 있습니다.",

            "success"

        );

    },


    /* =====================================
       CREATE AI COMPANION
    ===================================== */


    createAICompanion() {


        if (!this.active) return false;


        if (

            !GameState.getStoryFlag(

                "devIdentityRevealed"

            )

        ) {

            this.notify(

                "아직 새로운 동료를 제작할 수 없습니다.",

                "warning"

            );

            return false;

        }


        if (

            GameState.getStoryFlag(

                "aiCompanionCreated"

            )

        ) {

            return false;

        }


        const success =

            GameState.createAICompanion();


        if (!success) return false;


        BTS.events.emit(

            "bts:companioncreated"

        );


        this.scheduleDialogue(

            "final_ending"

        );


        return true;

    },


    /* =====================================
       FINAL ENDING
    ===================================== */


    handleEndingComplete() {


        GameState.completeChapter(

            "new_humanity"

        );


        this.completed = true;

        this.active = false;


        BTS.events.emit(

            "bts:endingcomplete",

            {

                title: "BEYOND THE STARS",

                completed: true

            }

        );


        this.notify(

            "BEYOND THE STARS - THE END",

            "success",

            6000

        );

    },


    /* =====================================
       RESTORE PROGRESS
    ===================================== */


    restoreProgress() {


        const state = GameState.getState();


        if (!state) return;


        this.active = state.sessionStarted;

        this.completed =

            state.story.flags.storyCompleted;


        const chapter =

            state.story.currentChapter;


        const objectives =

            STORY_OBJECTIVES[chapter];


        if (!objectives) return;


        this.currentObjectiveIndex = 0;


        this.setObjective(0);


        BTS.events.emit(

            "bts:storyrestored",

            {

                chapter,

                completed: state.story.completedChapters,

                flags: state.story.flags

            }

        );

    },


    /* =====================================
       STORY PROGRESS
    ===================================== */


    getProgress() {


        const state = GameState.getState();


        const completed =

            state.story.completedChapters.length;


        const percentage = Math.floor(

            (completed / STORY_CONFIG.totalChapters) * 100

        );


        return {

            currentChapter:

                state.story.currentChapter,


            completedChapters:

                [...state.story.completedChapters],


            totalChapters:

                STORY_CONFIG.totalChapters,


            completed,

            percentage,


            completedStory:

                this.completed

        };

    },


    /* =====================================
       NOTIFICATION
    ===================================== */


    notify(message, type = "info") {


        if (!STORY_CONFIG.enableStoryNotifications) {

            return;

        }


        BTS.ui.notify(

            message,

            type,

            3000

        );

    },


    /* =====================================
       STORY STATUS
    ===================================== */


    getStatus() {


        return {

            active: this.active,

            completed: this.completed,

            chapter: this.getCurrentChapter(),

            objective: this.currentObjective,

            progress: this.getProgress()

        };

    }

};


/* =========================================
   05. GLOBAL STORY API
========================================= */


window.StoryManager = StoryController;


/* CONNECT TO BTS */


if (window.BTS) {


    window.BTS.story = {


        start: () =>

            StoryController.startNewGame(),


        reset: () =>

            StoryController.reset(),


        getStatus: () =>

            StoryController.getStatus(),


        getProgress: () =>

            StoryController.getProgress(),


        getChapters: () =>

            StoryController.getChapters(),


        getObjective: () =>

            StoryController.getObjective(),


        nextObjective: () =>

            StoryController.nextObjective(),


        completeShipConstruction: () =>

            StoryController.completeShipConstruction(),


        beginExploration: () =>

            StoryController.beginExploration(),


        completeCrashSequence: () =>

            StoryController.completeCrashSequence(),


        createAICompanion: () =>

            StoryController.createAICompanion()

    };

}


/* =========================================
   06. INITIALIZATION
========================================= */


if (document.readyState === "loading") {


    document.addEventListener(

        "DOMContentLoaded",

        () => {

            StoryController.init();

        }

    );


} else {


    StoryController.init();

}


/* =========================================
   END OF STORY.JS
========================================= */


})();