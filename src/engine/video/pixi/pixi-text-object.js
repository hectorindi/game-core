/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import * as PIXI from "pixi.js";
import { OutlineFilter } from '@pixi/filter-outline';
import Titan from "../../../core";
import { PixiContainerObject } from "./pixi-container-object";
import utils from "../../utils/utils";

/**
 * @classdesc Display Object is the base class for all visual elements
 * @constructs DisplayObject
 * @extends module:Titan.EventHandler
 * @memberOf module:Titan
 * @param {String} id
 */
export default class PixiTextObject extends window.hyperion_mixin(PIXI.Text, PixiContainerObject) {
    constructor(id) {
        super(id);
        PixiTextObject.prototype.construct.call(this, id);
    }
    construct(id) {
        this.curvedText = [];
        this._textFormat = null;
        this.outlineFilters = [];
        this.scaleToFit = false;
        this.maxWidth = 100;
        this.maxHeight = 0;
        this.minFontSize = 1;
        this.rawText = "";
        this.textFormat = {
            fontFamily: "Arial",
            fontSize: 36,
            fontStyle: "italic",
            fontWeight: "bold",
            fill: ["#ffffff", "#00ff99"], // gradient
            stroke: "#4a1850",
            strokeThickness: 5,
            dropShadow: true,
            dropShadowColor: "#000000",
            dropShadowBlur: 4,
            dropShadowAngle: Math.PI / 6,
            dropShadowDistance: 6,
            wordWrap: true,
            wordWrapWidth: 440,
            padding: 10,
        };
        this.originalTextFormat = {
            fontFamily: "Arial",
            fontSize: 36,
            fontStyle: "italic",
            fontWeight: "bold",
            fill: ["#ffffff", "#00ff99"], // gradient
            stroke: "#4a1850",
            strokeThickness: 5,
            dropShadow: true,
            dropShadowColor: "#000000",
            dropShadowBlur: 4,
            dropShadowAngle: Math.PI / 6,
            dropShadowDistance: 6,
            wordWrap: true,
            wordWrapWidth: 440,
            padding: 10,
        };
        this.addFormatter(this.textObjectFormat);
        this.addInitializer(this.textObjectInitialize);
    }
    /**
     * @param {@link DisplayContainerProperties} object JSON object from stage or component files
     */
    textObjectFormat(object) {

        if (object.textFormat !== undefined) {
            // Change to dyamic colour if using
            if (object.textFormat && object.textFormat.fill[0].charAt(0) === "@") {
                object.textFormat.fill[0] = utils.Misc.getTintFromCode(object.textFormat.fill[0]);
            }
            this.textFormat = object.textFormat;
            this.originalTextFormat = object.textFormat;
        }
        if (object.text !== undefined) {
            if (typeof object.text === "string") {
                this.text = object.text;
            } else {
                this.setTextFromResource(object.text)
            }
        }

        let rescaleText = false;
        if (object.maxWidth !== undefined) {
            rescaleText = rescaleText || this.maxWidth !== object.maxWidth;
            this.maxWidth = object.maxWidth;
        }
        if (object.maxHeight !== undefined) {
            rescaleText = rescaleText || this.maxHeight !== object.maxHeight;
            this.maxHeight = object.maxHeight;
        }
        if (object.minFontSize !== undefined) {
            rescaleText = rescaleText || this.minFontSize !== object.minFontSize;
            this.minFontSize = object.minFontSize;
        }
        if (object.scaleToFit !== undefined) {
            rescaleText = rescaleText || this.scaleToFit !== object.scaleToFit;
            this.scaleToFit = object.scaleToFit;
        }

        if (rescaleText) {
            this.setText(this.text);
        }

        if (object.outlineFilters !== undefined) {
            this.outlineFilters = object.outlineFilters;
        }
        if(object.curvedText !== undefined) {
            this.setAllCurvedText(object);
        }
    }

