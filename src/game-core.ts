/*
Copyright (C) 2026 Company iGaming - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import { Engine } from './engine/Engine';
import { LoadManager } from './engine/load/LoadManager';
import { WebEngine } from './engine/WebEngine';
import { Utils } from './game-core-export';
import { DeviceConfigs, OnCompleteCallback, CanvasType, UrlStubs } from './types';
/**
 * @module GameCore
 */

/**
 * @classdesc Base entry class for the hyperion engine
 * @constructs Core
 * @memberOf module:game-core
 */
let GameCore_instance: GameCore | null = null;

class GameCore {
    private _engine: Engine | null = null;
    private loadManager: LoadManager | null;

    constructor() {
        if (!GameCore_instance) {
            GameCore_instance = this;
        }
        this.loadManager = null;
        return GameCore_instance;
    }

    get engine(): Engine | null {
        return this._engine;
    }

    set engine(engine: Engine) {
        this._engine = engine;
    }

    public initializeExt(
        configs: DeviceConfigs,
        classDefs: Record<string, any>, // or specific class definitions object
        canvas?: CanvasType | OnCompleteCallback | null, // handles optional overloading if canvas is skipped
        oncomplete?: OnCompleteCallback,
        urlParamsToStub?: UrlStubs
    ): void {
        let config: string | null | any = null,
            urlVariables = [],
            GameCore = this;
        if (oncomplete instanceof Function === false &&
            canvas instanceof Function === true) {
            if (urlParamsToStub === undefined) {
                urlParamsToStub = oncomplete;
            }
            oncomplete = canvas;
            canvas = null;
        }

        this.loadManager = new LoadManager();
        urlVariables = GameCore.processURLVariables();
        this.stubUrlVariables(urlVariables, urlParamsToStub);

        if (Utils.Device.isMobile() === true) {
            config = configs["mobile"];
        } else if (Utils.Device.isTablet() === true) {
            if (Utils.Device.isIPad() === true) {
                config = configs["ipad"];
                if (config === undefined) {
                    config = configs["tablet"];
                }
            } else {
                config = configs["tablet"];
            }
        } else {
            config = configs["web"];
        }
        if (config === undefined) {
            Utils.Logger.error("failed to locate config file for current device");
            return;
        }

        if (typeof config === "string") {
            //config = Utils.Misc.substitute(config, urlVariables);
            // use loadmanager to load config file
            this.loadManager.loadConfig(config, (configJSON) => {
                if (configJSON.logging !== undefined) {
                    Utils.Logger.configure(configJSON.logging);
                }
                GameCore.initializeEngine(configJSON, urlVariables, classDefs, canvas, oncomplete);
            });
        } else {
            GameCore.initializeEngine(config, urlVariables, classDefs, canvas, oncomplete);
        }
    }

    protected stubUrlVariables(urlVariables, paramsToStub) {
        if (paramsToStub == null) {
            return;
        }

        for (const KEY in paramsToStub) {
            urlVariables[KEY] = paramsToStub[KEY];
        }
    }

    /**
     * Using the config file supplied initializes all sections of the game in the following order
     * [Plugins]{@link module:Titan.Core.initializePlugins}
     * [Fonts]{@link module:Titan.Core.initializeFonts}
     * [Assets]{@link module:Titan.Core.initializeAssets}
     * [Components]{@link module:Titan.Core.initializeComponents}
     * [Stages]{@link module:Titan.Core.initializeStages}
     * [HTML]{@link module:Titan.Core.initializeHTML}
     * [Audio]{@link module:Titan.Core.initializeAudio}
     *
     * @param {JSON} config Config file containt asset locations
     * @param {Hashmap[]} urlVariables Variables to modify urls based on language vendor and operator loadin the game
     * @param {Object} canvas Canvas object
     * @param {function} oncomplete On complete call back function
     *
     */
    initializeEngine(config, urlVariables, classDefs, canvas, oncomplete) {
        let Core = this;

        if (oncomplete instanceof Function === false &&
            canvas instanceof Function === true) {
            oncomplete = canvas;
            canvas = null;
        }

        this.engine = this.createEngine();

        // In dev builds expose the Core singleton so external tooling can reach the live engine.
        // Core is module-scoped (Core_instance above), so `Titan.Core.engine` is reachable inside
        // the bundle but from nowhere outside it. Test harnesses need the engine itself to observe
        // the render-loop crash path in engine.js: the "error" Event dispatched there has no
        // subscriber, and videoDriver.stopUpdateLoop() is the only unambiguous signal that the game
        // has stopped. Mirrors pixi-video-driver.js's __PIXI_RENDERER__ export.
        // #!if IS_DEV
        globalThis.__COMPANY_ENGINE_CORE__ = this;
        // #!endif

        this.engine.initialize(config, classDefs, canvas, urlVariables, this.loadManager)
            .then(() => {
                this.initializeRules(Engine.getInstance().content.getProperty("rules"), () => {
                    Core.CheckLanguage();
                    Engine.loadFromJSONObject(Engine.getInstance().content[Engine.getInstance().content.defaultLoad], oncomplete);
                });
            })
            .catch((error) => Utils.Logger.error("failed to create Engine"+error));
    }

