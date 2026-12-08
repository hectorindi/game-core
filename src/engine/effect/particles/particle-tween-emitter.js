import Video from "../../video/video";
import Titan from "../../../core";
import Utils from "../../utils/utils";
import {PathTween} from "../tween/path-tween";
import {ParticleEmitters} from "./particle-emitter";
"use strict";

export class ParticleTweenEmitters extends ParticleEmitters
{
    constructor(id)
    {
        super(id);
        this.particleTweens = new Map();
        this.addFormatter(ParticleTweenEmitters.prototype.format);
        this.addInitializer(ParticleTweenEmitters.prototype.initialize);
    }

    initialize()
    {
        this.addStopTweenListener(this.stopEventListener);
    }

    addStopTweenListener(eventListener){
        if(eventListener){
            const ENGINE = Titan.engine;
            ENGINE.addEventHandler(eventListener, this);
            this.addEventListener(eventListener, this.onStopTweenEmitter);
        }
    }

    format(object)
    {
        if (object.particleEmitterTween != null)
        {
            this.particleEmitterTween = object.particleEmitterTween;
        }
        if (object.stopEventListener != null)
        {
            this.stopEventListener = object.stopEventListener;
        }
        
    }

    onStopTweenEmitter(event){
        this.particleTweens.forEach((value, key) => {
            value.particleEmitter.getChildById("emitter").killAllParticles();
            key.stop();

        })
    }

    pauseEmitters(pause){
        this.paused = pause;
        for (let index = 0; index < this.children.length; index++) {
            this.children[index].getChildById("emitter").paused = pause;            
        }

        this.particleTweens.forEach((value, key) => {
            key.paused = pause;
        });
    }

    onCreateParticleEmitter(event){
        let particleEmitter = this.createParticleEmitter(event);

        let particlePath = [];
        if(this.particleEmitterTween.x && this.particleEmitterTween.y){
            particlePath = [{x: this.particleEmitterTween.x, y: this.particleEmitterTween.y}];
        }
        particlePath = event.particlePath.concat(particlePath)
        this.runParticleTween(particleEmitter, particlePath, event.onComplete);
    }

    runParticleTween(particleEmitter, particlePath, onComplete){
        
        let particleTween = new PathTween( particleEmitter.getChildById("emitter").emitCenter, particlePath, this.particleEmitterTween.duration,this.particleEmitterTween.pathFunction, this.particleEmitterTween.easing, null, null, true);               
        this.particleTweens.set(particleTween, {particleEmitter: particleEmitter,particlePath: particlePath, onComplete: onComplete});
        particleTween.addEventListener("complete", () => {
            particleTween.removeEventListener("complete");
            particleTween.removeEventListener("update");
            this.particleTweens.delete(particleTween);
            onComplete && onComplete();
            particleEmitter.getChildById("emitter").stop();
            this.removeEmitters.push(particleEmitter);
            
        });
    }
}