import { Container2d } from "pixi-projection";
export class PixiDisplayObject extends Container2d {
   
    constructor(public readonly id: string) {
        super();
    }
}