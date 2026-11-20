export interface DeviceConfigs {
    web?: string;
    tablet?: string;
    ipad?: string;
    mobile?: string;
    [key: string]: string | undefined;
}
export type OnCompleteCallback = () => void;
export type CanvasType = HTMLCanvasElement | OffscreenCanvas | Record<string, any>;
export type UrlStubs = Record<string, string | number | boolean>;
//# sourceMappingURL=types.d.ts.map