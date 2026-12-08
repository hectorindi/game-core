
import { Filter } from "pixi.js"
import { BlurFilter } from "@pixi/filter-blur";
import { GlowFilter } from "@pixi/filter-glow";
import { NoiseFilter } from "@pixi/filter-noise";
import { OutlineFilter } from '@pixi/filter-outline';
import { ColorGradientFilter } from "@pixi/filter-color-gradient"

const supportedFilters = {
    "blur": BlurFilter,
    "glow": GlowFilter,
    "gradient": ColorGradientFilter,
    "noise": NoiseFilter,
    "outline": OutlineFilter
};

export class FilterPool {

    private allocated;

    constructor() {
        this.allocated = {};
        Filter.defaultResolution = 2;
    }

    getFilter(name, options) {
        const filterType = supportedFilters[name];
        if (!filterType) {
            throw new Error("Unsupported filter requested: " + name);
        }

        const existing = this.allocated[name];
        if (existing) {
            for (const assigned of existing) {
                let match = true;
                for (const option in options) {
                    if (assigned.options[option] === undefined) {
                        match = false;
                        break;
                    }
                    if (assigned.options[option] !== options[option]) {
                        match = false;
                        break;
                    }
                }
                if (match) {
                    return assigned.filter;
                }
            }
        } else {
            this.allocated[name] = [];
        }

        let newFilter;

        switch(filterType) {
            case BlurFilter:
                const {strength, quality: blurQuality, resolution, kernelSize} = options;
                newFilter = new filterType(strength, blurQuality, resolution, kernelSize);
                break;
            case NoiseFilter:
                const {noise, seed} = options;
                newFilter = new filterType(noise, seed);
                break;
            case OutlineFilter:
                const {thickness, color, quality: outlineQuality, alpha, knockout} = options;
                newFilter = new filterType(thickness, color, outlineQuality, alpha, knockout);
                break;
            case GlowFilter:
            case ColorGradientFilter:
                newFilter = new filterType(options);
                break;
        }

        this.allocated[name].push({
            options: options,
            filter: newFilter
        });

        return newFilter;
    }
}