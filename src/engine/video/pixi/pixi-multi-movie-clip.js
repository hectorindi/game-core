/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/

import DisplayObject from "./pixi-display-object";
import Titan from "../../../core";
import Utils from "../../utils/utils";

"use strict";

// Supports having multiple MovieClip children as named animations in a single object.
// Sample json config:
/**
   {
       "id": "myMultiClip",
       "class": "MultiMovieClip",
       "x": 540,
       "y": 300,
        "animIds": [
            "open",
            "win"
        ],
        "initialAnimId": "open",
        "children": [
            {
                "id": "open",
                "class": "MovieClip",
                "assets": [
                    {
                        "id": "greenboxopen",
                        "group": "symbols"
                    }
                ],
                "anchorX": 0.5,
                "anchorY": 0.5,
                "playing": false,
                "loop": false,
                "playSequence": 0,
                "animationSpeed": 30
            },
            {
                "id": "win",
                "class": "MovieClip",
                "assets": [
                    {
                        "id": "greenboxpulse",
                        "group": "symbols"
                    }
                ],
                "anchorX": 0.5,
                "anchorY": 0.5,
                "playing": false,
                "loop": true,
                "playSequence": 2,
                "animationSpeed": 30
            }
        ]
    }
 */
export default class PixiMultiMovieClip extends DisplayObject
{
    constructor(id)
    {
        super(id);

        this.animations = [];
        this.currentAnim = null;

        this.animIds = [];
        this.initialAnimId = null;

        this.addInitializer(PixiMultiMovieClip.prototype.initialize);
        this.addFormatter(PixiMultiMovieClip.prototype.format);
    }

    dispose()
    {
        this.animations.length = 0;
        this.currentAnim = null;
        super.dispose();
    }

    initialize()
    {
        // Clear animation store in case we are initializing
        // an instance that was initialized previously
        this.animations.length = 0;
        this.currentAnim = null;

        for (const ID of this.animIds)
        {
            const ANIM = this.getChildById(ID);
            if (ID === this.initialAnimId)
            {
                this.currentAnim = ANIM;
                ANIM.visible = true;
            }
            else
            {
                ANIM.visible = false;
            }
            this.animations.push(ANIM);
        };
    }

    format(object)
    {
        if (object.animIds !== undefined)
        {
            this.animIds = object.animIds;
        }
        if (object.initialAnimId !== undefined)
        {
            this.initialAnimId = object.initialAnimId;
        }
    }

    play(animId, onComplete) {
        this.#tryAssignNewAnim(animId);

        if (onComplete != null && onComplete instanceof Function) {
            this.currentAnim.addEventListener("complete", () => {
                this.currentAnim.removeEventListener("complete");
                onComplete();
            });
        }

        this.currentAnim.play();
    }

    gotoAndPlay(animId, frame, onComplete) {
        this.#tryAssignNewAnim(animId);

        if (onComplete != null && onComplete instanceof Function) {
            this.currentAnim.addEventListener("complete", () => {
                this.currentAnim.removeEventListener("complete");
                onComplete();
            });
        }

        this.currentAnim.gotoAndPlay(frame);
    }

    #tryAssignNewAnim(animId) {
        if (animId === this.currentAnim.id) {
            return;
        }

        this.gotoAndStop(0);
        this.currentAnim.visible = false;

        let found = false;
        for (const ANIM of this.animations) {
            if (animId === ANIM.id) {
                this.currentAnim = ANIM;
                this.currentAnim.visible = true;
                found = true;
                break;
            }
        }

        if (found === false) {
            Utils.Logger.warn("PixiMultiMoveClip (id: " + this.id + ") failed to play animId " + animId);
            return;
        }
    }

    stop()
    {
        this.currentAnim.stop();
    }

    gotoAndStop(frame)
    {
        this.currentAnim.gotoAndStop(frame);
    }

    switchAnim(animId)
    {
        this.gotoAndStop(0);

        if (animId !== this.currentAnim.id)
        {
            this.currentAnim.visible = false;

            let found = false;
            for (const ANIM of this.animations)
            {
                if (animId === ANIM.id)
                {
                    this.currentAnim = ANIM;
                    this.currentAnim.visible = true;
                    found = true;
                    break;
                }
            }

            if (found === false)
            {
                Utils.Logger.warn("PixiMultiMoveClip (id: " + this.id + ") failed to switch to animId " + animId);
            }
        }
    }

    hasAnim(animId)
    {
        let found = false;

        for (const ANIM of this.animations)
        {
            if (animId === ANIM.id)
            {
                found = true;
                break;
            }
        }

        return found;
    }
}