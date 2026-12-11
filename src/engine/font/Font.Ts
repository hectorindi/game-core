/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
("use strict");
import { Utils } from "../../game-core-export";
import { Engine } from "../Engine";
import { Misc } from "../utils/Misc";
/**
 * @classdesc Font
 * @constructs Font
 * @memberOf module:Titan
 */
class Font {

    constructor() { 

    }

    static get MAX_ATTEMPT_COUNT() {
        return 5;
    }
    /**
     * Loads font JSON's using the filepaths from the config file and url variables
     * @param {String[]} filepaths
     * @param {function} oncomplete
     * @param {function} onerror

     */
    public loadFonts(filepaths: string[], oncomplete: Function, onerror: Function) {
        let onFontFileLoaded: Function;
        let onFontFileLoadError: Function;

        let fonts = Engine.content.getProperty("fonts"),
            urlVariables = Engine.content.getProperty("urlVariables");

        if (fonts !== null) {
            for (var key in filepaths) {
                filepaths[key] = filepaths[key].replace("$(fonts)", fonts);
            }
        }

        for (let key in filepaths) {
            filepaths[key] = Misc.getInstance().substitute(filepaths[key], urlVariables);
        }

        if (filepaths.length === undefined) {
            //Utils.Logger.error("expecting array as parameter in font load");
            return;
        }

        if (filepaths.length === 0) {
            if (oncomplete !== undefined) {
                oncomplete();
            }
            return;
        }
        let i = 0;
        onFontFileLoaded = () => {

            i += 1;

            if (i < filepaths.length) {
                this.loadFontFile(filepaths[i], onFontFileLoaded, onFontFileLoadError);
            } else {
                if (oncomplete !== undefined) {
                    oncomplete();
                }
            }
        };

        onFontFileLoadError = function () {
            if (onerror !== undefined) {
                onerror();
            }

            // One font failing to load should not stop us from trying to load any
            // remaining fonts
            onFontFileLoaded();
        };

        this.loadFontFile(filepaths[i], onFontFileLoaded, onFontFileLoadError);
    }
    
    /**
     * Load individual fonts from a font JSON
     * @param {JSON} fontGroup
     * @param {function} oncomplete
     * @param {function} onerror
     */
    loadFontGroup(fontGroup: any, oncomplete: Function, onerror: Function) {
        var i = 0,
            fontJSON = null,
            remaining = 0,
            fontLoaded = null,
            font = this;

        remaining = fontGroup.fonts.length;

        fontLoaded = (font : any) => {
            remaining -= 1;
            if (remaining === 0 && oncomplete !== undefined) {
                oncomplete();
            }
        };

        for (i = 0; i < fontGroup.fonts.length; i += 1) {
            fontJSON = fontGroup.fonts[i];
            font.loadFont(fontJSON, fontLoaded, onerror);
        }
    }
    /**
     *
     * @param {Object} object
     * @param {String} object.fontFamily
     * @param {String} object.src
     * @param {String} object.fontWeight
     * @param {function} oncomplete
     * @param {function} onerror
     */
    loadFont(object: any, oncomplete: Function, onerror: Function) {
        let attemptCount = 0,
            errorCallback: Function,
            font = this;

        errorCallback = (message: string) => {
            attemptCount += 1;
            if (attemptCount >= Font.MAX_ATTEMPT_COUNT) {
                if (onerror !== undefined) {
                    onerror();
                }
            } else {
                font.load(object, oncomplete, errorCallback);
            }
        };

        this.load(object, oncomplete, errorCallback);
    }
    /**
     * Load a single font
     * @param {Object} object
     * @param {String} object.fontFamily
     * @param {String} object.src
     * @param {String} object.fontWeight
     * @param {function} oncomplete
     * @param {function} onerror
     */
    async load(object: any, onComplete: Function, onError: Function) {
        const FONT_FACE = new FontFace(object.fontFamily, object.src);

        try {
            await FONT_FACE.load();
            document.fonts.add(FONT_FACE);
        }
        catch (err) {
            const MSG = "Failed to load font " + object.fontFamily + " - " + err;
            Utils.Logger.error(MSG);
            if (onError instanceof Function) {
                onError(MSG);
            }
            return;
        }

        if (onComplete instanceof Function) {
            onComplete(this);
        }
    }

    /**
     * Loads a single font JSON using a filepath
     * @param {String} filepath
     * @param {function} oncomplete
     * @param {function} onerror

     */
    loadFontFile(filepath:string, oncomplete: Function, onerror: Function) {
        var xhr: any = null,
            fileJSON = null,
            font = this;

        xhr = new XMLHttpRequest();
        xhr.open("get", filepath, true);
        xhr.addEventListener("load", () => {
            fileJSON = JSON.parse(xhr.responseText);
            if (fileJSON === undefined) {
                Utils.Logger.error("failed to parse font file: " + filepath);
            } else {
                font.loadFontGroup(fileJSON, oncomplete, onerror);
            }
        });
        xhr.addEventListener("error", (e: any) => {
            onerror();
            Utils.Logger.error("failed to load font file: " + filepath + e);
        });
        xhr.send(null);
    }
}

export default new Font();
