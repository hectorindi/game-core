/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import { PathTween } from "../tween/path-tween";
import { Emitter } from "./emitter";
import Titan from "../../..//core";
/**
 * @module Slot
 */

("use strict");
/**
 * @classdesc TrailEmitter
 * @constructs TrailEmitter
 * @memberOf module:TrailEmitter
 * @extends module:Game.Game
 * @param {String} id
 */
//type of emitter for trails
export class TrailEmitter extends Emitter {
    constructor(id) {
        super(id);
        TrailEmitter.prototype.construct.call(this, id);
    }

    construct(id) {
        this.trailSetupEmitterEvents = [];
        this.duration = 0;
        this.addInitializer(TrailEmitter.prototype.initialize);
        this.addFormatter(TrailEmitter.prototype.format);
    }

    /**
     *
     */
    initialize() {
        let engine = Titan.engine;
        this.trailObjects = [];
        this.trailIndex = 0;
        engine.addEventHandler("trailEmitterEmit", this);
        this.addEventListener("trailEmitterEmit", this.onTrailEmitterEmit);
        engine.addEventHandler("trailEmitterEmitSingle", this);
        this.addEventListener("trailEmitterEmitSingle", this.onTrailEmitterEmitSingle);

        if (this.trailSetupEmitterEvents !== null) {
            for (let i = 0; i < this.trailSetupEmitterEvents.length; i++) {
                Titan.engine.addEventHandler(this.trailSetupEmitterEvents[i], this);
                this.addEventListener(this.trailSetupEmitterEvents[i], this.setupEmitter);
            }
        }
    }
    /**
     *
     * @param {type} object
     */
    format(object) {
        if (object.pathPoints !== undefined) {
            this.pathPoints = object.pathPoints;
        }
        if (object.easingFunction !== undefined) {
            this.easingFunction = object.easingFunction;
        }
        if (object.trailObjects !== undefined) {
            this.trailObjects = object.trailObjects;
        }
        if (object.trailSetupEmitterEvents !== undefined) {
            this.trailSetupEmitterEvents = object.trailSetupEmitterEvents;
        }
        if (object.setAlpha !== undefined) {
            this.setAlpha = object.setAlpha;
        }
    }

    onTrailEmitterEmit(event) {
        if (event.trailId !== this.id) {
            return;
        }

        this.trailIndex = 0;
        this.trailObjects = event.trailObjects;
        this.setupEmitter(event);
        
    }
    //for singularObject
    onTrailEmitterEmitSingle(event) {
        if (event.trailId !== this.id) {
            return;
        }

        this.trailIndex = 0;
        this.trailObjects = [];
        this.trailObjects.push(event.trailObject);
        this.setupEmitter(event);
    }

    setupEmitter(event) {
        let currentObj, bounds, path;

        this.duration = event.duration ?? this.initializationTime;

        if(event.startPoint) {
            this.emitCenter.x = event.startPoint.x;
            this.emitCenter.y = event.startPoint.y;
        } else {
            currentObj = this.trailObjects[this.trailIndex];
            bounds = currentObj.getAbsoluteBounds();
            if (currentObj.anchor) {
                this.emitCenter.x = bounds.x + currentObj.anchor.x * bounds.width;
                this.emitCenter.y = bounds.y + currentObj.anchor.y * bounds.height;
            } else {
                this.emitCenter.x = bounds.x + this.setAlpha * bounds.width;
                this.emitCenter.y = bounds.y + this.setAlpha * bounds.height;
            }
        }

        path = [{ x: this.emitCenter.x, y: this.emitCenter.y }];
        const points =  event.points ?? this.pathPoints;

        path = path.concat(points);
        this.movePath(path, () => {
            this.trailIndex++;
            if (this.trailIndex === this.trailObjects.length) {
                this.trailIndex = 0;
                event.onComplete && event.onComplete();
            } else {
                this.setupEmitter();
            }
        });
    }

    /*
     * Function for moving the anim from one location to another
     */
    movePath(path, onComplete) {
        this.start(true);

        let pathTween = new PathTween(this.emitCenter, path, this.duration, "bezier", this.easingFunction);
        pathTween.addEventListener("complete", () => {
            pathTween.removeEventListener("complete");
            this.stop();
            onComplete && onComplete();
        });
    }

    createParticle() {
        super.createParticle();
    }

    dispose() {
        super.dispose(this);
    }
}
