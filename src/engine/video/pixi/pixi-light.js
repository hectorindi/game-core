/*
Copyright (C) 2025 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/

// Conditional compliation to prevent Titan being directly dependent on Pix3D.
// If your game needs 3D support, you should provide a
// game specific SUPPORTS_3D preprocessor definition via
// a game specific ./build/webpack.game.js, and make your game dependent on:
//  "pixi3d": "^2.5.0"
// #!if SUPPORTS_3D

import * as PIXI3D from "pixi3d/pixi7";
import { PixiContainerObject } from "./pixi-container-object";

export default class PixiLight extends window.hyperion_mixin(PIXI3D.Light, PixiContainerObject)
{
    constructor(id)
    {
        super(id);

        this.addFormatter(this.lightFormat);
        this.addInitializer(this.lightInitialize);
    }

    /**
     * JSON format:
     * {
     *   "id": "myLight",
     *   "class": "Light",
     *   "type": "point" | "directional" | "spot", // Required
     *   "intensity": number, // Optional, default 10
     *   "range": number, // Optional, default 10
     *   "colour": string | number, // Optional, colour as hex string/number
     *   "x": number, // Optional, 3D position x-component
     *   "y": number, // Optional, 3D position y-component
     *   "z": number, // Optional, 3D position z-component
     *   "rotation3D": { "x": number, "y": number, "z": number }, // Optional, Euler angles in degrees
     * }
     */
    lightFormat(object)
    {
        if (object.type !== undefined)
        {
            this.type = object.type;
        }
        if (object.intensity !== undefined)
        {
            this.intensity = object.intensity;
        }
        if (object.range !== undefined)
        {
            this.range = object.range;
        }
        if (object.colour !== undefined)
        {
            this.color = PIXI3D.Color.fromHex(object.colour);
        }
        // x and y position handled by DisplayContainer
        if (object.z !== undefined)
        {
            this.z = object.z;
        }
        if (object.rotation3D !== undefined)
        {
            this.rotationQuaternion.setEulerAngles(object.rotation3D.x, object.rotation3D.y, object.rotation3D.z);
        }
    }

    lightInitialize()
    {
        PIXI3D.LightingEnvironment.main.lights.push(this);
    }

    dispose()
    {
        const LIGHTS = PIXI3D.LightingEnvironment.main;
        const IDX = LIGHTS.findIndex((light) => light.id === this.id);
        if (IDX >= 0)
        {
            LIGHTS.splice(IDX, 1);
        }

        super.dispose();
    }
}
// #!endif
