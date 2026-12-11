/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
"use strict";

import { Utils } from "../../game-core-export";

/**
 * @classdesc Content
 * @constructs Content
 * @memberOf module:Titan
 */
export class Content {
    private _width: number = 0;
    private _height: number  = 0;
    private _scaleX: number  = 1.0;
    private _scaleY: number  = 1.0;
    private _viewportWidth: number  = 800;
    private _viewportHeight: number  = 600;

    public landscapeViewportWidth: number  = 800;
    public landscapeViewportHeight: number  = 600;
    public _clearColour = "#000";

    private portraitViewportWidth: number  = 800;
    private portraitViewportHeight: number  = 600;
    private _orientationSettings = { mode: "fixed", orientation: "landscape" };
    private _originalViewportWidth: number  = 800;
    private _originalViewportHeight: number  = 600;
    private fullscreen = false;
    private mobileFullScreen = false;
    private _fullscreenMode: string = this.FULLSCREEN_MODE_AUTO_PREFER_HEIGHT;
    private centered = false;
    private developer = false;
    
    private _elapsed = 0;
    private properties = {};
    public defaultLoad = "preload";
    private _debugDisplay = false;
    private _layoutPreference = "right";
    private _deviceType = "desktop";

    public renderOptions = { antialias: false, transparent: false };
    
    //Check for value in local storage first
    private _displayCoins;
    private preLoadDelay;
    private preload;
    private _mainload;
    private contentVersion;
    private _displayOptions;

    private fillWindow:boolean = false;

     get mainload() {
        return this._mainload;
    }

    get FULLSCREEN_MODE_FIT_WIDTH() {
        return "fit-width";
    }

    get FULLSCREEN_MODE_FIT_HEIGHT() {
        return "fit-height";
    }
    
    get FULLSCREEN_MODE_AUTO_PREFER_WIDTH() {
        return "auto-prefer-width";
    }
    
    get FULLSCREEN_MODE_AUTO_PREFER_HEIGHT() {
        return "auto-prefer-height";
    }
    
    get FULLSCREEN_MODE_FIT_WIDTH_AND_HEIGHT() {
        return "fit-width-and-height";
    }
    /**
     *
     * @param {Object} config
    */
    parse(config) {
        var index = 0;
        if (config.displayOptions !== undefined) {
            this.displayOptions = config.displayOptions;
        }
        if (config.landscapeViewportWidth !== undefined) {
            this.landscapeViewportWidth = config.landscapeViewportWidth;
        }
        if (config.landscapeViewportHeight !== undefined) {
            this.landscapeViewportHeight = config.landscapeViewportHeight;
        }
        if (config.portraitViewportWidth !== undefined) {
            this.portraitViewportWidth = config.portraitViewportWidth;
        }
        if (config.portraitViewportHeight !== undefined) {
            this.portraitViewportHeight = config.portraitViewportHeight;
        }

        /*if (config.viewportWidth !== undefined) {
            this.viewportWidth = config.viewportWidth;
            this.originalViewportWidth = this.viewportWidth;
        }
        if (config.viewportHeight !== undefined) {
            this.viewportHeight = config.viewportHeight;
            this.originalViewportHeight = this.viewportHeight;
        }*/
        if (config.fillWindow !== undefined) {
            this.fillWindow = config.fillWindow;
        }
        if (config.fullscreen !== undefined) {
            this.fullscreen = config.fullscreen;
        }
        if (config.mobileFullScreen !== undefined) {
            this.mobileFullScreen = config.mobileFullScreen;
        }
        
        if (config.fullscreenMode !== undefined) {
            this.fullscreenMode = config.fullscreenMode;
        }
        if (config.centered !== undefined) {
            this.centered = config.centered;
        }
        if (config.developer !== undefined) {
            this.developer = config.developer;
        }
        if (config.clearColour !== undefined) {
            this.clearColour = config.clearColour;
        }
        if (config.properties !== undefined) {
            for (index as any in config.properties) {
                this.properties[index] = config.properties[index];
            }
            this.displayCoins = localStorage.getItem((this.properties as any).gameId + "-" + "displayInCoins");
            if (this.displayCoins !== null) {
                this.displayCoins = this.displayCoins === "true" ? true : false;
            } else {
                this.displayCoins = false;
            }
        }
        if (config.orientationSettings !== undefined) {
            this.orientationSettings = config.orientationSettings;
        }
        if (config.preLoadDelay !== undefined) {
            this.preLoadDelay = config.preLoadDelay;
        }
        if (config.defaultLoad !== undefined) {
            this.defaultLoad = config.defaultLoad;
        }
        if (config.preload !== undefined) {
            this.preload = config.preload;
        }
        if (config.mainload !== undefined) {
            this._mainload = config.mainload;
        }
        if (config.debugDisplay !== undefined) {
            this._debugDisplay = config.debugDisplay;
        }
        if (config.layoutPreference !== undefined) {
            this.layoutPreference = config.layoutPreference;
        }
        if (config.contentVersion !== undefined) {
            this.contentVersion = config.contentVersion;
        }
        if (config.renderOptions !== undefined) {
            const IS_MOBILE = Utils.Device.isMobile() || Utils.Device.isTablet();
            if (config.renderOptions.mobile !== undefined && IS_MOBILE === true)
            {
                this.renderOptions = config.renderOptions.mobile;
            }
            else if (config.renderOptions.web !== undefined && IS_MOBILE === false)
            {
                this.renderOptions = config.renderOptions.web;
            }
            else
            {
                this.renderOptions = config.renderOptions;
            }
        }
    }
    /**
     * @returns {Number}
     */
    get width(): number {
        return this._width;
    }
    /**
     *
     * @param {Number} width
     */
    set width(width: number) {
        this._width = width;
    }
    /**
     *
     * @param {Number} height
     */
    set height(height: number) {
        this._height = height;
    }
    /**
     *
     * @returns {Number}
     */
    get height(): number {
        return this._height;
    }
    /**
     *
     * @param {Number} scaleX
     */
    set scaleX(scaleX: number) {
        this._scaleX = scaleX;
    }
    /**
     *
     * @returns {Number}
     */
    get scaleX(): number {
        return this._scaleX;
    }
    /**
     *
     * @param {Number} scaleY
     */
    set scaleY(scaleY: number) {
        this._scaleY = scaleY;
    }
    /**
     *
     * @returns {Number}
     */
    get scaleY(): number {
        return this._scaleY;
    }
    /**
     *
     * @returns {Number}
     */
    get viewportWidth(): number {
        return this._viewportWidth;
    }
    /**
     *
     * @returns {Number}
     */
    get viewportHeight(): number {
        return this._viewportHeight;
    }

