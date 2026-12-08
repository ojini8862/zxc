/* =========================================
   BEYOND THE STARS
   SAVE SYSTEM

   Version : 1.0
   STEP    : 13

   Responsibilities:
   - Game Data Saving
   - Game Data Loading
   - Automatic Saving
   - Save Backup
   - Save Validation
   - Playtime Persistence
   - Scene Persistence
   - LocalStorage Management
========================================= */


(() => {


/* =========================================
   01. CONFIGURATION
========================================= */


const SAVE_CONFIG = {

    storageKey: "bts_save_data",

    backupKey: "bts_save_backup",

    version: 1,

    autoSaveEnabled: true,

    autoSaveInterval: 60000,

    saveFormat: "BEYOND_THE_STARS_SAVE"

};


/* =========================================
   02. SAVE MANAGER
========================================= */


const SaveManager = {


    initialized: false,

    autoSaveTimer: null,

    isSaving: false,


/* =========================================
   03. INITIALIZATION
========================================= */


    init() {

        if (this.initialized) return;

        this.initialized = true;


        this.bindLifecycleEvents();

        this.startAutoSave();


        console.log(

            "BEYOND THE STARS : SAVE SYSTEM READY"

        );

    },


/* =========================================
   04. GAME INFORMATION
========================================= */


    getCurrentScene() {

        const app = window.BTS?.app;


        if (app?.currentScene) {

            return app.currentScene;

        }


        if (window.SceneManager?.currentScene) {

            return window.SceneManager.currentScene;

        }


        const activeScene = document.querySelector(

            '[data-screen].active'

        );


        return activeScene?.dataset.screen || null;

    },


    getElapsedTime(data = {}) {

        const app = window.BTS?.app;


        let elapsed = 0;


        if (

            Number.isFinite(app?.startTime) &&

            app.startTime > 0

        ) {

            elapsed = (

                Date.now() -

                app.startTime -

                (Number(app.pausedTime) || 0)

            ) / 1000;

        }


        const gameState =

            data.gameState ||

            window.GameState?.getState();


        const recordedTime =

            Number(

                gameState?.statistics?.playSeconds

            ) || 0;


        return Math.max(

            0,

            Math.floor(

                Math.max(elapsed, recordedTime)

            )

        );

    },


/* =========================================
   05. SAVE DATA
========================================= */


    write(data = {}) {


        if (this.isSaving) return false;


        if (

            !data ||

            typeof data !== "object"

        ) {

            return false;

        }


        this.isSaving = true;


        try {


            const storage = window.localStorage;


            /* BACKUP PREVIOUS SAVE */

            const previousSave = storage.getItem(

                SAVE_CONFIG.storageKey

            );


            if (previousSave) {

                storage.setItem(

                    SAVE_CONFIG.backupKey,

                    previousSave

                );

            }


            /* CREATE SAVE RECORD */

            const saveData = {

                format: SAVE_CONFIG.saveFormat,

                version: SAVE_CONFIG.version,

                savedAt: Date.now(),

                elapsedTime: this.getElapsedTime(data),

                scene: this.getCurrentScene(),

                gameData: data

            };


            /* WRITE TO LOCAL STORAGE */

            storage.setItem(

                SAVE_CONFIG.storageKey,

                JSON.stringify(saveData)

            );


            this.emit(

                "bts:savecomplete",

                {

                    savedAt: saveData.savedAt,

                    scene: saveData.scene

                }

            );


            console.log(

                "BEYOND THE STARS : GAME SAVED"

            );


            return true;


        }

        catch (error) {


            console.error(

                "SAVE ERROR:",

                error

            );


            this.emit(

                "bts:saveerror",

                {

                    message: error.message

                }

            );


            this.notify(

                "게임 저장에 실패했습니다.",

                "error"

            );


            return false;

        }


        finally {

            this.isSaving = false;

        }

    },


/* =========================================
   06. LOAD DATA
========================================= */


    read() {


        try {


            const storage = window.localStorage;


            const rawData = storage.getItem(

                SAVE_CONFIG.storageKey

            );


            if (!rawData) {

                return null;

            }


            const saveData = JSON.parse(rawData);


            if (!this.validate(saveData)) {

                console.warn(

                    "INVALID SAVE DATA"

                );


                return this.readBackup();

            }


            return saveData;


        }

        catch (error) {


            console.error(

                "LOAD ERROR:",

                error

            );


            return this.readBackup();

        }

    },


/* =========================================
   07. BACKUP SYSTEM
========================================= */


    readBackup() {


        try {


            const rawData = localStorage.getItem(

                SAVE_CONFIG.backupKey

            );


            if (!rawData) return null;


            const backup = JSON.parse(rawData);


            if (!this.validate(backup)) {

                return null;

            }


            console.log(

                "BACKUP SAVE RESTORED"

            );


            return backup;


        }

        catch (error) {


            console.error(

                "BACKUP ERROR:",

                error

            );


            return null;

        }

    },


/* =========================================
   08. SAVE VALIDATION
========================================= */


    validate(data) {


        if (!data || typeof data !== "object") {

            return false;

        }


        if (data.format !== SAVE_CONFIG.saveFormat) {

            return false;

        }


        if (!data.gameData) {

            return false;

        }


        if (

            typeof data.gameData !== "object"

        ) {

            return false;

        }


        if (!data.gameData.gameState) {

            return false;

        }


        return true;

    },


/* =========================================
   09. SAVE INFORMATION
========================================= */


    exists() {

        return Boolean(this.read());

    },


    getInfo() {


        const data = this.read();


        if (!data) return null;


        return {

            savedAt: data.savedAt,

            elapsedTime: data.elapsedTime,

            scene: data.scene,

            version: data.version

        };

    },


/* =========================================
   10. AUTOMATIC SAVE
========================================= */


    startAutoSave() {


        if (!SAVE_CONFIG.autoSaveEnabled) {

            return;

        }


        if (this.autoSaveTimer) return;


        this.autoSaveTimer = setInterval(

            () => {

                this.autoSave();

            },

            SAVE_CONFIG.autoSaveInterval

        );


        console.log(

            "AUTO SAVE ENABLED"

        );

    },


    autoSave() {


        if (!window.GameState) {

            return false;

        }


        const state = window.GameState.getState();


        if (!state.sessionStarted) {

            return false;

        }


        if (state.gameOver) {

            return false;

        }


        const success = this.write({

            gameState: state

        });


        if (success) {

            console.log(

                "AUTO SAVE COMPLETE"

            );

        }


        return success;

    },


    stopAutoSave() {


        if (!this.autoSaveTimer) return;


        clearInterval(this.autoSaveTimer);

        this.autoSaveTimer = null;

    },


    setAutoSaveEnabled(value) {


        SAVE_CONFIG.autoSaveEnabled = Boolean(value);


        if (SAVE_CONFIG.autoSaveEnabled) {

            this.startAutoSave();

        } else {

            this.stopAutoSave();

        }

    },


/* =========================================
   11. SAVE RESET
========================================= */


    remove() {


        try {


            localStorage.removeItem(

                SAVE_CONFIG.storageKey

            );


            localStorage.removeItem(

                SAVE_CONFIG.backupKey

            );


            this.emit("bts:savereset");


            this.notify(

                "저장 데이터가 초기화되었습니다.",

                "success"

            );


            return true;


        }

        catch (error) {


            console.error(

                "SAVE RESET ERROR:",

                error

            );


            return false;

        }

    },


/* =========================================
   12. LIFECYCLE EVENTS
========================================= */


    bindLifecycleEvents() {


        /* SAVE WHEN GAME IS PAUSED */

        this.on(

            "bts:pause",

            () => {

                this.autoSave();

            }

        );


        /* SAVE WHEN WINDOW BECOMES HIDDEN */

        this.on(

            "bts:windowhidden",

            () => {

                this.autoSave();

            }

        );


        /* SAVE BEFORE PAGE EXIT */

        window.addEventListener(

            "pagehide",

            () => {

                this.autoSave();

            }

        );


        /* SAVE WHEN TAB BECOMES HIDDEN */

        document.addEventListener(

            "visibilitychange",

            () => {

                if (document.hidden) {

                    this.autoSave();

                }

            }

        );

    },


/* =========================================
   13. EVENT CONNECTION
========================================= */


    emit(eventName, data = {}) {


        if (window.BTS?.events) {

            window.BTS.events.emit(

                eventName,

                data

            );

        }

    },


    on(eventName, callback) {


        if (window.BTS?.events) {

            window.BTS.events.on(

                eventName,

                callback

            );

        }

    },


/* =========================================
   14. NOTIFICATION
========================================= */


    notify(message, type = "info") {


        if (window.BTS?.ui?.notify) {

            window.BTS.ui.notify(

                message,

                type

            );

        }

    },


/* =========================================
   15. PUBLIC API
========================================= */


    getStatus() {


        return {

            initialized: this.initialized,

            autoSaveEnabled: SAVE_CONFIG.autoSaveEnabled,

            autoSaveRunning: Boolean(

                this.autoSaveTimer

            ),

            saveExists: this.exists(),

            saveInfo: this.getInfo()

        };

    }

};


/* =========================================
   16. GLOBAL CONNECTION
========================================= */


window.BTS = window.BTS || {};

window.BTS.save = SaveManager;

window.SaveManager = SaveManager;


/* =========================================
   17. INITIALIZATION
========================================= */


if (document.readyState === "loading") {

    document.addEventListener(

        "DOMContentLoaded",

        () => {

            SaveManager.init();

        },

        { once: true }

    );

}

else {

    SaveManager.init();

}


/* =========================================
   END OF SAVE SYSTEM
========================================= */


})();