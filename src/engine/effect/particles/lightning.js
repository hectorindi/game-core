import Video from "../../video/video";
import Titan from "../../..//core";
import * as PIXI from "pixi.js";
import { GlowFilter } from "@pixi/filter-glow";

/**
 * @classdesc Lightning
 * @constructs Lightning
 * @extends module:Titan.DisplayObject
 * @memberOf module:Titan
 */
export class Lightning extends Video.Display.DisplayObject {
    constructor(id) {
        super(id);
        Lightning.prototype.construct.call(this);
    }

    construct() {
        this.opts = {
            recursion: 5,
            amplitude: 50,
            branchAmplitude: 60,
            roughness: 0.7,
            branchGenerations: 2, // how many "levels" of branches
            branchRecursion: 5,
            branchProbability: 0.4,
            branchDecay: 0.5,
            branchMax: 6,
            branchAlphaDecay: 0.7, // how much alpha reduces per generation
            colour: 0xFFFFFF,
            duration: 300,
            fade: true,
            drawSpeed: 5,
            glow: {
                distance: 15,
                outerStrength: 4,
                innerStrength: 0,
                colour: 0x00ffff,    // bluish glow
                quality: 0.5
            }
        };

        this.start = { x: 0, y: 0 };
        this.end = { x: 0, y: 200 };
        this.elapsed = 0;
        this.running = false;
        this.preGenerated = false;
        this.points = [];
        this.currentIndex = 0;
        this.branches = [];

        this.addInitializer(Lightning.prototype.initialize);
        this.addFormatter(Lightning.prototype.format);
    }

    initialize(event) {}

    format(object) {
        if (object.opts !== undefined) {
            this.opts = object.opts;
        }
    }

    spawn(x, y, endX = x, endY = y + 300, thickness = 3, running = true, preGenerated = false) {
        this.removeChildren();

        this.thickness = thickness;
        this.start = { x, y };
        this.end = { x: endX, y: endY };
        this.branches = [];
        this.visible = running;
        this.alpha = 1;
        this.elapsed = 0;
        this.running = running;
        this.preGenerated = preGenerated;

        // Main bolt
        this.mainGraphic = new PIXI.Graphics();
        this.addChild(this.mainGraphic);

        this.points = [this.start, ...this._subdivide(this.start, this.end, this.opts.recursion, this.opts.amplitude)];
        
        this.mainGraphic.lineStyle(this.thickness * 3,this.opts.colour,0.18);
        this.mainGraphic.moveTo(this.points[0].x, this.points[0].y);
        for (let i = 1; i < this.points.length; i++) {
            this.mainGraphic.lineTo(this.points[i].x, this.points[i].y);
        }

        this.mainGraphic.lineStyle(this.thickness, this.opts.colour || 0xffffff, 1);
        this.mainGraphic.moveTo(this.points[0].x, this.points[0].y);
        for (let i = 1; i < this.points.length; i++) {
            this.mainGraphic.lineTo(this.points[i].x, this.points[i].y);
            if (Math.random() < this.opts.branchProbability) {
                const branchGraphic = new PIXI.Graphics();
                this.addChild(branchGraphic);

                const branchEnd = this._generateBranchEnd(this.points[i], this.end);
                this._spawnBranch(this.points[i], branchEnd, this.thickness * this.opts.branchDecay, 1, branchGraphic);

                branchGraphic.blendMode = PIXI.BLEND_MODES.ADD;

                this.branches.push(branchGraphic);
            }
        }
        this.mainGraphic.blendMode = PIXI.BLEND_MODES.ADD;
    }

