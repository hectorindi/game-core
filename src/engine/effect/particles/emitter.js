/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import Titan from "../../../core";
import utils from "../../utils/utils";
import { BaseEmitter } from "./base-emitter";

("use strict");

export const TYPE_POINT = "point";
export const TYPE_RECTANGLE = "rect";
export const TYPE_SQUARE = "square";
export const TYPE_CIRCLE = "circle";

/**
 * @classdesc Emitter
 * @constructs Emitter
 * @extends module:Titan.BaseEmitter
 * @memberOf module:Titan
 * @param {String} id
 */
export class Emitter extends BaseEmitter {
    constructor(id) {
        super(id);
        Emitter.prototype.construct.call(this, id);
    }
    /**
     * @private
     * @param {String} id
     */
    construct(id) {
        this.emitCenter = {
            x: 0,
            y: 0,
            xRange: [0, 0],
            yRange: [0, 0],
            radius: 0,
            type: TYPE_POINT, 
            parent: this
        };
        this.gravity = 0;
        this.wind = 0;
        this.emitForwards = false;

        this.useComponentPool = false;
        this.componentPool = null;
        
        this.addFormatter(Emitter.prototype.format);
        this.addInitializer(Emitter.prototype.initialize);
    }
    /**
     * Adds object properties to {@link BaseEmitterProperties} properties
     * @param {Object} object JSON object from stage or component files
     * @param {Number} object.gravity Gravity effect (aditional y modifier to particles)
     * @param {Number} object.wind Wind effect (aditional x modifier to particles)
     * @param {Object} object.emitCenter object specifiying the spawn area of particles

     */
    format(object) {
        if (object.gravity !== undefined) {
            this.gravity = object.gravity; // gravity effect ( aditional y modifier to particles)
        }
        if (object.wind !== undefined) {
            this.wind = object.wind; // wind effect ( aditional x modifier to particles)
        }
        if (object.emitCenter !== undefined) {
            this.emitCenter = Object.assign(this.emitCenter, object.emitCenter);
        }
        if (object.emitForwards !== undefined) {
            this.emitForwards = object.emitForwards; // creates new coins behind existing ones (in PIXI this property is called addAtBack)
        }
        this.useComponentPool = object.useComponentPool ?? this.useComponentPool;
        this.prefillSize = object.prefillSize ?? this.prefillSize;
    }
    
    initialize(){
        const {engine} = Titan;
        engine.addEventHandler("initialized", this);

        if(this.useComponentPool){
            this.setComponentPool();        
        }
    }
    
    setComponentPool(){
        const {engine} = Titan;
        const gameInterface = engine.stageManager.getObjectById("slot").gameInterface;
        if(!gameInterface){
            this.addEventListener("initialized", this.setComponentPool);
            return;
        } 
        this.removeEventListener("initialized", this.setComponentPool);
        this.componentPool = gameInterface.getComponentPool();        
        if(this.prefillSize || this.maxParticles){
            this.prefillPool();
        }
    }

    /**
     * Using the format variables, creates a particle and sets the individual values
     */
    createParticle(event, elapsed) {
        const particle = this.createParticleInstance();
        if(!particle) return;
                
        this.addToParticleContainer(particle);
        
        const {x, y} = this.getInitPosition();
        particle.init(x, y, this.wind, this.gravity, elapsed);
        this.particles.push(particle);
    }
    
    getInitPosition(){
        let x = 0;
        let y = 0;
        switch(this.emitCenter.type){
            case TYPE_POINT:
                x = this.emitCenter.x;
                y = this.emitCenter.y;
                break;
            case TYPE_RECTANGLE:
            case TYPE_SQUARE:
                x = Math.round(
                        Math.random() * (this.emitCenter.xRange[1] - this.emitCenter.xRange[0]) + this.emitCenter.xRange[0]
                    ) + this.emitCenter.x;
                y = Math.round(
                        Math.random() * (this.emitCenter.yRange[1] - this.emitCenter.yRange[0]) + this.emitCenter.yRange[0]
                    ) + this.emitCenter.y;
                break;
            case TYPE_CIRCLE:
                const newPoint = {x: 0, y: 0};
                newPoint.x = (Math.random() * this.emitCenter.radius);

                utils.Misc.rotatePoint(Math.random() * 360, newPoint);

                x = newPoint.x + this.emitCenter.x;
                y = newPoint.y + this.emitCenter.y;
                break;
        }
        return {x, y}
    }
    
    createParticleInstance(){
        const randomIndex = Math.floor(Math.random() * this.particleTypes.length);
        const randomComponent = this.particleTypes[randomIndex];

        if(this.useComponentPool){
            return this.getParticleInstanceFromPool(randomComponent);
        }
        
        return utils.Misc.createClassNameFromComponent(
            Titan.engine, 
            randomComponent.class, 
            "particle", 
            randomComponent.component
        );
    }
    
    addToParticleContainer(particle){
        if (this.emitForwards) {
            this.particleContainer.addChildAt(particle, 0);
        } else {
            this.particleContainer.addChild(particle);
        }        
    }
    
    getParticleInstanceFromPool(targetComponent){
        return this.componentPool.getComponent(
            targetComponent.class,
            "particle",
            targetComponent.component
        );
    }
    
    prefillPool(){
        this.particleTypes.forEach(particleType => {
            const desiredSize = (this.prefillSize || this.maxParticles) / this.particleTypes.length;
            this.componentPool.fillPoolUntil(particleType.class, "particle", particleType.component, desiredSize);
        })
    }
    
    /**
     * @override
     */
    disposeParticle(particle){
        if(!this.useComponentPool){
            super.disposeParticle(particle);
            return;
        }
        particle.stop();
        this.componentPool.returnComponent(particle);
    }
    
}
