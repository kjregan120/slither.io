ArrColor = ["#FF0000", "#FFFF00", "#00FF00", "#FF00FF", "#FFFFFF", "#00FFFF", "#7FFF00", "#FFCC00"];

// One pre-rendered glowing dot per colour, so drawing hundreds of dots stays cheap.
// The bright core fills the middle quarter of the sprite; the rest is a soft halo.
FOOD_SPRITE_PX = 96;
foodSprites = {};

function getFoodSprite(color) {
    if (foodSprites[color])
        return foodSprites[color];
    const n = FOOD_SPRITE_PX, mid = n / 2, core = n / 8;
    const cv = document.createElement("canvas");
    cv.width = cv.height = n;
    const c = cv.getContext("2d");

    const halo = c.createRadialGradient(mid, mid, 0, mid, mid, mid);
    halo.addColorStop(0, hexToRgba(color, 0.95));
    halo.addColorStop(0.3, hexToRgba(color, 0.5));
    halo.addColorStop(0.6, hexToRgba(color, 0.15));
    halo.addColorStop(1, hexToRgba(color, 0));
    c.fillStyle = halo;
    c.fillRect(0, 0, n, n);

    const body = c.createRadialGradient(mid - core * 0.3, mid - core * 0.3, 0, mid, mid, core);
    body.addColorStop(0, "#FFFFFF");
    body.addColorStop(0.5, color);
    body.addColorStop(1, color);
    c.beginPath();
    c.arc(mid, mid, core, 0, Math.PI * 2);
    c.fillStyle = body;
    c.fill();

    foodSprites[color] = cv;
    return cv;
}

function hexToRgba(hex, a) {
    const v = parseInt(hex.slice(1), 16);
    return "rgba(" + (v >> 16) + ", " + ((v >> 8) & 255) + ", " + (v & 255) + ", " + a + ")";
}

class food {
    constructor(game, size, x, y) {
        this.game = game;
        this.size = size;
        this.value = this.size;
        this.x = x;
        this.y = y;
        this.init();
    }

    init() {
        this.color = ArrColor[Math.floor(Math.random() * 99999) % ArrColor.length];
        // Each dot trembles on its own rhythm.
        this.phase = Math.random() * Math.PI * 2;
        this.wobble = 0.012 + Math.random() * 0.01;
    }

    draw() {
        if (this.game.isPoint(this.x, this.y)) {
            const t = performance.now() * this.wobble + this.phase;
            const amp = Math.max(0.8, this.size * 0.08);
            const cx = this.x - this.size / 4 - XX + Math.sin(t * 1.7) * amp;
            const cy = this.y - this.size / 4 - YY + Math.cos(t * 2.3) * amp;
            const d = this.size * 4 * (1 + 0.08 * Math.sin(t)); // halo gently pulses
            this.game.context.drawImage(getFoodSprite(this.color), cx - d / 2, cy - d / 2, d, d);
        }
    }
}
