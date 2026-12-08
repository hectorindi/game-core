import Video from "../../video/video";
import Titan from "../../../core";
import Utils from "../../utils/utils";
"use strict";

export class ParticleEmitters extends Video.Display.DisplayObject
{
    constructor(id)
    {
        super(id);
        this.removeEmitters = [];
        this.paused = false;
        this.addFormatter(ParticleEmitters.prototype.format);
        this.addInitializer(ParticleEmitters.prototype.initialize);
    }

    initialize()
    {        
        this.addParticleListener(this.eventListener);
        Titan.engine.addEventHandler("update", this);
        this.addEventListener("update", this.onUpdate);
    }

    addParticleListener(eventListener){
        if(eventListener){
            const ENGINE = Titan.engine;
            ENGINE.addEventHandler(eventListener, this);
            this.addEventListener(eventListener, this.onCreateParticleEmitter);
        }
    }

    format(object)
    {
        
        if (object.eventListener != null)
        {
            this.eventListener = object.eventListener;
        }
        if (object.particleEmitterComponent != null)
        {
            this.particleEmitterComponent = object.particleEmitterComponent;
        }
        if (object.particleEmitterClass != null)
        {
            this.particleEmitterClass = object.particleEmitterClass;
        }
    }

    onCreateParticleEmitter(event){
        let particleEmitter = this.createParticleEmitter(event);

        if(event.onComplete){
            this.runOnComplete(particleEmitter, event.onComplete);
        }

        if(event.forceStopEvent){
            this.addForceStopEvent(particleEmitter, event.forceStopEvent);
        }
    }

    createParticleEmitter(event){
        let startingPosition = event.startingPosition;
        const ENGINE = Titan.engine;
        let particleEmitter = Utils.Misc.createClassNameFromComponent(
            ENGINE,
            this.particleEmitterClass,
            "paticleTweenEmitter",
            this.particleEmitterComponent
        )
        
        particleEmitter.getChildById("emitter").emitCenter.x = startingPosition.x;
        particleEmitter.getChildById("emitter").emitCenter.y = startingPosition.y;
        this.addChild(particleEmitter);
        particleEmitter.getChildById("emitter").start(true);
        return particleEmitter;
    }

    pauseEmitters(pause){
        this.paused = pause;
        for (let index = 0; index < this.children.length; index++) {
            this.children[index].getChildById("emitter").paused = pause;            
        }        
    }

    runOnComplete(particleEmitter, onComplete){
        particleEmitter.addEventListener("complete", () => {
            particleEmitter.removeEventListener("complete");
            onComplete && onComplete();
        })
    }

    addForceStopEvent(particleEmitter, forceStopEvent){
        const ENGINE = Titan.engine;
        ENGINE.addEventHandler(forceStopEvent, particleEmitter);
        particleEmitter.addEventListener(forceStopEvent, ()=>{
            particleEmitter.getChildById("emitter").stop();
            this.removeEmitters.push(particleEmitter);
        });
    }

    onUpdate(event){
        if (this.paused === true) {
            return;
        }
        this.removeEmitters.forEach(emitter => {
            if(emitter.getChildById("emitter").particles.length === 0){
                this.removeChild(emitter);
                this.removeEmitters.splice(this.removeEmitters.indexOf(emitter), 1);
            }
        });
    }
    
}