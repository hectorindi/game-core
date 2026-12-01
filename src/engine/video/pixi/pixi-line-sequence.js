/*
Copyright (C) 2025 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import * as PIXI from "pixi.js";
import { PixiContainerObject } from "./pixi-container-object";
import Titan from "../../../core";
import Utils from "../../utils/utils"

export default class PixiLineSequence extends window.hyperion_mixin(PIXI.Graphics, PixiContainerObject)
{
    constructor(id)
    {
        super(id);

        this.vertices = [];
        this.style = null;
        this.fillColour = null;
        this.fillAlpha = 1;

        this.addFormatter(this.sequenceFormat);
    }

    sequenceFormat(object)
    {
        let redraw = false;

        if (Array.isArray(object?.vertices) === true)
        {
            this.vertices = Utils.deepCopy(object.vertices);
            redraw = true;
        }
        if (object.style !== undefined)
        {
            this.style = object.style;
            redraw = true;
        }
        if (object.fillColour !== undefined)
        {
            let fillColour = object.fillColour;
            if (fillColour.charAt(0) === "@")
            {
                fillColour = Titan.engine.assetManager.getAsset("tints", "gui").getStringById(fillColour);
            }
            this.fillColour = fillColour;
            redraw = true;
        }
        if (object.fillAlpha !== undefined)
        {
            this.fillAlpha = object.fillAlpha;
            redraw = true;
        }

        if (redraw === true)
        {
            this.createImage();
        }
    }

    createImage()
    {
        this.clear();

        if (this.fillColour != null)
        {
            this.beginFill(this.fillColour, this.fillAlpha);
        }

        this.lineStyle(this.style);

        const START = this.vertices[0];
        this.moveTo(START.x, START.y);

        for (let i = 1; i < this.vertices.length; i++)
        {
            const V = this.vertices[i];
            this.lineTo(V.x, V.y);
        }

        if (this.fillColour != null)
        {
            this.endFill();
        }
    }
}
