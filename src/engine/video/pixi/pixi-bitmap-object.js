/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import * as PIXI from "pixi.js";
import * as PixiProjection from 'pixi-projection';
import { PixiContainerObject } from "./pixi-container-object";
import Utils from "../../utils/utils";
import Titan from "../../../core";

/**
 * @classdesc Bitmap Object
 * @constructs Bitmap Object
 * @memberOf module:Titan
 */
export default class PixiBitmapObject extends window.hyperion_mixin(PixiProjection.Sprite2d, PixiContainerObject) {
    constructor(id) {
        super(id);
        PixiBitmapObject.prototype.construct.call(this, id);
    }
    /**
     *  @param {String} id unused
     */
    construct(id) {
        this.imageSet = false;
        this.addFormatter(this.bitmapObjectFormat);
        this.addInitializer(this.bitmapObjectInitialize);
    }
    /**
     * Includes all {@link DisplayContainerProperties}
     * @typedef {Object} BitmapObjectProperties
     * @property {Number} anchorX
     * @property {Number} anchorY
     * @property {Number} tint Hex value to add to the image
     * @property {Number} forceHidden Used for bitmap images that are initialized with no image loaded to stop the default image being shown
     * @property {ImageObject} [image]
     * @property {AssetObject} [asset]
     */
    /**
     * Adds {@link BitmapObjectProperties} properties to {@link DisplayContainerProperties} properties
     * @param {...BitmapObjectProperties} object JSON object from stage or component files
     */
    bitmapObjectFormat(object) {
        var image = null;

        // Change to dyamic colour if using
        if (object.tint !== undefined) {
            if (object.tint.charAt(0) === "@") {
                this.tint = Utils.Misc.getTintFromCode(object.tint);
            } else {
                this.tint = object.tint;
            }
        }

        if (object.forceHidden !== undefined) {
            this.forceHidden = object.forceHidden;
        }

        if (typeof object.blendMode === "string") {
            const blendKey = object.blendMode;
            object.blendMode = PIXI.BLEND_MODES[blendKey];
            if (object.blendMode === undefined) {
                Utils.Logger.error("Invalid blendMode" + blendKey + " applied to " + this.id);
            }
        }

        if (object.blendMode !== undefined) {
            this.blendMode = object.blendMode;
        }

        if (object.projection !== undefined) {
            var tempImage = new PixiProjection.Sprite2d(PIXI.Texture.WHITE);
            this.addChild(tempImage);
            tempImage.width = object.projection.width;
            tempImage.height = object.projection.height;
            tempImage.alpha = 0;
            var quad = [
                new PIXI.ObservablePoint(null, null, object.projection.points[0].x, object.projection.points[0].y),
                new PIXI.ObservablePoint(null, null, object.projection.points[1].x, object.projection.points[1].y),
                new PIXI.ObservablePoint(null, null, object.projection.points[2].x, object.projection.points[2].y),
                new PIXI.ObservablePoint(null, null, object.projection.points[3].x, object.projection.points[3].y),
            ];
            this.proj.mapQuad(this, quad);
        }

        if (object.image !== undefined) {
            image = Titan.engine.assetManager.getAsset(object.image.id, object.image.group);
            if (image !== null) {
                this.setImage(image.getTexture());
            } else {
                Utils.Logger.warn("image not found id: " + object.image.id + " group: " + object.image.group);
            }
        } else if (object.asset !== undefined) {
            // multi image sprite sheet
            image = Titan.engine.assetManager.getAsset(object.asset.id, object.asset.group);
            if (image === null) {
                Utils.Logger.warn("image not found id: " + object.asset.id + " group: " + object.asset.group);
            } else {
                image = image.getTextureById(object.asset.sprite);
            }
            this.setImage(image);
        }
    }
    
    bitmapObjectInitialize() {
        if (this.imageSet === false) {
            this.setDefaultImage();
        }
    }
    /**
     * @Override
     * @param {Image} image
     */
    setDefaultImage(image) {
        if (this.forceHidden !== true) {
            var graphic = new PIXI.Graphics();
            graphic.beginFill(0x000000, 0.8);
            graphic.lineStyle(2, 0xff0000, 1);
            graphic.drawRect(0, 0, this.width <= 1 ? 100 : this.width, this.height <= 1 ? 100 : this.height);
            graphic.moveTo(0, 0);
            graphic.lineTo(this.width <= 1 ? 100 : this.width, this.height <= 1 ? 100 : this.height);
            graphic.endFill();
            this.texture = Titan.engine.videoDriver.renderer.generateTexture(graphic);
            var style = new PIXI.TextStyle({
                fontFamily: "Arial",
                fontSize: 16,
                fill: ["#00ff00"], // gradient
                dropShadow: false,
                wordWrap: true,
                wordWrapWidth: 540,
            });
            var baseText =
                " Object Id: " +
                this.id +
                "\n Object x: " +
                this.x +
                " Object y: " +
                this.y +
                "\n Object width: " +
                this.width +
                " Object height: " +
                this.height +
                "\n Object scale x: " +
                this.scale.x +
                " Object scale y: " +
                this.scale.y +
                "\n Object alpha: " +
                this.alpha;

            var richText = new PIXI.Text(baseText, style);
            richText.x = 20;
            richText.y = 20;
            richText.pivot = this.pivot;
            if (this.anchor !== undefined) {
                richText.pivot.x += this.anchor.x * (this.width <= 1 ? 100 : this.width);
                richText.pivot.y += this.anchor.y * (this.height <= 1 ? 100 : this.height);
            }
            richText.x = 10;
            richText.y = 10;
            richText.pivot = this.pivot;
            if (this.anchor !== undefined) {
                richText.pivot.x += this.anchor.x * (this.width <= 1 ? 100 : this.width);
                richText.pivot.y += this.anchor.y * (this.height <= 1 ? 100 : this.height);
            }
            this.addChild(richText);

            this.visible = true;
        }
    }

    /**
     *  @param {Image} image
     */
    setImage(image) {
        if (image === null) {
            this.setDefaultImage();
            return;
        }
        this.texture = image;
        this.imageSet = true;
    }

    dispose() {
        super.dispose();

        if (this.texture !== null) {
            Titan.engine.videoDriver.textureCache.discardTexture(this.texture);
            super.destroy({ children: true, texture: false, baseTexture: false });
        }
    }

    // Set a component's image to either an individual or atlased texture.
    setComponentTexture(texture)
    {
        const ENGINE = Titan.engine;

        if (texture.image !== undefined  && texture.image !== null)
        {
            // Individual (non-atlased) image
            let image = ENGINE.assetManager.getAsset(texture.image.id, texture.image.group);
            if (image !== null)
            {
                this.setImage(image.getTexture());
            }
            else
            {
                Titan.Utils.Logger.warn("image not found id: " + texture.image.id + " group: " + texture.image.group);
            }
        }
        else if (texture.asset !== undefined && texture.asset !== null)
        {
            // Atlased image
            let image = ENGINE.assetManager.getAsset(texture.asset.id, texture.asset.group);
            if (image === null)
            {
                Titan.Utils.Logger.warn("image not found id: " + texture.asset.id + " group: " + texture.asset.group);
            }
            else
            {
                image = image.getTextureById(texture.asset.sprite);
                this.setImage(image);
            }
        }
    }
}
