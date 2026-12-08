import { BaseParticle } from "./base-particle";
import utils from "../../utils/utils";
import Titan from "../../../core";
import * as PIXI from "pixi.js";

/**
 * Particle class based on pixi-particles
 * Example JSON : 
 *  "name": "purpleLightningParticles",
    "alpha": {
        "start": 1,
        "end": 1
    },
    "scale": {
        "start": 0.5,
        "end": 0.5,
        "minimumScaleMultiplier": 1
    },
    "color": {
        "start": "#ffffff",
        "end": "#ffffff"
    },
    "speed": {
        "start": 0,
        "end": 0,
        "minimumSpeedMultiplier": 1
    },
    "acceleration": {
        "x": 10,
        "y": 6
    },
    "maxSpeed": 0,
    "startRotation": {
        "min": 200, // Degrees
        "max": 50
    },
    "noRotation": false,
    "rotationSpeed": {
        "min": 0, // Degrees per milliseconds
        "max": 0
    },
    "lifetime": {
        "min": 0.2,
        "max": 0.2
    },
    "blendMode": "ADD",
    "ease": [
        { // Segment
            "s": 0, // Start
            "cp": 0.329, // Control Point
            "e": 0.548 // End
        },
        {
            "s": 0.548,
            "cp": 0.767,
            "e": 0.876
        },
        {
            "s": 0.876,
            "cp": 0.985,
            "e": 1
        }
    ],
    "components": [
        {
            "class": "BitmapObject",
            "image" : {
                "id": "Lightning",
                "group": "baseGame"
            }
        },
        {
            "class": "BitmapObject",
            "image" : {
                "id": "Lightning_01",
                "group": "baseGame"
            }
        },
        {
            "class": "BitmapObject",
            "image" : {
                "id": "Lightning_02",
                "group": "baseGame"
            }
        }
    ]
 */
export class IGXParticle extends BaseParticle {
    constructor(id) {
        super(id);

        IGXParticle.prototype.construct.call(this);
    }

    construct() {
        this.life = 0;
        this.maxLife = 0;
        this.currentSpeed = 0;
        this.velocity = {x: 0, y: 0};

        this.addFormatter(IGXParticle.prototype.format);
    }

    format(object) {
        this.lifetime = object.lifetime;

        this.speed = object.speed;
        this.acceleration = object.acceleration;
        this.alphaProperties = object.alpha;
        this.scaleProperties = object.scale;
        this.color = object.color;
        this.startRotation = object.startRotation;
        this.rotationSpeedProperties = object.rotationSpeed;
        this.noRotation = object.noRotation ?? true;
        this.maxSpeed = object.maxSpeed ?? 0;
        this.components = object.components;
        this.blendMode = object.blendMode;
        this.ease = object.ease;
    }

    init(x, y, wind, gravity) {
        this.x = x;
        this.y = y;
        this.life = 0;
        this.maxLife = Math.random() * (this.lifetime.max - this.lifetime.min) + this.lifetime.min;
        this._oneOverLife = 1 / this.maxLife;

        this.currentSpeed = this.speed?.start ?? 0;

        const minimumSpeedMultiplier = Math.min(this.speed?.minimumSpeedMultiplier ?? 1, 1)
        this.speedMultiplier = minimumSpeedMultiplier + Math.random() * (1 - minimumSpeedMultiplier);
        this.velocity.x = this.currentSpeed * this.speedMultiplier;
        this.velocity.y = 0;

        if(this.noRotation === true) {
            this.rotation = 0;
        } else if (this.startRotation) {
            const maxRotation = utils.Misc.degToRad(this.startRotation.max);
            const minRotation = utils.Misc.degToRad(this.startRotation.min);
            this.rotation = Math.random() * (maxRotation - minRotation) + minRotation;
        }

        utils.Misc.rotatePoint(this.rotation, this.velocity);

        if (this.rotationSpeedProperties) {
            const maxRotationSpeed = utils.Misc.degToRad(this.rotationSpeedProperties.max);
            const minRotationSpeed = utils.Misc.degToRad(this.rotationSpeedProperties.min);
            this.rotationSpeed = Math.random() * (maxRotationSpeed - minRotationSpeed) + minRotationSpeed;
        }

        this.alpha = this.alphaProperties ? this.alphaProperties.start : this.alpha;

        if (this.scaleProperties) {
            const minimumScaleMultiplier = Math.min(this.scaleProperties.minimumScaleMultiplier ?? 1, 1);
            this.scaleMultiplier = minimumScaleMultiplier + Math.random() * (1 - minimumScaleMultiplier);
            this.scale.x = this.scale.y = this.scaleProperties.start * this.scaleMultiplier;
        }

        if (this.components) {
            let particleChild = this.getChildById("particle");
            if (!particleChild) {
                const randomComponentIndex = Math.floor(Math.random() * this.components.length);
                const randomComponent = this.components[randomComponentIndex];

                particleChild = utils.Misc.createClassNameFromComponent(Titan.engine, randomComponent.class, "particle", randomComponent);
                this.addChild(particleChild);
            }
        }

        if (this.blendMode) {
            this.blendMode = this.blendMode.toUpperCase();
            for (let i = 0; i < this.children.length; i++) {
                this.children[i].blendMode = PIXI.BLEND_MODES[this.blendMode];
            }
        }

        if (this.color) {
            for (let i = 0; i < this.children.length; i++) {
                this.children[i].tint = this.color.start;
            }
        }
    }

