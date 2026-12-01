/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/

import PixiDisplayObject from "./pixi-display-object";
import Titan from "../../../core";
import * as PIXI from "pixi.js";
import Utils from "../../utils/utils";

"use strict";

export default class PixiDisplacementContainer extends PixiDisplayObject
{
    constructor(id)
    {
        super(id);

        this.displaceMap = null;
        this.displaceSprite = null;
        this.displaceFilter = null;
        this.displaceScale = 1;
        this.displaceSpeed = { x: 1, y: 0 };
        this.displaceTextureScale = { x: 1, y: 1 };
        this.displaceOffset = { x: 0, y: 0 };

        this.addInitializer(PixiDisplacementContainer.prototype.initialize);
        this.addFormatter(PixiDisplacementContainer.prototype.format);
    }

    initialize()
    {
        this.createDisplaceSprite();
        this.createDisplaceFilter();

        const ENGINE = Titan.engine;

        ENGINE.addEventHandler("update", this);
        this.addEventListener("update", this.onUpdate);
    }

    dispose()
    {
        const ENGINE = Titan.engine;

        ENGINE.removeEventHandler("update", this);
        this.removeEventListener("update", this.onUpdate);

        super.dispose();
    }

    format(object)
    {
        if (object.displaceMap !== undefined)
        {
            this.displaceMap = object.displaceMap;
        }
        if (object.displaceScale !== undefined)
        {
            this.displaceScale = object.displaceScale;
        }
        if (object.displaceSpeed != undefined) 
        {
            this.displaceSpeed = object.displaceSpeed;
        }
        if (object.displaceOffset != undefined) 
        {
            this.displaceOffset = object.displaceOffset;
        }
        if (object.displaceTextureScale != undefined) 
        {
            this.displaceTextureScale = object.displaceTextureScale;
        }
    }

    createDisplaceSprite()
    {
        const ASSET_MAN = Titan.engine.assetManager;

        // Due to the way Titan handles atlased images, we can't currently support
        // a displacement map that comes from an atlas.
        // This is because the base texture will be the atlas page (not just the part of the atlas page we need)
        // so setting the texture wrap mode below would incorrectly set the wrap mode on the atlas page.
        if (this.displaceMap.image !== undefined)
        {
            let image = ASSET_MAN.getAsset(this.displaceMap.image.id, this.displaceMap.image.group);
            if (image !== null)
            {
                this.displaceSprite = PIXI.Sprite.from(image.getTexture());
            }
            else
            {
                Utils.Logger.warn("image not found id: " + this.displaceMap.image.id + " group: " + this.displaceMap.image.group);
            }
        }

        if (this.displaceSprite !== null)
        {
            this.displaceSprite.scale.x = this.displaceTextureScale.x;
            this.displaceSprite.scale.y = this.displaceTextureScale.y;
            this.displaceSprite.x += this.displaceOffset.x;
            this.displaceSprite.y += this.displaceOffset.y;
            // See comment here about wrap mode bug once texture preloaded - https://github.com/pixijs/pixijs/issues/4248#issuecomment-324695286
            this.displaceSprite.texture.baseTexture.wrapMode = PIXI.WRAP_MODES.REPEAT;
            this.addChild(this.displaceSprite);
        }
        else
        {
            Utils.Logger.warn("PixiDisplacementContainer (id: " + this.id + ") failed to create displaceSprite");
        }
    }
    

    createDisplaceFilter()
    {
        if (this.displaceSprite === null)
        {
            return;
        }

        this.displaceFilter = new PIXI.DisplacementFilter(this.displaceSprite, this.displaceScale);
        this.filters = [this.displaceFilter];
    }

    onUpdate()
    {
        if (this.displaceSprite === null)
        {
            return;
        }

        this.displaceSprite.x = (this.displaceSpeed.x + this.displaceSprite.x) % this.displaceSprite.width;
        this.displaceSprite.y = (this.displaceSpeed.y + this.displaceSprite.y) % this.displaceSprite.height;

        if (this.displaceSprite.x < 0)
        {
            this.displaceSprite.x += this.displaceSprite.width;
        }
        if (this.displaceSprite.y < 0)
        {
            this.displaceSprite.y += this.displaceSprite.height;
        }
    }
}