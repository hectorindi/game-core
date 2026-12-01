import { EventDispatcher } from "./event/EventDispatcher";

export class Engine extends EventDispatcher {
    constructor() {
        super();
    }

    /**
     * Initialize engine using properties set in the Config JSON and creates instanses for
     * [AssetManager]{@link module:Titan.AssetManager}
     * [StageManager]{@link module:Titan.StageManager}
     * [StageFactory]{@link module:Titan.StageFactory}
     * [AudioManager]{@link module:Titan.AudioManager}
     * [ConnectionManager]{@link module:Titan.ConnectionManager}
     * [HTMLManager]{@link module:Titan.HTMLManager}
     * @param {JSON} config Config JSON
     * @param {Object} [canvas] If nor supplied new html5 canvas object is created and added to the Dom
     * @returns {Boolean} True if engine was successfully created
     */
    async initialize(config, classDefs, canvas, urlVariables, loadManager) {
        //this.initializeContent(config, urlVariables);

        // this.videoDriver = new Video.VideoDriver();
        // var isWebGL = this.videoDriver.initialize(
        //     this.content.landscapeViewportWidth,
        //     this.content.landscapeViewportHeight,
        //     this.content.clearColour,
        //     this.content.renderOptions
        // );

        // if (this.content.isDeveloper()) {
        //     new Developer();
        //     this.isDeveloper = true;
        //     this._stats = Stats();
        //     this.objectsPanel = this._stats.addPanel(new Stats.Panel("Obj", "#0ff", "#002"));
        //     this.eventsPanel = this._stats.addPanel(new Stats.Panel("Events", "#0f0", "#020"));
        //     this._stats.showPanel(0);
        //     document.body.appendChild(this._stats.dom);
        //     this.developerContainer = document.createElement("div");
        //     this.developerContainer.classList.add("developmentStats");
        //     document.body.appendChild(this.developerContainer);
        // }

        // if (isWebGL === false) {
        //     this.onWebGLAlert(urlVariables.lang);
        //     return Promise.reject();
        // }

        // this.initializeEventListeners(this.videoDriver.canvas);

        // this.assetManager = new AssetManager();
        // this.filterPool = new FilterPool();

        // this.loadManager = loadManager;

        // this.stageManager = new StageManager();

        // this.stageFactory = new StageFactory();
        // this.stageFactory.initialize(this.stageManager);

        // this.stageFactory.registerClasses(classDefs);

        // this.versionManager = new VersionManager();
        // this.versionManager.storeVersions(classDefs);

        // this.audioStore = new AudioStore();

        // this.connectionManager = new ConnectionManager();

        // this.gameWrapper = new GameWrapper();
        // await this.gameWrapper.initialize(urlVariables.wrapper ?? urlVariables.operator);

        // if (this.content.isDeveloper()) {
        //     this.videoDriver.startUpdateLoop(this.DeveloperUpdate.bind(this));
        // } else {
        //     this.videoDriver.startUpdateLoop(this.update.bind(this));
        // }

        // this.orientationHandler = new OrientationHandler();
        // this.orientationHandler.initialize(
        //     this.content.orientationSettings.mode,
        //     this.content.orientationSettings.orientation
        // );

        // this.handleOrientationChangeEvent();

        // this.addEventHandler("initialized", this);
        // this.addEventListener("initialized", this.initializeInputListeners);
    
        // // #!if IS_DEV
        // if (config.debugSpeeds !== undefined) {
        //     const SPEEDS = config.debugSpeeds;
        //     if (SPEEDS.slow != null && typeof (SPEEDS.slow) === "number") {
        //         this._debugSpeeds.slow = SPEEDS.slow;
        //     }
        //     if (SPEEDS.fast != null && typeof (SPEEDS.fast) === "number") {
        //         this._debugSpeeds.fast = SPEEDS.fast;
        //     }
        // }
        // #!endif
    }
}