    CheckLanguage() {
        // const CONTENT = this.engine.content;
        // const URL_VARS = CONTENT.getProperty("urlVariables");

        // // Convert language using '_' as a separator to use '-' as a separator.
        // // Client config should use the '-' separator.
        // // This is here to allow operators to use the '_' separator in their URL params instead if they want.
        // if (URL_VARS["lang"].includes("_") === true) {
        //     URL_VARS["lang"] = URL_VARS["lang"].replace("_", "-");
        // }

        // // Handle optional language aliasing.
        // // Aliasing should be applied before any fallback mechanism.
        // const ALIASES = CONTENT.getProperty("languageAliases");
        // if (ALIASES != null) {
        //     const ALIAS = ALIASES[URL_VARS["lang"]];
        //     if (ALIAS != null) {
        //         URL_VARS["lang"] = ALIAS;
        //     }
        // }

        // // Fallback mechansim for unsupported language.
        // const SUPPORTED = CONTENT.getProperty("supportedLanguages");
        // if (SUPPORTED.includes(URL_VARS["lang"]) === false) {
        //     // If configured language is a locale specification (e.g. "en-GB"),
        //     // fallback to the language part (e.g. "en") if that is supported.
        //     const SEPARATOR_IDX = URL_VARS["lang"].indexOf("-");
        //     if (SEPARATOR_IDX !== -1) {
        //         const LANG = URL_VARS["lang"].slice(0, SEPARATOR_IDX);
        //         if (SUPPORTED.includes(LANG) === true) {
        //             URL_VARS["lang"] = LANG;
        //             return;
        //         }
        //     }

        //     // Fallback to configured default language.
        //     URL_VARS["lang"] = CONTENT.getProperty("defaultLanguage");
        // }
    }

    initializeRules(filepath, onComplete) {
        // let xhr: XMLHttpRequest | null = null,
        //     fileJSON: any = null,
        //     core = this,
        //     urlVariables = null;

        // urlVariables = this.engine.content.getProperty("urlVariables");

        // filepath = Utils.Misc.substitute(filepath, urlVariables);

        // xhr = new XMLHttpRequest();
        // xhr.open("get", filepath, true);
        // xhr.addEventListener("load", function (e) {
        //     fileJSON = JSON.parse(xhr.responseText);
        //     if (fileJSON === undefined) {
        //         Utils.Logger.error("failed to parse rules JSON: " + filepath);
        //     } else {
        //         // Loads default rules from the rules.json
        //         for (let rule in fileJSON.default_rules) {
        //             core.engine.content.setProperty(rule, fileJSON.default_rules[rule]);
        //         }
        //         for (let rule in fileJSON) {
        //             core.engine.content.setProperty(rule, fileJSON[rule]);
        //         }

        //         onComplete.call(core);
        //     }
        // });
        // xhr.send(null);
    }

    /**
     * Store url variables in hashmap and remove them from the url
     * @returns {Hashmap[]} Key value pairs array
     */
    processURLVariables() {
        let pairs = location.search.slice(1).split("&"),
            urlVariables = [];

        pairs.forEach(function (pair) {
            pair = pair.split("=").toString();
            urlVariables[pair[0]] = decodeURIComponent(pair[1] || "");
        });
        return urlVariables;
    }

    /**
     * Create an instance of the relevant engine for the device being used
     * @returns {module:Titan.WebEngine} The relevant engine for device being used
     */
    createEngine(): Engine {
        return new WebEngine();
    }
}

export default new GameCore();