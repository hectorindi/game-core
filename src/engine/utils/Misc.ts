/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import * as PIXI from "pixi.js";
// Directly, not through utils.js: that module imports this one, and going back through it would
// be a cycle. logger.js imports nothing.
("use strict");

/**
 * @classdesc Misc
 * @constructs Misc
 * @memberOf module:Titan
 */
export class Misc {

    private static _instance: Misc;
    
    public static getInstance(): Misc {
        if (!this._instance) {
            this._instance = new Misc();
        }
        return this._instance;
    }

    constructor() {
    }

    getAsset(engine, assetDetails) {
        let asset;
        if (assetDetails.sprite !== undefined) {
            asset = engine.assetManager
                .getAsset(assetDetails.id, assetDetails.group)
                .getTextureById(assetDetails.sprite);
        } else {
            asset = engine.assetManager.getAsset(assetDetails.id, assetDetails.group).getTexture();
        }
        return asset;
    }

    createClassNameFromComponent(engine, className, name, component) {
        let stageFactory = engine.stageFactory,
            obj = null,
            dependency = stageFactory.getClassDef(className);
        if (dependency !== null) {
            obj = new dependency(name);
            obj.class = className;
            if (typeof component === "string") {
                stageFactory.formatComponent(obj, component);
            } else {
                stageFactory.format(obj, component);
            }
            engine.stageManager.initializeObject(obj);
        }
        return obj;
    }

    // createMovieClipFromComponent(engine, name, component) {
    //     var mc = new Video.Display.MovieClip(name);
    //     mc.class = "MovieClip";
    //     engine.stageFactory.formatComponent(mc, component);
    //     engine.stageManager.initializeObject(mc);
    //     return mc;
    // }

    // createBitmapObjectFromComponent(engine, name, component) {
    //     var obj = new Video.Display.BitmapObject(name);
    //     obj.class = "BitmapObject";
    //     engine.stageFactory.formatComponent(obj, component);
    //     engine.stageManager.initializeObject(obj);
    //     return obj;
    // }

    // createDisplayObjectFromComponent(engine, name, component) {
    //     var obj = new Video.Display.DisplayObject(name);
    //     obj.class = "DisplayObject";
    //     engine.stageFactory.formatComponent(obj, component);
    //     engine.stageManager.initializeObject(obj);
    //     return obj;
    // }

    getTexture(engine, id, group, sprite) {
        let texture = engine.assetManager.getAsset(id, group);
        if (sprite) {
            texture = texture.getTextureById(sprite);
        } else {
            texture = texture.getTexture();
        }
        return texture;
    }
    /**
     *
     * @param {String} string
     * @param {Hashmap[]} properties
     * @returns {String}
     */
    substitute(string, properties) {
        var result = null;
        if (string == null)
        {
            return result;
        }

        for (var key in properties) {
            string = string.replace("$(" + key + ")", properties[key]);
        }

        result = string.replace(/\$\(\w+\)/g, "");
        //\$\(\w+\)

        return result;
    }

    normaliseAngle(degrees, isRads) {
        var degs = isRads ? this.radToDeg(degrees) : degrees;

        degs = ((degs % 360) + 360) % 360;

        return isRads ? this.degToRad(degs) : degs;
    }

    degToRad(degrees) {
        return (degrees * Math.PI) / 180;
    }

    radToDeg(radians) {
        return (radians * 180) / Math.PI;
    }

    getLocalRotation(target, from) {
        
        const childWorldRotation = from.rotation; 
        const targetWorldRotation = target.rotation;  

        let rotationDifference = targetWorldRotation + childWorldRotation;

        if(from.parent !== null && from.parent.parent !== null){
            rotationDifference += this.getLocalRotation(from.parent, from.parent.parent);
        }

        return rotationDifference;
    }

    getLocalScale(target, from) {
        let targetScale = {x: target.scale.x, y: target.scale.y}
        let scale = {x: from.scale.x, y: from.scale.y};
        scale.x *= targetScale.x;
        scale.y *= targetScale.y;
        if(from.parent !== null && from.parent.parent !== null){
            scale.x *= this.getLocalScale(from.parent, from.parent.parent).x;
            scale.y *= this.getLocalScale(from.parent, from.parent.parent).y;
        }
        return scale;

    }