    /*
        Multi stroke sample
        "multiStroke": [
            {
                "stroke": "#440001",
                "thickness": 14,
                "dropShadow": {
                    "color": "#440001",
                    "blur": 20,
                    "distance": 2
                }
            },
            {
                "stroke": "#F40001",
                "thickness": 10
            },
            {
                "stroke": "#FEE526",
                "thickness": 7
            },
            {
                "stroke": "#FE8A05",
                "thickness": 3,
                "dropShadow": {
                    "color": "#440001",
                    "blur": 20,
                    "distance": 2
                }
            }
        ],
    */
    _buildMultiStrokeText(text)
    {
        const format = this.textFormat;

        const maxStroke = Math.max(
            ...(format.multiStroke || []).map(s => s.thickness || 0),
            0
        );

        const baseStyle = {
            fontFamily: format.fontFamily,
            fontSize: format.fontSize,
            fontWeight: format.fontWeight,
            align: format.align || "center",
            letterSpacing: format.letterSpacing || 0,
            lineJoin: "round",
            miterLimit: 2,
            padding: maxStroke + 6
        };

        const container = new PIXI.Container();

        for (let i = 0; i < format.multiStroke.length; i++)
        {
            const layer = format.multiStroke[i];

            const style = {
                ...baseStyle,
                fill: layer.fill || "#ffffff",
                stroke: layer.stroke,
                strokeThickness: layer.thickness || 0
            };

            if (layer.dropShadow)
            {
                style.dropShadow = true;
                style.dropShadowColor = layer.dropShadow.color || "#000000";
                style.dropShadowBlur = layer.dropShadow.blur || 4;
                style.dropShadowDistance = layer.dropShadow.distance || 0;
                style.dropShadowAngle = layer.dropShadow.angle || 0;
            }

            const t = new PIXI.Text(text, style);

            t.anchor.set(this.anchor.x, this.anchor.y);
            t.position.set(0, 0);
            t.resolution = 2;

            if (layer.alpha !== undefined)
            {
                t.alpha = layer.alpha;
            }

            container.addChild(t);
        }

        const fillText = new PIXI.Text(text, {
            ...baseStyle,
            fill: format.fill,
            strokeThickness: 0
        });

        fillText.anchor.set(this.anchor.x, this.anchor.y);
        fillText.position.set(0, 0);
        fillText.resolution = 2;

        container.addChild(fillText);

        return container;
    }

    setTextFromResource(resource) {
        const {id, group, string} = resource;
        this.text = this.rawText = Titan.engine.assetManager.getAsset(id, group).getStringById(string);
    }

    setAllCurvedText(object) {
        for (const text of object.curvedText) {
            this.curvedText.push(this.setCurvedText(text));
        }
    }

    setCurvedText(object) {
        const points = [];
        const curve = Math.PI / 180;

        for (let i = 0; i < object.maxRotation; i++) {
            points.push(new PIXI.Point(object.radius * Math.cos(curve * i), object.radius * Math.sin(curve * i)));
        }

        const texture = new PIXI.Texture(this.texture.clone());
        const curvedText = new PIXI.SimpleRope(texture, points);
        curvedText.transform.rotation = utils.Misc.degToRad(object.rotation);

        return curvedText;
    }

    getCurvedText() {
        return this.curvedText;
    }


    textObjectInitialize() { }

    /**
     * @param {Object} textFormat
     */
    set textFormat(textFormat) {
        if (textFormat !== null) {
            if (textFormat.lineJoin === undefined) {
                // defult stroke lineJoin to round to remove spikey text
                textFormat.lineJoin = "round";
            }

            if (textFormat.lineHeight === undefined && textFormat.fontSize) {
                textFormat.lineHeight = Math.round(textFormat.fontSize);
            }
            
            this.style = new PIXI.TextStyle(textFormat);
            this._textFormat = textFormat;
        }
    }

    get textFormat() {
        return this._textFormat;
    }

