/* =========================================
   BEYOND THE STARS
   AUDIO SYSTEM

   Version : 1.0
   STEP    : 14

   Responsibilities:
   - Background Music
   - Sound Effects
   - Environmental Audio
   - Volume Management
   - Audio Fading
   - Audio Pause / Resume
   - Event Integration
========================================= */


(() => {


/* =========================================
   01. AUDIO CONFIGURATION
========================================= */


const AUDIO_CONFIG = {

    enabled: true,

    basePath: "assets/audio/",

    masterVolume: 0.8,

    musicVolume: 0.45,

    sfxVolume: 0.75,

    ambienceVolume: 0.3,

    fadeDuration: 1200,

    maxSfxInstances: 10,


    /* ---------- BACKGROUND MUSIC ---------- */

    music: {

        title: "music/title-theme.mp3",

        ship: "music/ship-theme.mp3",

        telescope: "music/telescope-theme.mp3",

        ending: "music/ending-theme.mp3"

    },


    /* ---------- ENVIRONMENTAL AUDIO ---------- */

    ambience: {

        ship: "ambience/ship-hum.mp3",

        space: "ambience/deep-space.mp3"

    },


    /* ---------- SOUND EFFECTS ---------- */

    sfx: {

        interact: "sfx/interact.wav",

        button: "sfx/button.wav",

        uiOpen: "sfx/ui-open.wav",

        uiClose: "sfx/ui-close.wav",

        notification: "sfx/notification.wav",

        discovery: "sfx/discovery.wav",

        scanStart: "sfx/scan-start.wav",

        damage: "sfx/damage.wav",

        sleep: "sfx/sleep.wav",

        save: "sfx/save.wav",

        gameOver: "sfx/game-over.wav"

    }

};


/* =========================================
   02. AUDIO MANAGER
========================================= */


const AudioManager = {


    initialized: false,

    unlocked: false,

    muted: false,

    paused: false,


    music: null,

    ambience: null,


    currentMusic: null,

    currentAmbience: null,


    sfxInstances: new Set(),

    fadeTimers: new Map(),


/* =========================================
   03. INITIALIZATION
========================================= */


    init() {


        if (this.initialized) return;


        this.initialized = true;


        this.bindEvents();

        this.bindUnlockEvents();


        console.log(

            "BEYOND THE STARS : AUDIO SYSTEM READY"

        );


        this.emit("bts:audio:initialized");

    },


/* =========================================
   04. AUDIO PATH
========================================= */


    getPath(type, name) {


        const category = AUDIO_CONFIG[type];


        if (!category) return null;


        const file = category[name];


        if (!file) return null;


        if (

            file.startsWith("http://") ||

            file.startsWith("https://") ||

            file.startsWith("/")

        ) {

            return file;

        }


        return AUDIO_CONFIG.basePath + file;

    },


/* =========================================
   05. VOLUME MANAGEMENT
========================================= */


    getVolume(channel) {


        if (this.muted || !AUDIO_CONFIG.enabled) {

            return 0;

        }


        const channelVolume =

            AUDIO_CONFIG[channel + "Volume"] ?? 1;


        return Math.max(

            0,

            Math.min(

                1,

                AUDIO_CONFIG.masterVolume *

                channelVolume

            )

        );

    },


    setVolume(channel, value) {


        const allowed = [

            "master",

            "music",

            "sfx",

            "ambience"

        ];


        if (!allowed.includes(channel)) {

            return false;

        }


        value = Number(value);


        if (!Number.isFinite(value)) {

            return false;

        }


        value = Math.max(

            0,

            Math.min(1, value)

        );


        AUDIO_CONFIG[channel + "Volume"] = value;


        this.refreshVolumes();


        this.emit("bts:audio:volumechange", {

            channel,

            value

        });


        return true;

    },


    refreshVolumes() {


        if (this.music) {

            this.music.volume = this.getVolume("music");

        }


        if (this.ambience) {

            this.ambience.volume = this.getVolume("ambience");

        }


        this.sfxInstances.forEach(audio => {

            audio.volume = this.getVolume("sfx");

        });

    },


/* =========================================
   06. AUDIO CREATION
========================================= */


    createAudio(src, loop = false) {


        if (typeof Audio === "undefined") {

            return null;

        }


        const audio = new Audio(src);


        audio.loop = loop;

        audio.preload = "auto";

        audio.volume = 0;


        audio.addEventListener(

            "error",

            () => {

                console.warn(

                    "[BTS AUDIO] Failed to load:",

                    src

                );

            },

            { once: true }

        );


        return audio;

    },


/* =========================================
   07. AUDIO FADE SYSTEM
========================================= */


    fade(audio, targetVolume, duration, callback) {


        if (!audio) return;


        this.clearFade(audio);


        const startVolume = audio.volume;

        const startTime = performance.now();


        if (duration <= 0) {

            audio.volume = targetVolume;

            if (callback) callback();

            return;

        }


        const timer = setInterval(() => {


            const elapsed =

                performance.now() - startTime;


            const progress = Math.min(

                elapsed / duration,

                1

            );


            audio.volume = Math.max(

                0,

                Math.min(

                    1,

                    startVolume +

                    (targetVolume - startVolume) *

                    progress

                )

            );


            if (progress >= 1) {


                this.clearFade(audio);


                if (callback) callback();

            }


        }, 30);


        this.fadeTimers.set(audio, timer);

    },


    clearFade(audio) {


        const timer = this.fadeTimers.get(audio);


        if (timer) {

            clearInterval(timer);

            this.fadeTimers.delete(audio);

        }

    },


/* =========================================
   08. BACKGROUND MUSIC
========================================= */


    async playMusic(name, options = {}) {


        if (!AUDIO_CONFIG.enabled) return false;

        if (!this.unlocked) return false;

        if (this.paused) return false;


        const src = this.getPath("music", name);


        if (!src) return false;


        if (

            this.music &&

            this.currentMusic === name &&

            !this.music.paused

        ) {

            return true;

        }


        const previous = this.music;


        const next = this.createAudio(

            src,

            options.loop !== false

        );


        if (!next) return false;


        next.volume = 0;


        try {


            await next.play();


            this.music = next;

            this.currentMusic = name;


            this.fade(

                next,

                this.getVolume("music"),

                options.fadeDuration ??

                AUDIO_CONFIG.fadeDuration

            );


            if (previous) {

                this.fade(

                    previous,

                    0,

                    options.fadeDuration ??

                    AUDIO_CONFIG.fadeDuration,

                    () => {

                        previous.pause();

                        previous.currentTime = 0;

                    }

                );

            }


            this.emit("bts:audio:musicchange", {

                track: name

            });


            return true;


        }

        catch (error) {


            console.warn(

                "[BTS AUDIO] Music playback blocked:",

                error

            );


            next.pause();


            return false;

        }

    },


    stopMusic(fadeDuration = AUDIO_CONFIG.fadeDuration) {


        if (!this.music) return;


        const audio = this.music;


        this.music = null;

        this.currentMusic = null;


        this.fade(

            audio,

            0,

            fadeDuration,

            () => {

                audio.pause();

                audio.currentTime = 0;

            }

        );


    },


/* =========================================
   09. ENVIRONMENTAL AUDIO
========================================= */


    async playAmbience(name, options = {}) {


        if (!AUDIO_CONFIG.enabled) return false;

        if (!this.unlocked) return false;

        if (this.paused) return false;


        const src = this.getPath(

            "ambience",

            name

        );


        if (!src) return false;


        if (

            this.ambience &&

            this.currentAmbience === name &&

            !this.ambience.paused

        ) {

            return true;

        }


        const previous = this.ambience;


        const next = this.createAudio(src, true);


        if (!next) return false;


        next.volume = 0;


        try {


            await next.play();


            this.ambience = next;

            this.currentAmbience = name;


            this.fade(

                next,

                this.getVolume("ambience"),

                options.fadeDuration ??

                AUDIO_CONFIG.fadeDuration

            );


            if (previous) {

                this.fade(

                    previous,

                    0,

                    options.fadeDuration ??

                    AUDIO_CONFIG.fadeDuration,

                    () => {

                        previous.pause();

                    }

                );

            }


            return true;


        }

        catch (error) {


            console.warn(

                "[BTS AUDIO] Ambience playback failed:",

                error

            );


            next.pause();


            return false;

        }

    },


    stopAmbience(duration = AUDIO_CONFIG.fadeDuration) {


        if (!this.ambience) return;


        const audio = this.ambience;


        this.ambience = null;

        this.currentAmbience = null;


        this.fade(

            audio,

            0,

            duration,

            () => {

                audio.pause();

                audio.currentTime = 0;

            }

        );

    },


/* =========================================
   10. SOUND EFFECTS
========================================= */


    playSfx(name, options = {}) {


        if (!AUDIO_CONFIG.enabled) return false;

        if (!this.unlocked) return false;

        if (this.paused) return false;


        const src = this.getPath("sfx", name);


        if (!src) return false;


        /* LIMIT SIMULTANEOUS SOUNDS */

        if (

            this.sfxInstances.size >=

            AUDIO_CONFIG.maxSfxInstances

        ) {


            const oldest =

                this.sfxInstances.values().next().value;


            if (oldest) {

                oldest.pause();

                oldest.currentTime = 0;

                this.sfxInstances.delete(oldest);

            }

        }


        const audio = this.createAudio(src);


        if (!audio) return false;


        audio.volume = this.getVolume("sfx");


        audio.playbackRate =

            options.playbackRate || 1;


        this.sfxInstances.add(audio);


        audio.addEventListener(

            "ended",

            () => {

                this.sfxInstances.delete(audio);

            },

            { once: true }

        );


        audio.play().catch(error => {


            this.sfxInstances.delete(audio);


            console.warn(

                "[BTS AUDIO] SFX playback failed:",

                error

            );

        });


        return true;

    },


/* =========================================
   11. AUDIO CONTROL
========================================= */


    mute() {


        this.muted = true;


        this.refreshVolumes();


        this.emit("bts:audio:mute");

    },


    unmute() {


        this.muted = false;


        this.refreshVolumes();


        this.emit("bts:audio:unmute");

    },


    toggleMute() {


        if (this.muted) {

            this.unmute();

        } else {

            this.mute();

        }


        return this.muted;

    },


    enable() {


        AUDIO_CONFIG.enabled = true;


        this.refreshVolumes();

    },


    disable() {


        AUDIO_CONFIG.enabled = false;


        this.refreshVolumes();

    },


/* =========================================
   12. PAUSE / RESUME
========================================= */


    pauseAll() {


        this.paused = true;


        if (this.music) {

            this.music.pause();

        }


        if (this.ambience) {

            this.ambience.pause();

        }


        this.sfxInstances.forEach(audio => {

            audio.pause();

        });


        this.emit("bts:audio:pause");

    },


    resumeAll() {


        if (!this.paused) return;


        this.paused = false;


        if (this.music) {

            this.music.play().catch(() => {});

        }


        if (this.ambience) {

            this.ambience.play().catch(() => {});

        }


        this.emit("bts:audio:resume");

    },


/* =========================================
   13. AUDIO UNLOCK
========================================= */


    bindUnlockEvents() {


        const unlock = () => {


            if (this.unlocked) return;


            this.unlocked = true;


            console.log(

                "[BTS AUDIO] AUDIO UNLOCKED"

            );


            this.emit("bts:audio:unlocked");


            window.removeEventListener(

                "pointerdown",

                unlock

            );


            window.removeEventListener(

                "keydown",

                unlock

            );

        };


        window.addEventListener(

            "pointerdown",

            unlock

        );


        window.addEventListener(

            "keydown",

            unlock

        );

    },


/* =========================================
   14. SCENE AUDIO
========================================= */


    playSceneAudio(scene) {


        switch (scene) {


            case "title":

                this.playMusic("title");

                this.stopAmbience();

                break;


            case "telescope":

                this.playMusic("telescope");

                this.playAmbience("space");

                break;


            default:

                this.playMusic("ship");

                this.playAmbience("ship");

                break;

        }

    },


/* =========================================
   15. EVENT CONNECTION
========================================= */


    bindEvents() {


        if (!window.BTS?.events) {

            console.warn(

                "[BTS AUDIO] Event system not found."

            );

            return;

        }


        const events = window.BTS.events;


        /* GAME START */

        events.on(

            "bts:start",

            () => {

                this.playSceneAudio(

                    window.BTS.app.currentScene

                );

            }

        );


        /* NEW GAME */

        events.on(

            "bts:newgame",

            () => {

                this.playMusic("ship");

                this.playAmbience("ship");

            }

        );


        /* SCENE CHANGE */

        events.on(

            "bts:screenchange",

            data => {


                const scene =

                    data?.scene ||

                    data?.screen ||

                    window.BTS.app.currentScene;


                this.playSceneAudio(scene);

            }

        );


        /* PAUSE */

        events.on(

            "bts:pause",

            () => {

                this.pauseAll();

            }

        );


        /* RESUME */

        events.on(

            "bts:resume",

            () => {

                this.resumeAll();

            }

        );


        /* WINDOW HIDDEN */

        events.on(

            "bts:windowhidden",

            () => {

                this.pauseAll();

            }

        );


        /* WINDOW VISIBLE */

        events.on(

            "bts:windowvisible",

            () => {

                this.resumeAll();

            }

        );


        /* OBJECT INTERACTION */

        events.on(

            "bts:interaction",

            () => {

                this.playSfx("interact");

            }

        );


        /* PANEL OPEN */

        events.on(

            "bts:interactionpanelopen",

            () => {

                this.playSfx("uiOpen");

            }

        );


        /* PANEL CLOSE */

        events.on(

            "bts:interactionpanelclose",

            () => {

                this.playSfx("uiClose");

            }

        );


        /* OBSERVATION */

        events.on(

            "bts:observationstart",

            () => {

                this.playSfx("scanStart");

            }

        );


        /* DISCOVERY */

        events.on(

            "bts:celestialdiscovered",

            () => {

                this.playSfx("discovery");

            }

        );


        /* SLEEP */

        events.on(

            "bts:sleep",

            () => {

                this.playSfx("sleep");

            }

        );


        /* PLAYER DAMAGE */

        events.on(

            "bts:playerdamage",

            () => {

                this.playSfx("damage");

            }

        );


        /* SAVE COMPLETE */

        events.on(

            "bts:savecomplete",

            () => {

                this.playSfx("save");

            }

        );


        /* GAME OVER */

        events.on(

            "bts:gameover",

            () => {

                this.stopMusic(500);

                this.playSfx("gameOver");

            }

        );

    },


/* =========================================
   16. EVENT EMISSION
========================================= */


    emit(eventName, data = {}) {


        if (window.BTS?.events) {

            window.BTS.events.emit(

                eventName,

                data

            );

        }

    },


/* =========================================
   17. AUDIO STATUS
========================================= */


    getStatus() {


        return {

            initialized: this.initialized,

            unlocked: this.unlocked,

            enabled: AUDIO_CONFIG.enabled,

            muted: this.muted,

            paused: this.paused,


            currentMusic: this.currentMusic,

            currentAmbience: this.currentAmbience,


            volumes: {

                master: AUDIO_CONFIG.masterVolume,

                music: AUDIO_CONFIG.musicVolume,

                sfx: AUDIO_CONFIG.sfxVolume,

                ambience: AUDIO_CONFIG.ambienceVolume

            },


            activeSfx: this.sfxInstances.size

        };

    },


/* =========================================
   18. CLEANUP
========================================= */


    destroy() {


        this.stopMusic(0);

        this.stopAmbience(0);


        this.sfxInstances.forEach(audio => {

            audio.pause();

            audio.src = "";

        });


        this.sfxInstances.clear();


        this.fadeTimers.forEach(timer => {

            clearInterval(timer);

        });


        this.fadeTimers.clear();


        this.initialized = false;

        this.paused = false;


    }

};


/* =========================================
   19. GLOBAL CONNECTION
========================================= */


window.BTS = window.BTS || {};


window.BTS.audio = AudioManager;


window.AudioManager = AudioManager;


/* =========================================
   20. INITIALIZATION
========================================= */


function initialize() {

    AudioManager.init();

}


if (document.readyState === "loading") {


    document.addEventListener(

        "DOMContentLoaded",

        initialize,

        { once: true }

    );


} else {


    initialize();

}


/* =========================================
   END OF AUDIO SYSTEM
========================================= */


})();