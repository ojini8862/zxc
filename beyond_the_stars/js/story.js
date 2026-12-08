/* =========================================
   BEYOND THE STARS
   STORY MANAGEMENT SYSTEM

   Version : 2.0
   STEP    : 11

   Features:
   - Chapter Management
   - Story Progression
   - Memory Restoration
   - Spaceship Construction
   - Space Exploration
   - Earth Discovery
   - Identity Revelation
   - AI Companion Creation
   - Final Ending
   - Event Integration
   - Save / Load Integration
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

    eventsBound: false,

    active: false,

    completed: false,


    currentObjectiveIndex: 0,

    currentObjective: null,


    crashTimer: null,

    transitionLocked: false,


    /* =====================================
       UTILITY
    ===================================== */


    emit(eventName, data = {}) {

        const events = window.BTS?.events;

        if (!events) return false;

        events.emit(eventName, data);

        return true;

    },


    notify(message, type = "info", duration = 3000) {

        if (!STORY_CONFIG.enableStoryNotifications) {
            return;
        }

        window.BTS?.ui?.notify(

            message,

            type,

            duration

        );

    },


    getFlag(flag) {

        return GameState.getStoryFlag(flag);

    },


    setFlag(flag, value = true) {

        return GameState.setStoryFlag(

            flag,

            value

        );

    },


    /* =====================================
       INITIALIZATION
    ===================================== */


    init() {


        if (this.initialized) return;


        if (!window.BTS || !window.GameState) {

            console.error(

                "STORY SYSTEM ERROR: Dependency missing."

            );

            return false;

        }


        this.bindEvents();


        this.initialized = true;


        console.log(

            "BEYOND THE STARS : STORY SYSTEM READY"

        );


        this.emit("bts:storyready");


        return true;

    },


    /* =====================================
       EVENT BINDING
    ===================================== */


    bindEvents() {


        if (this.eventsBound) return;


        const events = window.BTS.events;


        /* NEW GAME */

        events.on(

            "bts:newgame",

            () => {

                this.startNewGame();

            }

        );


        /* RESET */

        events.on(

            "bts:reset",

            () => {

                this.reset();

            }

        );


        /* DIALOGUE COMPLETE */

        events.on(

            "bts:dialoguecomplete",

            data => {

                this.handleDialogueComplete(data);

            }

        );


        /* ENCYCLOPEDIA COMPLETE */

        events.on(

            "bts:earthunlock",

            () => {

                this.onEarthUnlocked();

            }

        );


        /* CRASH ANIMATION COMPLETE */

        events.on(

            "bts:crashcomplete",

            () => {

                this.finishCrashSequence();

            }

        );


        /* STATE RESTORED */

        events.on(

            "bts:staterestored",

            () => {

                this.restoreProgress();

            }

        );


        /* GAME OVER */

        events.on(

            "bts:gameover",

            () => {

                this.active = false;

            }

        );


        this.eventsBound = true;

    },


    /* =====================================
       NEW GAME
    ===================================== */


    startNewGame() {


        this.reset();


        this.active = true;

        this.completed = false;


        /*
            GameState 세션 시작 보장
        */


        const state = GameState.getState();


        if (state && !state.sessionStarted) {

            this.emit("bts:start");

        }


        GameState.setChapter("prologue");


        this.setObjective(0);


        this.emit(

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


        return true;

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


        const success =

            GameState.setChapter(chapterId);


        if (!success) return false;


        this.currentObjectiveIndex = 0;


        this.setObjective(0);


        this.emit(

            "bts:storychapterchange",

            {

                previous,

                current: chapter

            }

        );


        return true;

    },


    /*
        외부 API 호환용
    */


    setChapter(chapterId) {

        return this.changeChapter(chapterId);

    },


    /* =====================================
       COMPLETE CHAPTER
    ===================================== */


    completeChapter(chapterId) {


        return GameState.completeChapter(

            chapterId

        );

    },


    /* =====================================
       OBJECTIVE SYSTEM
    ===================================== */


    setObjective(index = 0) {


        const chapter = this.getCurrentChapter();


        if (!chapter) return false;


        const objectives =

            STORY_OBJECTIVES[chapter.id];


        if (!objectives || objectives.length === 0) {

            return false;

        }


        index = Math.max(

            0,

            Math.min(

                Math.floor(index),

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


        this.emit(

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


        if (!objectives) return false;


        if (

            this.currentObjectiveIndex >=

            objectives.length - 1

        ) {

            return false;

        }


        return this.setObjective(

            this.currentObjectiveIndex + 1

        );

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


            if (

                typeof DialogueManager.isActive === "function" &&

                DialogueManager.isActive()

            ) {

                return;

            }


            if (window.BTS?.dialogue?.start) {

                window.BTS.dialogue.start(scriptId);

            }


        }, delay);

    },


    /* =====================================
       DIALOGUE EVENT HANDLER
    ===================================== */


    handleDialogueComplete(data) {


        if (!data || !data.id) return;


        if (!this.active) return;


        switch (data.id) {


            /* PROLOGUE */


            case "prologue_intro":


                this.scheduleDialogue(

                    "memory_fragment_01"

                );


                break;


            /* MEMORY RESTORED */


            case "memory_fragment_01":


                if (

                    this.getFlag(

                        "parentsMemoriesRestored"

                    )

                ) {

                    break;

                }


                this.setFlag(

                    "parentsMemoriesRestored",

                    true

                );


                this.completeChapter(

                    "prologue"

                );


                this.changeChapter(

                    "departure"

                );


                this.emit(

                    "bts:shipconstructionunlocked"

                );


                this.notify(

                    "우주선 제작이 시작되었습니다.",

                    "success"

                );


                break;


            /* SHIP SYSTEM */


            case "ship_system_start":


                this.completeChapter(

                    "departure"

                );


                this.setFlag(

                    "shipCompleted",

                    true

                );


                this.changeChapter(

                    "survival"

                );


                this.emit(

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

            !this.getFlag(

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

            this.getFlag(

                "shipCompleted"

            )

        ) {

            return false;

        }


        this.setFlag(

            "shipCompleted",

            true

        );


        this.emit(

            "bts:shipconstructioncomplete"

        );


        this.scheduleDialogue(

            "ship_system_start"

        );


        return true;

    },


    /* =====================================
       SPACE EXPLORATION
    ===================================== */


    beginExploration() {


        if (!this.active) return false;


        if (

            !this.getFlag(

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


        if (

            GameState.getCurrentChapter()?.id !==

            "survival"

        ) {

            return false;

        }


        this.completeChapter(

            "survival"

        );


        this.changeChapter(

            "exploration"

        );


        this.emit(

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

            this.getFlag(

                "earthDiscovered"

            )

        ) {

            return;

        }


        if (

            GameState.getCurrentChapter()?.id !==

            "exploration"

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


        this.emit(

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


        if (!this.active) return false;


        if (

            this.getFlag(

                "earthDiscovered"

            )

        ) {

            return false;

        }


        const success =

            GameState.discoverEarth();


        if (!success) return false;


        this.completeChapter(

            "exploration"

        );


        this.setObjective(1);


        this.emit(

            "bts:landingsequence"

        );


        this.emit(

            "bts:crashsequence"

        );


        this.notify(

            "착륙 절차를 시작합니다.",

            "warning"

        );


        /*
            불시착 애니메이션이 완료되지 않더라도
            자동으로 다음 장면으로 전환한다.
        */


        if (this.crashTimer) {

            clearTimeout(this.crashTimer);

        }


        this.crashTimer = setTimeout(

            () => {

                this.finishCrashSequence();

            },

            STORY_CONFIG.crashTransitionDelay

        );


        return true;

    },


    /* =====================================
       CRASH SEQUENCE COMPLETE
    ===================================== */


    finishCrashSequence() {


        if (!this.active) return false;


        if (this.transitionLocked) return false;


        if (

            !this.getFlag(

                "earthDiscovered"

            )

        ) {

            return false;

        }


        this.transitionLocked = true;


        if (this.crashTimer) {

            clearTimeout(this.crashTimer);

            this.crashTimer = null;

        }


        /*
            외부 이벤트와 내부 타이머가
            동일한 함수를 호출하더라도
            중복 진행되지 않는다.
        */


        this.emit(

            "bts:crashsequencefinished"

        );


        this.changeChapter(

            "revelation"

        );


        this.scheduleDialogue(

            "identity_revelation",

            500

        );


        return true;

    },


    /* =====================================
       IDENTITY REVELATION
    ===================================== */


    handleIdentityRevelation() {


        if (!this.active) return false;


        if (

            this.getFlag(

                "devIdentityRevealed"

            )

        ) {

            return false;

        }


        const success =

            GameState.revealIdentity();


        if (!success) return false;


        this.completeChapter(

            "earth_discovery"

        );


        this.completeChapter(

            "revelation"

        );


        this.changeChapter(

            "new_humanity"

        );


        this.emit(

            "bts:companionconstructionunlocked"

        );


        this.notify(

            "새로운 동료를 제작할 수 있습니다.",

            "success"

        );


        return true;

    },


    /*
        외부 API 호환용
    */


    revealIdentity() {

        return this.handleIdentityRevelation();

    },


    /* =====================================
       AI COMPANION CREATION
    ===================================== */


    createAICompanion() {


        if (!this.active) return false;


        if (

            !this.getFlag(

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

            this.getFlag(

                "aiCompanionCreated"

            )

        ) {

            return false;

        }


        const success =

            GameState.createAICompanion();


        if (!success) return false;


        this.emit(

            "bts:companioncreated"

        );


        this.notify(

            "새로운 동료가 탄생했습니다.",

            "success"

        );


        this.scheduleDialogue(

            "final_ending",

            500

        );


        return true;

    },


    /* =====================================
       FINAL ENDING
    ===================================== */


    handleEndingComplete() {


        if (!this.active) return false;


        if (

            !this.getFlag(

                "aiCompanionCreated"

            )

        ) {

            return false;

        }


        this.completeChapter(

            "new_humanity"

        );


        this.setFlag(

            "storyCompleted",

            true

        );


        this.completed = true;

        this.active = false;


        this.emit(

            "bts:endingcomplete",

            {

                title: "BEYOND THE STARS",

                subtitle: "THE END",

                completed: true

            }

        );


        this.notify(

            "BEYOND THE STARS - THE END",

            "success",

            6000

        );


        return true;

    },


    /* =====================================
       RESTORE PROGRESS
    ===================================== */


    restoreProgress() {


        const state = GameState.getState();


        if (!state) return false;


        const flags = state.story.flags;


        this.active =

            state.sessionStarted &&

            !state.gameOver &&

            !flags.storyCompleted;


        this.completed =

            Boolean(flags.storyCompleted);


        const chapter =

            state.story.currentChapter;


        const objectives =

            STORY_OBJECTIVES[chapter];


        if (!objectives) return false;


        /*
            챕터별 진행 상태 복원
        */


        let objectiveIndex = 0;


        if (chapter === "earth_discovery") {

            objectiveIndex =

                flags.earthDiscovered ? 2 : 0;

        }


        if (chapter === "revelation") {

            objectiveIndex =

                flags.devIdentityRevealed ? 1 : 0;

        }


        if (chapter === "new_humanity") {

            objectiveIndex =

                flags.aiCompanionCreated ? 1 : 0;

        }


        this.currentObjectiveIndex = 0;


        this.setObjective(

            objectiveIndex

        );


        this.emit(

            "bts:storyrestored",

            {

                chapter,

                completed: state.story.completedChapters,

                flags

            }

        );


        /*
            저장된 진행 상황에 따라
            중단된 주요 대화를 이어간다.
        */


        if (this.active) {


            if (

                chapter === "earth_discovery" &&

                !flags.earthDiscovered

            ) {

                this.scheduleDialogue(

                    "earth_discovery",

                    500

                );

            }


            if (

                chapter === "revelation" &&

                !flags.devIdentityRevealed

            ) {

                this.scheduleDialogue(

                    "identity_revelation",

                    500

                );

            }


            if (

                chapter === "new_humanity" &&

                flags.aiCompanionCreated

            ) {

                this.scheduleDialogue(

                    "final_ending",

                    500

                );

            }

        }


        return true;

    },


    /* =====================================
       STORY PROGRESS
    ===================================== */


    getProgress() {


        const state = GameState.getState();


        const completed =

            state.story.completedChapters.length;


        const total = STORY_CONFIG.totalChapters;


        const percentage = Math.floor(

            (completed / total) * 100

        );


        return {

            currentChapter:

                state.story.currentChapter,


            completedChapters:

                [...state.story.completedChapters],


            totalChapters: total,


            completed,


            percentage,


            completedStory: this.completed

        };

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


/* =========================================
   06. BTS CONNECTION
========================================= */


if (window.BTS) {


    window.BTS.story = {


        /* START */


        start: () => {

            if (window.BTS.events) {

                window.BTS.events.emit(

                    "bts:newgame"

                );

                return true;

            }

            return StoryController.startNewGame();

        },


        /* RESET */


        reset: () =>

            StoryController.reset(),


        /* STATUS */


        getStatus: () =>

            StoryController.getStatus(),


        /* PROGRESS */


        getProgress: () =>

            StoryController.getProgress(),


        /* CHAPTERS */


        getChapters: () =>

            StoryController.getChapters(),


        getCurrentChapter: () =>

            StoryController.getCurrentChapter(),


        /* OBJECTIVES */


        getObjective: () =>

            StoryController.getObjective(),


        nextObjective: () =>

            StoryController.nextObjective(),


        /* STORY ACTIONS */


        completeShipConstruction: () =>

            StoryController.completeShipConstruction(),


        beginExploration: () =>

            StoryController.beginExploration(),


        completeCrashSequence: () =>

            StoryController.finishCrashSequence(),


        revealIdentity: () =>

            StoryController.revealIdentity(),


        createAICompanion: () =>

            StoryController.createAICompanion()

    };

}


/* =========================================
   07. INITIALIZATION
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
