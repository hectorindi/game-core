/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/

import * as PIXI from "pixi.js";
import { PixiContainerObject } from "./pixi-container-object";
import Utils from "../../utils/utils";
import Titan from "../../../core";

"use strict";

export default class PixiTilingSprite extends window.hyperion_mixin(PIXI.TilingSprite, PixiContainerObject)
{
    constructor(id)
    {
        /**
         * Pixi's TilingSprite requires a texture passed in the constructor, assigning a new empty base
         * texture until replacement is performed.
         */
        super(id, new PIXI.Texture(new PIXI.BaseTexture()));

        this.addFormatter(PixiTilingSprite.prototype.format);
    }

    format(object)
    {
        var image = null;

        // Change to dynamic colour if using
        if (object.tint !== undefined)
        {
            if (object.tint.charAt(0) === "@")
            {
                this.tint = Utils.Misc.getTintFromCode(object.tint);
            } else
            {
                this.tint = object.tint;
            }
        }

        if (object.forceHidden !== undefined)
        {
            this.forceHidden = object.forceHidden;
        }

        if (typeof object.blendMode === "string") {
            const blendKey = object.blendMode;
            object.blendMode = PIXI.BLEND_MODES[blendKey];
            if (object.blendMode === undefined) {
                Utils.Logger.error("Invalid blendMode" + blendKey + " applied to " + this.id);
            }
        }

        if (object.blendMode !== undefined)
        {
            this.blendMode = object.blendMode;
        }

        if (object.image !== undefined)
        {
            image = Titan.engine.assetManager.getAsset(object.image.id, object.image.group);
            if (image !== null)
            {
                this.texture = image.getTexture();
            } else
            {
                Utils.Logger.warn("image not found id: " + object.image.id + " group: " + object.image.group);
            }
        } else if (object.asset !== undefined)
        {
            // multi image sprite sheet
            image = Titan.engine.assetManager.getAsset(object.asset.id, object.asset.group);
            if (image === null)
            {
                Utils.Logger.warn("image not found id: " + object.asset.id + " group: " + object.asset.group);
            } else
            {
                image = image.getTextureById(object.asset.sprite);
            }
            this.texture = image;
        }

        /**
         * Width defaults to 100 if not supplied.
         * Width of the visual area in pixels, that the tiled sprite will occupy.
         */
        if (object.width !== undefined)
        {
            this.width = object.width;
        }

        /**
         * Height defaults to 100 if not supplied.
         * Height of the visual area in pixels, that the tiled sprite will occupy.
         */
        if (object.height !== undefined)
        {
            this.height = object.height;
        }

        /**
         * Flags whether the tiling pattern should originate from the origin instead of the top-left
         * corner in local space.
         * This will make the texture coordinates assigned to each vertex dependent on the value of
         * the anchor.
         * If false, the top-left corner always gets the (0, 0) texture coordinate.
         * Defaults to false.
         */
        if (object.uvRespectAnchor !== undefined)
        {
            this.uvRespectAnchor = object.uvRespectAnchor;
        }

        /**
         * Scale of the texture image.
         * For example, a width: 100, height: 100 area with a texture with width: 20, height: 20
         * with a scale of x: 1, y: 1 will result in an area with 5x tiled texture in x and y.
         * Supplied as a point object with an x and a y component.
         * e.g. {x: 0.1, y: 0.1}
         */
        if (object.tileScale !== undefined)
        {
            this.tileScale = object.tileScale;
        }

        // The position of the texture image (i.e. the uv-coordinates).
        if (object.tilePosition !== undefined)
        {
            this.tilePosition = object.tilePosition;
        }
    }

    dispose()
    {
        super.dispose();

        if (this.texture !== null)
        {
            Titan.engine.videoDriver.textureCache.discardTexture(this.texture);
            super.destroy({ children: true, texture: false, baseTexture: false });
        }
    }
}