    /**
     * @param {String} text
     */
    set text(text) {
        if (this.text === text) {
            return;
        }
        this.setText(text);
    }

    /**
     * @returns {String} text
     */
    get text() {
        return this._text;
    }

    _calculateBounds() {
        super._calculateBounds();

        const fontSize = this.style?.fontSize ?? 0;
        const lineHeight = this.style?.lineHeight ?? Math.round(fontSize);
        const lines = this._textLines ? this._textLines.length : 1;
        const stroke = this.style?.strokeThickness ?? 0;

        const deterministicHeight = (lines * lineHeight) + stroke;

        const originalMinY = this._bounds.minY;

        // Keep horizontal bounds untouched
        const minX = this._bounds.minX;
        const maxX = this._bounds.maxX;

        this._bounds.minX = minX;
        this._bounds.maxX = maxX;

        // Preserve original top offset
        this._bounds.minY = originalMinY;
        this._bounds.maxY = originalMinY + deterministicHeight;
    }

    /**
     *
     * @param {*} text
     * @param {*} newValues
     * @param {*} replaceKey
     */
    setText(text, newValues, replaceKeys) {
        var measuredWidth = 0;
        if (this.textFormat) {
            this.textFormat = this.originalTextFormat; // reset back to json format
        }

        text = String(text === "" || text === null || text === undefined ? " " : text);
        this.rawText = text;

        if(newValues) {
            for (let i = 0; i < newValues.length; i++) {
                const textToReplace = replaceKeys ? replaceKeys[i] : `\$(value${i+1})`;
                text = text.replace(textToReplace, newValues[i]);
            }
        }

        // Change to dyamic colour if using
        if (this.textFormat && this.textFormat.fill[0].charAt(0) === "@") {
            const newFill = utils.Misc.getTintFromCode(this.textFormat.fill[0]);
            this.textFormat.fill[0] = newFill;
            this.style.fill[0] = newFill;
        }
        if (this.outlineFilters && this.outlineFilters.length > 0) {
            let outlineFilters = [];
            for (let index = 0; index < this.outlineFilters.length; index++) {
                outlineFilters.push(new OutlineFilter(this.outlineFilters[index].distance, this.outlineFilters[index].color));                    
            }
            this.filters = outlineFilters;
        }

        // Rudimentary scaling of text to fit a given width.
        // PIXI.TextMetrics should handle shadow/outline etc..
        if (this.scaleToFit === true && this.maxWidth + this.maxHeight > 0) {
            let measure = PIXI.TextMetrics.measureText(text, this.style);
            let checkBounds = () => {
                if (this.maxWidth > 0 && measure.width > this.maxWidth) {
                    return false;
                }
                if (this.maxHeight > 0 && measure.height > this.maxHeight) {
                    return false;
                }
                return true;
            };

            let inBounds = checkBounds();
            while (!inBounds) {
                var newStyle = this.style;
                newStyle.fontSize -= 1;
                this._textFormat = newStyle;
                measure = PIXI.TextMetrics.measureText(text, newStyle);
                if (newStyle.fontSize === this.minFontSize) {
                    break;
                }
                inBounds = checkBounds();
            }
        }

        if (this._multiContainer) {
            this.removeChild(this._multiContainer);
            this._multiContainer.destroy({ children: true });
        }

        if (this.textFormat && this.textFormat.multiStroke) {
            this._multiContainer = this._buildMultiStrokeText(text);
            this.addChild(this._multiContainer);
        } else {
            this._text = text;
        }
    }

    /**
     * Replace tokens on the currently displayed text
     * "newValues" and "replaceKeys" are corresponding arrays
     */
    replaceValues(newValues, replaceKeys) {
        this.setText(this.rawText, newValues, replaceKeys);
    }

    dispose() {
        this.style = null;
        super.dispose();
        super.destroy(true);
    }

    getMetrics() {
        return PIXI.TextMetrics.measureText(this._text, this.style);
    }
}