    mapTransformToTarget(source, target) {
        source.updateTransform();
        target.updateTransform();

        // Clone the world transforms so we don’t mutate originals
        const sourceMatrix = source.worldTransform.clone();
        const targetMatrix = target.worldTransform.clone().invert();

        // Apply source-to-global, then global-to-target
        const relativeMatrix = new PIXI.Matrix();
        relativeMatrix.copyFrom(targetMatrix);
        relativeMatrix.append(sourceMatrix); // Mutates relativeMatrix

        // Extract position
        const position = new PIXI.Point(relativeMatrix.tx, relativeMatrix.ty);

        // Extract scale
        const scaleX = Math.sqrt(relativeMatrix.a * relativeMatrix.a + relativeMatrix.b * relativeMatrix.b);
        const scaleY = Math.sqrt(relativeMatrix.c * relativeMatrix.c + relativeMatrix.d * relativeMatrix.d);

        // Optional: extract rotation in radians
        const rotation = Math.atan2(relativeMatrix.b, relativeMatrix.a);

        return {
            position,
            scale: { x: scaleX, y: scaleY },
            rotation,
            matrix: relativeMatrix
        };
    }

    hexStringToRGB(hex) {
        const subPos = hex.substring(0, 1) === "#" ? 1 : 2;
        const chars = hex.slice(subPos, subPos + 6);

        return {
            r: parseInt(chars.substring(0, 2), 16),
            g: parseInt(chars.substring(2, 4), 16),
            b: parseInt(chars.substring(4, 6), 16)
        };
    }

    rgbToHexString(r, g, b) {
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1, 7);
    }

    // getTintFromCode(fillCode) {
    //     const gameTints = Titan.engine.assetManager.getAsset("tints", "default");
    //     if (gameTints) {
    //         const tint = gameTints.getStringById(fillCode);
    //         if (tint) {
    //             return tint;
    //         }
    //     }

    //     const guiTints = Titan.engine.assetManager.getAsset("tints", "gui");
    //     const tint = guiTints.getStringById(fillCode);
    //     if (tint) {
    //         return tint;
    //     }

    //     const splitCode = fillCode.split("-")[0];
    //     return guiTints.getStringById(splitCode);
    // }

    isNumericCharacter(char) {
        const charCode = char.charCodeAt(0);
        if (charCode > 47 && charCode < 58) {
            return true;
        }
        return false;
    }

    normalizePoint(point) {
        const length = this.getLengthOfPoint(point);
        const oneOverLength = 1 / length;

        point.x *= oneOverLength;
        point.y *= oneOverLength;
    }

    getLengthOfPoint(point) {
        return Math.sqrt((point.x * point.x) + (point.y * point.y));
    }

    scalePointByValue(point, value) {
        point.x *= value;
        point.y *= value;
    }

    interpolateValue(currentValue, targetValue, lerp) {
        return ((targetValue - currentValue) * lerp) + currentValue;
    }

    rotatePoint(angle, point) {
        if (!angle) {
            return;
        }

        const sin = Math.sin(angle);
        const cos = Math.cos(angle);

        const newX = (point.x * cos) - (point.y * sin);
        const newY = (point.x * sin) + (point.y * cos);

        point.x = newX;
        point.y = newY;
    }

    /**
     * Renders the object and downloads what ends up on the canvas: correct
     * framing, correct letterboxing, screen resolution. Use this for anything
     * meant to look like the game window.
     *
     * Opaque, since the renderer clears to its background colour - the
     * letterbox bars are in the picture. Pass the root of everything that
     * should be drawn, not just the part wanted in shot; hideIds is what leaves
     * layers out.
     *
     * @param {String} objectId  id of the object to render.
     * @param {Object} [options]
     * @param {String[]} [options.hideIds]  ids of objects to hide for the duration of the capture.
     * @param {String} [options.filename]   name to download as.
     * @returns {Promise} Resolves once the image has been handed to the browser.
     */
    // screenshotScreen(objectId, options = {}) {
    //     return this.#takePicture(objectId, options, this.#extractScreen);
    // }

    // /**
    //  * Renders one display object into its own texture and downloads that: the
    //  * object alone, over a transparent background, with nothing behind it and
    //  * no letterboxing.
    //  *
    //  * The capture frame is in the object's local coordinates, so this only
    //  * frames as expected for an object whose local space is screen pixels. For
    //  * anything in design space use screenshotScreen().
    //  *
    //  * @param {String} objectId  id of the object to render.
    //  * @param {Object} [options]
    //  * @param {String[]} [options.hideIds]  ids of objects to hide for the duration of the capture.
    //  * @param {String} [options.filename]   name to download as.
    //  * @returns {Promise} Resolves once the image has been handed to the browser.
    //  */
    // screenshotObject(objectId, options = {}) {
    //     return this.#takePicture(objectId, options, this.#extractObject);
    // }

    // async #takePicture(objectId, options, extract) {
    //     const { renderer } = Titan.engine.videoDriver;
    //     const { stageManager } = Titan.engine;

    //     // Only restore what was actually visible to begin with, so a layer that
    //     // was already hidden for its own reasons doesn't get switched on by
    //     // taking a screenshot.
    //     const hidden = (options.hideIds ?? [])
    //         .map((id) => stageManager.getObjectById(id))
    //         .filter((object) => object && object.visible);
    //     hidden.forEach((object) => { object.visible = false; });

    //     try {
    //         const url = await extract.call(this, renderer, stageManager.getObjectById(objectId));

    //         const link = document.createElement("a");
    //         link.href = url;
    //         link.download = options.filename ?? "screenshot.png";

    //         // Trigger download
    //         link.click();

    //         // Optional cleanup
    //         link.remove();
    //     } finally {
    //         // In a finally so a failed extract can't leave the game with its UI
    //         // switched off.
    //         hidden.forEach((object) => { object.visible = true; });
    //     }
    // }

    /*
     * Grabs the renderer's own output, exactly what is on the canvas. The
     * explicit render() makes hidden layers show up rather than whatever the
     * last frame happened to contain.
     */
    #extractScreen(renderer, target) {
        renderer.render(target);
        return renderer.extract.base64();
    }

    /*
     * Renders the object into its own texture instead, which is what gives a
     * transparent background - but the frame rectangle is then interpreted in
     * that object's local coordinates.
     */
    #extractObject(renderer, target) {
        return renderer.extract.base64(
            target,
            undefined,
            undefined,
            new PIXI.Rectangle(
                0,
                0,
                renderer.screen.width,
                renderer.screen.height
            )
        );
    }

    getTravelTime(positionA, positionB, speed, minDuration, maxDuration) {
        const distance = Math.hypot(
            positionB.x - positionA.x,
            positionB.y - positionA.y
        );

        const duration = (distance / speed) * 1000;

        return Math.max(minDuration, Math.min(duration, maxDuration));
    }
}

