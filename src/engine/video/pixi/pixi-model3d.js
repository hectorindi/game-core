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

import PixiDisplayObject from "./pixi-display-object";
import Titan from "../../../core";
import * as PIXI3D from "pixi3d/pixi7";

// Can't write this using the hyperion_mixin pattern with PIXI3D.Model as no
// API for setting the model data into a pre-constructed PIXI3D.Model.
export default class PixiModel3D extends PixiDisplayObject
{
    constructor(id)
    {
        super(id);

        this.currentAssetConfig = null;
        this.model = null;

        // WARNING: Do not overwrite these objects since we have bound change watchers to them.
        // Instead use the relevant setters to change their internal properties.
        // The idea is you can interpolate/tween/set PixiModel3D.position.x for example and the
        // change watchers will update this.model appropriately.
        this._position3D = new PIXI3D.Point3D(0, 0, 0, this.onPositionChange.bind(this));
        this._rotation3D = new PIXI3D.Point3D(0, 0, 0, this.onRotationChange.bind(this));
        this._scale3D = new PIXI3D.Point3D(1, 1, 1, this.onScaleChange.bind(this));

        this.addFormatter(this.modelFormat);
    }

    /**
     * JSON format:
     * {
     *   "id": "myModel",
     *   "class": "Model3D",
     *   "model": {
     *      "id": "myModelAsset"
     *      "group": "myModelAssetGroup"
     *    },
     *   "position3D": { "x": number, "y": number, "z": number }, // Optional
     *   "rotation3D": { "x": number, "y": number, "z": number }, // Optional, Euler angles in degrees
     *   "scale3D": { "x": number, "y": number, "z": number }, // Optional
     * }
     */
    modelFormat(object)
    {
        if (object.position3D !== undefined)
        {
            this._position3D.set(object.position3D.x, object.position3D.y, object.position3D.z);
        }
        if (object.rotation3D !== undefined)
        {
            this._rotation3D.set(object.rotation3D.x, object.rotation3D.y, object.rotation3D.z);
        }
        if (object.scale3D !== undefined)
        {
            this._scale3D.set(object.scale3D.x, object.scale3D.y, object.scale3D.z);
        }

        if (object.model !== undefined)
        {
            if (object.model.id !== this.currentAssetConfig?.id ||
                object.model.group !== this.currentAssetConfig?.group)
            {
                if (this.model != null)
                {
                    this.removeChild(this.model);
                }
                this.currentAssetConfig = object.model;
                const MODEL_DATA = Titan.engine.assetManager.getAsset(object.model.id, object.model.group).getModelData();
                this.model = PIXI3D.Model.from(MODEL_DATA);
                this.addChild(this.model);
                this.apply3DProps();
            }
        }
    }

    onPositionChange()
    {
        if (this.model != null)
        {
            this.model.position.set(this._position3D.x, this._position3D.y, this._position3D.z);
        }
    }

    onRotationChange()
    {
        if (this.model != null)
        {
            this.model.rotationQuaternion.setEulerAngles(this._rotation3D.x, this._rotation3D.y, this._rotation3D.z);
        }
    }

    onScaleChange()
    {
        if (this.model != null)
        {
            this.model.scale.set(this._scale3D.x, this._scale3D.y, this._scale3D.z);
        }
    }

    apply3DProps()
    {
        if (this.model == null)
        {
            return;
        }

        this.model.position.set(this._position3D.x, this._position3D.y, this._position3D.z);
        this.model.rotationQuaternion.setEulerAngles(this._rotation3D.x, this._rotation3D.y, this._rotation3D.z);
        this.model.scale.set(this._scale3D.x, this._scale3D.y, this._scale3D.z);
    }

    get position3D()
    {
        return this._position3D;
    }

    set position3D(pos)
    {
        this._position3D.set(pos.x, pos.y, pos.z);
    }

    get rotation3D()
    {
        return this._rotation3D;
    }

    set rotation3D(rot)
    {
        this._rotation3D.set(rot.x, rot.y, rot.z);
    }

    get scale3D()
    {
        return this._scale3D;
    }

    set scale3D(scale)
    {
        this._scale3D.set(scale.x, scale.y, scale.z);
    }
}
// #!endif
