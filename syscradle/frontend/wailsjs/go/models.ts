export namespace main {
	
	export class EffectsConfig {
	    scanlines: boolean;
	    scanlinesAlpha: number;
	    flicker: boolean;
	    flickerSpeed: number;
	    glow: boolean;
	    glowIntensity: number;
	    noise: boolean;
	    noiseIntensity: number;
	
	    static createFrom(source: any = {}) {
	        return new EffectsConfig(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.scanlines = source["scanlines"];
	        this.scanlinesAlpha = source["scanlinesAlpha"];
	        this.flicker = source["flicker"];
	        this.flickerSpeed = source["flickerSpeed"];
	        this.glow = source["glow"];
	        this.glowIntensity = source["glowIntensity"];
	        this.noise = source["noise"];
	        this.noiseIntensity = source["noiseIntensity"];
	    }
	}
	export class ThemeConfig {
	    name: string;
	    background: string;
	    foreground: string;
	    cursor: string;
	    black: string;
	    red: string;
	    green: string;
	    yellow: string;
	    blue: string;
	    magenta: string;
	    cyan: string;
	    white: string;
	    brightBlack: string;
	    brightRed: string;
	    brightGreen: string;
	    brightYellow: string;
	    brightBlue: string;
	    brightMagenta: string;
	    brightCyan: string;
	    brightWhite: string;
	    topBarBackground: string;
	    topBarText: string;
	    accentColor: string;
	    borderColor: string;
	    linkColor: string;
	    selectionBg: string;
	    selectionFg: string;
	
	    static createFrom(source: any = {}) {
	        return new ThemeConfig(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.name = source["name"];
	        this.background = source["background"];
	        this.foreground = source["foreground"];
	        this.cursor = source["cursor"];
	        this.black = source["black"];
	        this.red = source["red"];
	        this.green = source["green"];
	        this.yellow = source["yellow"];
	        this.blue = source["blue"];
	        this.magenta = source["magenta"];
	        this.cyan = source["cyan"];
	        this.white = source["white"];
	        this.brightBlack = source["brightBlack"];
	        this.brightRed = source["brightRed"];
	        this.brightGreen = source["brightGreen"];
	        this.brightYellow = source["brightYellow"];
	        this.brightBlue = source["brightBlue"];
	        this.brightMagenta = source["brightMagenta"];
	        this.brightCyan = source["brightCyan"];
	        this.brightWhite = source["brightWhite"];
	        this.topBarBackground = source["topBarBackground"];
	        this.topBarText = source["topBarText"];
	        this.accentColor = source["accentColor"];
	        this.borderColor = source["borderColor"];
	        this.linkColor = source["linkColor"];
	        this.selectionBg = source["selectionBg"];
	        this.selectionFg = source["selectionFg"];
	    }
	}
	export class AppConfig {
	    theme: ThemeConfig;
	    fontFamily: string;
	    fontSize: number;
	    fontUrl: string;
	    scrollback: number;
	    effects: EffectsConfig;
	
	    static createFrom(source: any = {}) {
	        return new AppConfig(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.theme = this.convertValues(source["theme"], ThemeConfig);
	        this.fontFamily = source["fontFamily"];
	        this.fontSize = source["fontSize"];
	        this.fontUrl = source["fontUrl"];
	        this.scrollback = source["scrollback"];
	        this.effects = this.convertValues(source["effects"], EffectsConfig);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	

}