    /**
     *
     * @returns {boolean}
     */
    get debugDisplay(): boolean {
        return this._debugDisplay;
    }

    /**
     *
     * @returns {String}
     */
    get deviceType(): string{
        return this._deviceType;
    }
    
    /**
     *
     * @param {Number} viewportWidth
     */
    set viewportWidth(viewportWidth: number) {
        this._viewportWidth = viewportWidth;
    }
    /**
     *
     * @param {Number} viewportHeight
     */
    set viewportHeight(viewportHeight: number) {
        this._viewportHeight = viewportHeight;
    }

    /**
     *
     * @param {string} deviceType
     */
    set deviceType(deviceType: string) {
        this._deviceType = deviceType;
    }
    /**
     *
     * @returns {Number}
     */
    get originalViewportWidth() {
        return this._originalViewportWidth;
    }
    /**
     * @param {Number} originalViewportWidth
     */
    set originalViewportWidth(originalViewportWidth) {
        this._originalViewportWidth = originalViewportWidth;
    }
    /**
     *
     * @returns {Number}
     */
    get originalViewportHeight() {
        return this._originalViewportHeight;
    }
    /**
     * @param {Number} originalViewportHeight
     */
    set originalViewportHeight(originalViewportHeight) {
        this._originalViewportHeight = originalViewportHeight;
    }
    /**
     *
     * @returns {Boolean}
     */
    get layoutPreference() {
        return this._layoutPreference;
    }

    /**
     *
     * @returns {Boolean}
     */
    set layoutPreference(layoutPreference) {
        this._layoutPreference = layoutPreference;
    }
    /**
     *
     * @returns {Boolean}
     */
    isFillWindow() {
        return this.fillWindow;
    }
    /**
     *
     * @returns {Boolean}
     */
    isFullscreen() {
        return this.fullscreen;
    }

    /**
     *
     * @returns {Boolean}
     */
    isMobileFullscreen() {
        return this.mobileFullScreen;
    }
    
    /**
     *
     * @returns {String}
     */
    get fullscreenMode() {
        return this._fullscreenMode;
    }
    /**
     * @param {String} fullscreenMode
     */
    set fullscreenMode(fullscreenMode) {
        this._fullscreenMode = fullscreenMode;
    }
    /**
     *
     * @returns {String}
     */
    get displayOptions() {
        return this._displayOptions;
    }
    /**
     * @param {String} displayOptions
     */
    set displayOptions(displayOptions) {
        this._displayOptions = displayOptions;
    }
    /**
     *
     * @returns {Boolean}
     */
    isDeveloper() {
        return this.developer;
    }
    /**
     *
     * @returns {Boolean}
     */
    isCentered() {
        return this.centered;
    }
    /**
     *
     * @returns {String}
     */
    get clearColour() {
        return this._clearColour;
    }
    /**
     * @param {Number} clearColour
     */
    set clearColour(clearColour) {
        this._clearColour = clearColour;
    }
    /**
     *
     * @param {Number} elapsed
     */
    set elapsed(elapsed) {
        this._elapsed = elapsed;
    }
    /**
     *
     * @returns {Number}
     */
    get elapsed() {
        return this._elapsed;
    }
    /**
     *
     * @param {String} propertyName
     * @returns {String | Number}
     */
    getProperty(propertyName) {
        if (this.properties[propertyName] !== undefined) {
            return this.properties[propertyName];
        } else {
            return null;
        }
    }
    /**
     * @returns {Number}
     */
    getContentVersion() {
        return this.contentVersion;
    }
    /**
     *
     * @param {String} propertyName
     * @param {String | Number} propertyValue
     */
    setProperty(propertyName, propertyValue) {
        this.properties[propertyName] = propertyValue;
    }
    /**
     *
     * @returns {String}
     */
    get orientationSettings() {
        return this._orientationSettings;
    }
    /**
     *
     * @returns {String}
     */
    set orientationSettings(orientationSettings) {
        this._orientationSettings = orientationSettings;
    }

    /**
     *  @returns {String | Number}
     */
    get displayCoins() {
        return this._displayCoins;
    }
    /**
     * @param {String | Number} displayCoins
     */
    set displayCoins(displayCoins) {
        this._displayCoins = displayCoins;
    }
}