export default new Misc();

//Type definitions

/**
 *
 * @typedef {Object} Point
 * @property {Number} x
 * @property {Number} y
 */

/**
 * An {@link AssetObjectImage} object for an image that is separate from a spritesheet
 * @typedef {Object} ImageObject
 * @property {String} id
 * @property {String} group
 */

/**
 * An {@link ImagePropertiesObject} object for an image on a spritesheet
 * @typedef {Object} AssetObject
 * @property {String} id
 * @property {String} group
 * @property {String} sprite
 */

/**
 *
 * @typedef {Object} Border
 * @property {Number} width
 * @property {String} colour
 * @property {...Gradient} gradient
 */

/**
 *
 * @typedef {Object} Gradient
 * @property {String} type Set to "linear" or "radial"
 * @property {Object[]} points Colours and positions where the gradient changes in the form of {@link ColourStop} objects
 * @property {Object} start
 * @property {Number} start.x
 * @property {Number} start.y
 * @property {String} start.colour
 * @property {String} start.radius
 * @property {Object} end
 * @property {Number} end.x
 * @property {Number} end.y
 * @property {String} end.colour
 * @property {String} end.radius
 */

/**
 *
 * @typedef {Object} Shadow
 * @property {Number} offsetX
 * @property {Number} offsetY
 * @property {Number} blur
 * @property {String} colour
 */

/**
 *
 * @typedef {Object} ColourStop
 * @property {Number} pos Float between 0 and 1
 * @property {String} colour
 */

/**
 *
 * @typedef {Object} BoundsProperties
 * @property {Number} x
 * @property {Number} y
 * @property {Number} width
 * @property {Number} height
 * @property {Number} radius
 */

/**
 *
 * @typedef {Object} ObjectBounds
 * @property {Number} x
 * @property {Number} y
 * @property {Number} width
 * @property {Number} height
 */

