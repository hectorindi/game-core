import { Engine } from "../Engine";
import {SynchronousLoader} from "./SynchronousLoader";
export class LoadManager {
    private synchronusLoader: any;
    constructor() {
        this.synchronusLoader = new SynchronousLoader();
    }

    /**
     *
     * @param {String} url
     * @param {function} oncomplete
     */
    loadConfig(url: string, oncomplete: Function) {
        this.synchronusLoader.loadJSONFile(url, oncomplete);
    }

    /**
     *
     * @param {JSON} JSONObject
     * @param {function} oncomplete
     * @param {function} onerror
     */
    loadFromJSONObject(JSONObject, oncomplete, loadAudio?) {
        this.loadComponents(JSONObject.overrides, () => {
            this.loadUi(JSONObject, JSONObject.ui, () => { 
                this.loadFonts(JSONObject.fonts, () => {
                    this.loadAssets(JSONObject.assets, () => {
                        this.loadComponents(JSONObject.components, () => {                        
                            this.loadHTML(JSONObject.dom, () => {
                                const loadStages = () => {
                                    this.loadStages(JSONObject.stages, () => oncomplete && oncomplete());
                                }

                                if (loadAudio === true) {
                                    this.loadAudio(JSONObject.audio, loadStages);
                                } else {
                                    loadStages();
                                }
                            });
                        });
                    });
                });
            });
        });
    }

    /**
     *
     * @param {JSON} JSONObject
     * @param {function} oncomplete
     */
    loadComponents(JSONObject, oncomplete) {
        if (JSONObject !== undefined) {
            var event = new Event("componentLoadStart");
            Engine.schedule(event);
            if (JSONObject.mode === "synchronous") {
                this.synchronusLoader.loadComponents(JSONObject.urls, oncomplete);
            } else {
                //Logger.error("No asynchronous loader currently available");
            }
        } else {
            oncomplete();
        }
    }

    loadUi(fullJSONObject, JSONObjectUi, oncomplete){
        if (JSONObjectUi !== undefined) {
            var event = new Event("uiLoadStart");
            Engine.schedule(event);
            if (JSONObjectUi.mode === "synchronous") {
                this.synchronusLoader.loadUi(fullJSONObject, JSONObjectUi.urls, oncomplete);
            } else {
                //Utils.Logger.error("No asynchronous loader currently available");
            }
        } else {
            oncomplete();
        }
    }

    /**
     * Uses [Font]{@link module:Titan.Font.loadFonts} to download and initialize fonts for use
     * @param {JSON} config Config JSON object
     * @param {function} oncomplete Callback function
     */
    loadFonts(config, oncomplete) {
        const completeCallback = () => oncomplete && oncomplete();

        if (config === undefined) {
            completeCallback();
        } else {
            //Font.loadFonts(config, completeCallback);
        }
    }

    /**
     *
     * @param {JSON} JSONObject
     * @param {function} oncomplete
     */
    loadAssets(JSONObject, oncomplete) {
        if (JSONObject !== undefined) {
            const stage = Engine.getInstance().stageManager.getObjectById("loadStage");
            if (stage) {
                var event = new Event("assetLoadStart");
                //event.groupCount = JSONObject.urls.length;
                Engine.schedule(event);
            }
            
            if (JSONObject.mode === "synchronous") {
                this.synchronusLoader.loadAssets(JSONObject.urls, oncomplete);
            } else {
                //Utils.Logger.error("No asynchronous loader currently available");
            }
        } else {
            oncomplete();
        }
    }

    /**
     *
     * @param {JSON} JSONObject
     * @param {function} oncomplete
     */
    loadHTML(JSONObject, onComplete) {
        var loader = this;
        if (!JSONObject) {
            onComplete();
            return;
        }

        var event = new Event("htmlLoadStart");

        Engine.schedule(event);

        if (JSONObject.mode === "synchronous") {
            this.synchronusLoader.loadHTML(JSONObject.css, function () {
                loader.synchronusLoader.loadHTML(JSONObject.html, function () {
                    loader.synchronusLoader.loadHTML(JSONObject.js, () => onComplete && onComplete());
                });
            });
        } else {
            //Utils.Logger.error("No asynchronous loader currently available");
        }
    }
    /**
     * Initialize audio controller and download audio files
     * @param {JSON} JSONObject
     * @param {function} oncomplete Callback function
     */
    loadAudio(JSONObject, oncomplete) {
        var canvas = null,
            click = null,
            load = null,
            audioStore = null,
            audioConfig = null,
            loader = this;
        var event = new Event("audioLoadStart");
        Engine.schedule(event);

        if (JSONObject.mode === "synchronous") {
            this.synchronusLoader.loadAudio(JSONObject, oncomplete);
        } else {
            //Utils.Logger.error("No asynchronous loader currently available");
        }
    }

    /**
     *
     * @param {JSON} JSONObject
     * @param {function} oncomplete
     */
    loadStages(JSONObject, oncomplete) {
        window.dispatchEvent(new window.Event('resize')); // Fix Titan DOM element not being the correct size if no HTML files are loaded from config.json.
        if (JSONObject !== undefined) {
            var event = new Event("stageLoadStart");
            Engine.schedule(event);
            if (JSONObject.mode === "synchronous") {
                this.synchronusLoader.loadStages(JSONObject.urls, oncomplete);
            } else {
                //Utils.Logger.error("No asynchronous loader currently available");
            }
        } else {
            oncomplete();
        }
    }
}