    // Spawn branch recursively
    _spawnBranch(start, end, thickness, generation, graphic) {
        if (generation > this.opts.branchGenerations) return;

        const branchPoints = [start, ...this._subdivideBranch(start, end, this.opts.branchRecursion - 1)];

        const alpha = Math.pow(this.opts.branchAlphaDecay, generation);

        graphic.lineStyle(thickness * 2, this.opts.colour, alpha * 0.15);
        graphic.moveTo(branchPoints[0].x, branchPoints[0].y);
        for (let i = 1; i < branchPoints.length; i++) {
            graphic.lineTo(branchPoints[i].x, branchPoints[i].y);
        }
        
        graphic.lineStyle(thickness, this.opts.colour, alpha);
        graphic.moveTo(branchPoints[0].x, branchPoints[0].y);
        for (let i = 1; i < branchPoints.length; i++) {
            graphic.lineTo(branchPoints[i].x, branchPoints[i].y);
        }
        
        if (generation < this.opts.branchGenerations && Math.random() < this.opts.branchProbability) {
            const numSubBranches = Math.floor(Math.random() * this.opts.branchMax) + 1;

            for (let b = 0; b < numSubBranches; b++) {
                const idx = Math.floor(Math.random() * branchPoints.length);
                const pt = branchPoints[idx];
                pt.angle = pt.angle || 0;

                const subEnd = this._generateBranchEnd(pt, end, pt.angle, generation);
                this._spawnBranch(
                    pt,
                    subEnd,
                    thickness * this.opts.branchDecay,
                    generation + 1,
                    graphic
                );
            }
        }
    }
    update(event) {
        if (!this.running) return;

        this.elapsed += event.elapsed;
        const duration = this.opts.duration > 0 ? this.opts.duration : 300;
        const fraction = Math.min(this.elapsed / duration, 1);

        // Fade out
        if (fraction >= 1 && this.opts.fade) {
            const fadeElapsed = this.elapsed - duration;
            const fadeFraction = fadeElapsed / duration;
            this.alpha = Math.max(1 - fadeFraction, 0);
            if (this.alpha <= 0) {
                if(!this.preGenerated){
                    this.dispose();
                }else{
                    this.running = false;
                }
                return false;
            }
        }
        return true;
    }

    dispose() {
        super.dispose();
        if (this.running) {
            Titan.engine.removeEventHandler("update", this);
            this.running = false;
        }
        this.running = false;
        this.removeChildren();
        this.branches = [];
    }

    _subdivide(start, end, recursion, amplitude) {
        if (recursion === 0) return [end];

        const mid = {
            x: (start.x + end.x) / 2 + (Math.random() - 0.5) * amplitude,
            y: (start.y + end.y) / 2 + (Math.random() - 0.5) * amplitude
        };

        const left = this._subdivide(start, mid, recursion - 1, amplitude * this.opts.roughness);
        const right = this._subdivide(mid, end, recursion - 1, amplitude * this.opts.roughness);

        return [...left, mid, ...right];
    }

    _subdivideBranch(start, end, recursion, amplitude = 0) {
        if (recursion === 0) return [end];

        // Smaller amplitude for branches
        const amp = amplitude || this.opts.branchAmplitude * 0.5;

        const mid = {
            x: (start.x + end.x) / 2 + (Math.random() - 0.5) * amp * 0.5,
            y: (start.y + end.y) / 2 + (Math.random() - 0.2) * amp // slight downward bias
        };

        const left = this._subdivideBranch(start, mid, recursion - 1, amp * this.opts.branchDecay);
        const right = this._subdivideBranch(mid, end, recursion - 1, amp * this.opts.branchDecay);

        return [...left, mid, ...right];
    }

    _generateBranchEnd(start, parentEnd, parentAngle = null, generation = 1) {
        const dx = parentEnd.x - start.x;
        const dy = parentEnd.y - start.y;
        const baseAngle = parentAngle !== null ? parentAngle : Math.atan2(dy, dx);

        const side = Math.random() < 0.5 ? -1 : 1;
        const angleOffset = side * (Math.PI / 4 + Math.random() * (Math.PI / 6)); // 45°–75°
        const branchAngle = baseAngle + angleOffset;

        const length = (Math.hypot(dx, dy) * 0.3 + 20 + Math.random() * 20) * Math.pow(0.7, generation);

        const x = start.x + Math.cos(branchAngle) * length;
        const y = start.y + Math.sin(branchAngle) * length;

        return { x, y, angle: branchAngle };
    }

    
}
