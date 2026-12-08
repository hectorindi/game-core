// engine/event/Event.ts
export class Event {
    target: any = null;
    constructor(public type: string, public data?: any) {}
}