    update(event) {
        const deltaTime = event.elapsed / 1000;
        this.life += deltaTime;

        if (this.life < this.maxLife) {
            let lerp = this.life * this._oneOverLife;

            if(this.ease) {
                lerp = this.#calculateEase(lerp);
            }

            if (this.alphaProperties) {
                this.alpha = utils.Misc.interpolateValue(this.alphaProperties.start, this.alphaProperties.end, lerp);
            }

            if (this.scaleProperties) {
                const newScale = utils.Misc.interpolateValue(this.scaleProperties.start, this.scaleProperties.end, lerp) * this.scaleMultiplier;

                this.scale.x = this.scale.y = newScale;
            }

            this.#calculateMovement(lerp, deltaTime);

            if (this.color) {
                this.#calculateTint(lerp);
            }

            if(this.noRotation === false) {
                this.rotation += this.rotationSpeed * deltaTime;
            }

            return true;
        } else {
            return false;
        }
    }

    #calculateEase(lerp) {
        const numOfSegments = this.ease.length;
        const oneOverNumOfSegments = 1 / numOfSegments;

        const segmentIndex = (numOfSegments * lerp) | 0;
        const timeElapsed = (lerp - (segmentIndex * oneOverNumOfSegments)) * numOfSegments;
        const segment = this.ease[segmentIndex] || this.ease[numOfSegments - 1];

        return (segment.s + (timeElapsed * ((2 * (1 - timeElapsed) * (segment.cp - segment.s)) + (timeElapsed * (segment.e - segment.s)))));
    }

    #calculateMovement(lerp, delta) {
        let deltaX = 0;
        let deltaY = 0;

        if (this.acceleration && (this.acceleration.x !== 0 || this.acceleration.y !== 0)) {
            const prevX = this.velocity.x;
            const prevY = this.velocity.y;

            this.velocity.x += this.acceleration.x * delta;
            this.velocity.y += this.acceleration.y * delta;

            this.currentSpeed = Math.hypot(this.velocity.x, this.velocity.y);

            if (this.maxSpeed !== 0 && this.currentSpeed > this.maxSpeed) {
                const speedMultiplier = this.maxSpeed / this.currentSpeed;

                this.velocity.x *= speedMultiplier;
                this.velocity.y *= speedMultiplier;

                this.currentSpeed = this.maxSpeed;
            }

            deltaX = ((prevX + this.velocity.x) / 2) * delta;
            deltaY = ((prevY + this.velocity.y) / 2) * delta;
        } else if (this.speed) {
            const newSpeed = utils.Misc.interpolateValue(this.speed.start, this.speed.end, lerp) * this.speedMultiplier;

            utils.Misc.normalizePoint(this.velocity);
            utils.Misc.scalePointByValue(this.velocity, newSpeed);

            deltaX = this.velocity.x * delta;
            deltaY = this.velocity.y * delta;

            this.currentSpeed = newSpeed;
        } else {
            deltaX = this.velocity.x * delta;
            deltaY = this.velocity.y * delta;
        }

        this.x += deltaX;
        this.y += deltaY;
    }

    #calculateTint(lerp) {
        const start = utils.Misc.hexStringToRGB(this.color.start);
        const end = utils.Misc.hexStringToRGB(this.color.end);
        const r = utils.Misc.interpolateValue(start.r, end.r, lerp);
        const g = utils.Misc.interpolateValue(start.g, end.g, lerp);
        const b = utils.Misc.interpolateValue(start.b, end.b, lerp);
        const newTint = utils.Misc.rgbToHexString(r, g, b);
        this.children.forEach(child=> {
            child.tint = newTint
        })
    }
}
