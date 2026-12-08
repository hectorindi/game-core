import Video from "../../video/video";
/*
Copyright (C) 2024 S Gaming Ltd - All Rights Reserved.
Unauthorized copying of this file, and/or onward distribution via any medium is strictly prohibited.
Proprietary and confidential
*/
import Titan from "../../../core";
import { AudioEvent } from "../../event/audio-event";
import Utils from "../../utils/utils";

/**
 * @classdesc LightningActivator
 * @constructs LightningActivator
 * @extends module:Titan.DisplayObject
 * @memberOf module:Titan
 * @param {String} id
 */
export class LightningActivator extends Video.Display.DisplayObject {
    constructor(id) {
        super(id);
        LightningActivator.prototype.construct.call(this, id);
    }
    /**
     * @private
     * @param {String} id
     */
    construct(id) {
        this.activateEvents = new Map();
        this.lightnings = [];
        this.preGenerated = 0;
        this.addInitializer(LightningActivator.prototype.initialize);
        this.addFormatter(LightningActivator.prototype.format);
    }

    initialize() {
        for (const [key, value] of this.activateEvents.entries()) {
            Titan.engine.addEventHandler(key, this);
            this.addEventListener(key, this.onViewLightning);

            if(this.preGenerated > 0){
                for (let index = 0; index < this.preGenerated; index++) {
                    this.createLightning(key, value[Math.floor(Math.random() * value.length)]);
                }
            }
        }

        Titan.engine.addEventHandler("update", this);
        this.addEventListener("update", this.onUpdate);
    }

    onViewLightning(event){
        for (const [key, value] of this.activateEvents.entries()) {
            if (event.type === key) {
                if(this.preGenerated === 0){
                    const lightningProperties = value[
                        Math.floor(Math.random() * value.length)
                    ];
                    
                    this.createLightning(key, lightningProperties);                    

                    if(lightningProperties.audio){
                        Titan.engine.dispatch(new AudioEvent(lightningProperties.audio));
                    }
                }else{
                    this.viewPregeneratedLightning(key);
                }
            }
        }        
    }

    viewPregeneratedLightning(key){
        let notVisible = [];
        for (let index = 0; index < this.lightnings.length; index++) {
            if(this.lightnings[index].lightning.visible === false && this.lightnings[index].lightningKey === key){
                notVisible.push(this.lightnings[index]);
            }                        
        }
        if(notVisible.length === 0){
            return;
        }

        let pickedLightning = notVisible[Math.floor(Math.random() * notVisible.length)];
        pickedLightning.lightning.running = true;
        pickedLightning.lightning.visible = true;
        pickedLightning.lightning.alpha = 1;
        pickedLightning.lightning.elapsed = 0;

        if(pickedLightning.lightningProperties.audio){
            Titan.engine.dispatch(new AudioEvent(pickedLightning.lightningProperties.audio));
        }
    }

    createLightning(key, lightningProperties, runNow = true){

        const pos = {
            x:Math.round(Math.random() * (lightningProperties.spawnRangeX[1] - lightningProperties.spawnRangeX[0]) + lightningProperties.spawnRangeX[0]), 
            y: Math.round(Math.random() * (lightningProperties.spawnRangeY[1] - lightningProperties.spawnRangeY[0]) + lightningProperties.spawnRangeY[0])
        };
        
        let lightning = Utils.Misc.createClassNameFromComponent(Titan.engine, lightningProperties.class ? lightningProperties.class : "Lightning", "lightning_" + Date.now(), lightningProperties.component);
                    
        this.lightnings.push({lightning: lightning, lightningProperties: lightningProperties, lightningKey: key});
        this.addChild(lightning);
        lightning.spawn(pos.x, pos.y, pos.x, pos.y + lightningProperties.height, lightningProperties.thickness, runNow, this.preGenerated > 0);        
    }

    format(object) {
        if (object.activateEvents !== undefined) {
            for (let i = 0; i < object.activateEvents.length; i++) {
                this.activateEvents.set(object.activateEvents[i].listener, object.activateEvents[i].lightningProperties);
            }
        }
        if (object.preGenerated !== undefined) {
            this.preGenerated = object.preGenerated; // gravity effect ( aditional y modifier to particles)
        }
    }

    onUpdate(event){
        for (let i = 0; i < this.lightnings.length; i++) {
            let alive = this.lightnings[i].lightning.update(event);
            if (alive === false) {
                this.killLightning(this.lightnings[i].lightning);
            }
        }
    }

    killLightning(lightning) {
        var index = this.lightnings.indexOf(lightning);
        if(this.preGenerated === 0){
            this.lightnings.splice(index, 1);        
            this.removeChild(lightning);
        }else{
            lightning.visible = false;
            lightning.running = false;
        }
        
    }

}