/**
 *
 * @typedef {Object} GroupObject
 * @property {String} group
 * @property {Object[]} assets Containing objects of types:
 * {@link AssetObjectAtlas}
 * {@link AssetObjectFrameSequence}
 * {@link AssetObjectImage}
 * {@link AssetObjectSpritesheet}
 * {@link AssetObjectText}
 */

/**
 *
 * @typedef {Object} ImagePropertiesObject
 * @property {String} id
 * @property {Number} x
 * @property {Number} y
 * @property {Number} width
 * @property {Number} height
 * @property {Number} rotate
 */

/**
 *
 * @typedef {Object} AssetObjectImage
 * @property {String} id
 * @property {String} type
 * @property {String} src
 */

/**
 *
 * @typedef {Object} AssetObjectAtlas
 * @property {String} id
 * @property {String} type
 * @property {String} src
 * @property {Object[]} images Containing objects of type {@link ImagePropertiesObject}
 */

/**
 *
 * @typedef {Object} AssetObjectSpritesheet
 * @property {String} id
 * @property {String} type
 * @property {String} src
 * @property {Number} frameCount
 * @property {Number} rowLength
 * @property {Number} frameWidth
 * @property {Number} frameHeight
 * @property {Number} playSequence
 * @property {Number} offsetX
 * @property {Number} offsetY
 * @property {Number} finalFrameWidth
 * @property {Number} finalFrameHeight
 */

/**
 *
 * @typedef {Object} AssetObjectFrameSequence
 * @property {String} id
 * @property {String} type
 * @property {String} src
 * @property {Object[]} frames
 * @property {Number} playSequence
 * @property {Number} offsetX
 * @property {Number} offsetY
 * @property {Number} frameOffset
 */

/**
 *
 * @typedef {Object} AssetObjectText
 * @property {String} id
 * @property {String[]} strings
 * @property {String} strings.id
 * @property {String} strings.text
 */

/**
 *
 * @typedef {Object} AudioSpriteObject
 * @property {String} id
 * @property {Number} start
 * @property {Number} end
 */

/**
 *
 * @typedef {Object} CanvasImageObject
 * @property {Number} x
 * @property {Number} y
 * @property {Number} width
 * @property {Number} height
 * @property {Number} [pivotX]
 * @property {Number} [pivotY]
 * @property {Number} [scaleX]
 * @property {Number} [scaleY]
 * @property {...ImageObject|...AssetObject} image This format will be used automatically ('asset' parameter is used if this is undefined)
 * @property {Image} asset The image retreived using [AssetManager]{@link module:Titan.AssetManager}
 */

/**
 *
 * @typedef {Object} AbsoluteTransform
 * @property {Number} x
 * @property {Number} y
 * @property {Number} scaleX
 * @property {Number} scaleY
 */

/**
 *
 * @typedef {Object} RectangleGeometry
 * @property {Number} x
 * @property {Number} y
 * @property {Number} width
 * @property {Number} height
 * @property {String} colour
 * @property {Number} radius
 * @property {...Border} border
 * @property {...Shadow} shadow
 */

/**
 * @typedef {Object} CircleGeometry
 * @property {Number} x
 * @property {Number} y
 * @property {Number} radius
 * @property {String} colour
 * @property {...Border} border
 * @property {...Shadow} shadow
 */

/**
 * @typedef {Object} LineGeometry
 * @property {Number} width
 * @property {String} cap Set to "butt", "round" or "square" (set to "butt" if undefined)
 * @property {Object} start
 * @property {Number} start.x
 * @property {Number} start.y
 * @property {Object} end
 * @property {Number} end.x
 * @property {Number} end.y
 * @property {...Shadow} shadow
 * @property {...Gradient} gradient Not used. If undefined then context.strokeStyle is set to line.colour
 */

/**
 *
 * @typedef {Object} MovieClipLabel
 * @property {Number} frame
 * @property {String} name
 */

/**
 *
 * @typedef {Object} MovieClipAssetObject
 * @property {String} id Id of animation in JSON file
 * @property {String} group JSON file group
 * @property {String} [animation] Used as the animation id if the animation is in a spritesheet
 */

/**
 *
 * @typedef {Object} MovieClipAssetObject
 * @property {Object} target object
 * @property {Object} from normally objects parent
 */
