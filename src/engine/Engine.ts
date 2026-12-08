import { AssetManager } from "./asset/AssetManager";
import { Developer } from "./developer/Developer";
import { StageFactory } from "./display/pixi/StageFactory";
import { StageManager } from "./display/pixi/StageManager";
import { FilterPool } from "./effect/FilterPool";
import { EventDispatcher } from "./event/EventDispatcher";
import { Content } from "./utils/Content";
import { VersionManager } from "./version/VersionManager";

import Stats from "stats.js";
import { PixiVideoDriver } from "./video/pixi/PixiVideoDriver";
const DEFAULT_DEBUG_SPEEDS = Object.freeze({
    normal: 1,
    fast: 3,
    slow: 0.25
});
export class Engine extends EventDispatcher {

    private static _instance: Engine;
    private useWindowDotLocation: boolean;
    private _paused: boolean;
    private minFPS: number;
    private contentVersion: string = '';
    
    public static assetManager: AssetManager;
    public static videoDriver: any;

    public stageFactory: StageFactory;
    public versionManager: VersionManager;
    
    public static stageManager: StageManager;
    public static isDeveloper: boolean = false;
    public static _eventFunctionCalls: number;
    public static orientationHandler;
    public static content: Content = null;

    private audioStore: boolean = false;
    private gameInnerHeight: number;
    private gameInnerHeightCheck: number;
    private navVisible: boolean = false;
    private connectionManager: boolean = false;
    private htmlManager: boolean = false;
  
    private _objectCount: number;
    private _maxObjects: number;

    public static loadManager;
    private _stats: Stats;
    private objectsPanel;
    private eventsPanel;
    private developerContainer;
    private filterPool:FilterPool;

    // #!if IS_DEV
    private _debugSpeedKeyHeld: number;
    private _debugSpeeds: Object;
    private _debugFrameTimeMultiplier: number;


    constructor() {
        super();
        this.useWindowDotLocation = false;
        this._paused = false;
        this.minFPS = 5;
        this.contentVersion = "";
        Engine.stageManager = null;
        this.stageFactory = null;
        this.audioStore = null;
        this.gameInnerHeight = 300;
        this.gameInnerHeightCheck = 0;
        this.navVisible = false;
        this.connectionManager = null;
        this.htmlManager = null;
        
        this._objectCount = 0;
        this._maxObjects = 1200;

        // #!if IS_DEV
        this._debugSpeedKeyHeld = 0;
        this._debugSpeeds = { ...DEFAULT_DEBUG_SPEEDS };
        this._debugFrameTimeMultiplier = (this._debugSpeeds as any).normal;
    }

    public static getInstance(): Engine {
        if (!this._instance) {
            this._instance = new Engine();
        }
        return this._instance;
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

        Engine.videoDriver = new PixiVideoDriver();
        var isWebGL = Engine.videoDriver.initialize(
            Engine.content.landscapeViewportWidth,
            Engine.content.landscapeViewportHeight,
            (Engine.content.clearColour),
            Engine.content.renderOptions
        );

        if (Engine.content.isDeveloper()) {
            new Developer();
            Engine.isDeveloper = true;
            this._stats = Stats();
            this.objectsPanel = this._stats.addPanel(new Stats.Panel("Obj", "#0ff", "#002"));
            this.eventsPanel = this._stats.addPanel(new Stats.Panel("Events", "#0f0", "#020"));
            this._stats.showPanel(0);
            document.body.appendChild(this._stats.dom);
            this.developerContainer = document.createElement("div");
            this.developerContainer.classList.add("developmentStats");
            document.body.appendChild(this.developerContainer);
        }

        if (isWebGL === false) {
            this.onWebGLAlert(urlVariables.lang);
            return Promise.reject();
        }

        this.initializeEventListeners(Engine.videoDriver.canvas);

        Engine.assetManager = new AssetManager();
        this.filterPool = new FilterPool();

        Engine.loadManager = loadManager;

        Engine.stageManager = new StageManager();

        this.stageFactory = new StageFactory();
        this.stageFactory.initialize(Engine.stageManager);

        this.stageFactory.registerClasses(classDefs);
    }

    onWebGLAlert(lang) {
        var URL: string = "../sgl-client-common/common/lang/" + lang + "/OopsWebGLMessage.jpg",
            image = document.createElement("IMG") as HTMLImageElement;
        image.src = URL;
        image.className = "webGLAlert";

        document.body.appendChild(image);
    }

    /**
     * Attach event listeneres
     * @param {Object} canvas Canvas Element
     */
    initializeEventListeners(canvas) {
        
    }

    /**
     * Handle hiding canvas and displaying rotatte to landscape image on mobile devises
     * @param {Object} event browser Orientation Event
     */
    handleOrientationChangeEvent(event?) {
        //this.orientationHandler.handleOrientationChange(event);
    }

}