game_W = 0, game_H = 0;

// Honeycomb background: muted pink/purple hexagons that drift slowly to blue and back.
HEX_TILE_W = 60;          // width of one hexagon (px)
BG_CYCLE_MS = 45000;      // one full pink -> blue -> pink cycle
BG_HUE_PINK = 300;        // pinky purple
BG_HUE_BLUE = 210;        // soft blue
BG_SATURATION = 45;       // %
BG_LIGHTNESS = 40;        // % (lower = darker)
BG_ANGLE_DEG = 15;        // rotation of the honeycomb
hexTile = null;
SPEED = 1;
MaxSpeed = 0;
chX = chY = 1;
mySnake = [];
FOOD = [];
NFood = 2000;
Nsnake = 20;
sizeMap = 2000;
index = 0;
minScore = 200;
die = false;

Xfocus = Yfocus = 0;

// Self-collision for the player's snake. Body segments within SELF_HIT_NECK
// head-widths of the head (measured along the body) are ignored so the neck
// can't kill on an ordinary turn; a hit needs the head within SELF_HIT_RADIUS
// head-widths of a segment.
SELF_HIT_NECK = 3;
SELF_HIT_RADIUS = 0.8;

// The player's snake turns toward the pointer at a limited rate, sweeping an
// arc at least TURN_RADIUS head-widths wide, so it can't double back into its
// own neck. Bigger snakes turn in wider arcs.
TURN_RADIUS = 1;
playerAngle = null;
XX = 0, YY = 0;

names = ["Ahmed Steinke",
    "Aubrey Brass",
    "Johanne Boothe",
    "Sunni Markland",
    "Tifany Sugar",
    "Latonya Tully",
    "Bobette Huckaby",
    "Daryl Nowicki",
    "Lizeth Kremer",
    "Chiquita Pitt",
    "Christinia Siler",
    "Rena Reep",
    "Evan Mcknight",
    "Sofia Freeland",
    "Virgie Vaughns",
    "Kit Polen",
    "Emma Rutland",
    "Queen Guertin",
    "Cecily Pasquariello",
    "Palmer Myer",
    "Kera Quinton",
    "Domonique Diebold",
    "Henriette Sockwell",
    "Adeline Pettway",
    "Shu Osby",
    "Shantay Wallner",
    "Isaias Drewes",
    "Lettie Gatz",
    "Remona Maravilla",
    "Jessenia Mick",
    "Noelle Rickey",
    "Lavon Revard",
    "Shavonne Stogsdill",
    "Hailey Razo",
    "Bart Somerville",
    "Hannah Masker",
    "Frederica Farmer",
    "Glennie Thorpe",
    "Sherrell Arriaga",
    "Lawanda Maines",
    "Douglass Watts",
    "Naida Grund",
    "Branda Bussiere",
    "Carmelo Savory",
    "Gabriela Blanchette",
    "Tran Huf",
    "Antoinette Hinrichs",
    "Deborah Primmer",
    "Drusilla Mcvea",
    "Charlsie Acy",
    "Nadene Royce",
    "Danette Touchet",
    "Luana Endo",
    "Elvina Hibbitts",
    "Ludivina Dahle",
    "Fabiola Mcwhirter",
    "Isabella Mosier",
    "Lon Lassiter",
    "Laurence Hanning",
    "NamZ Bede"
];

class game {
    constructor() {
        this.canvas = null;
        this.context = null;
        this.init();
    }

    init() {
        this.canvas = document.createElement("canvas");
        this.context = this.canvas.getContext("2d");
        document.body.appendChild(this.canvas);

        this.render();

        for (let i = 0; i < Nsnake; i++)
            mySnake[i] = new snake(names[Math.floor(Math.random() * 99999) % names.length], this, Math.floor(2 * minScore + Math.random() * 2 * minScore), (Math.random() - Math.random()) * sizeMap, (Math.random() - Math.random()) * sizeMap);
        mySnake[0] = new snake("HaiZuka", this, minScore, game_W / 2, game_H / 2);
        for (let i = 0; i < NFood; i++) {
            FOOD[i] = new food(this, this.getSize() / (7 + Math.random() * 10), (Math.random() - Math.random()) * sizeMap, (Math.random() - Math.random()) * sizeMap);
        }

        this.loop();

        this.listenMouse();
        this.listenTouch();
    }

    listenTouch() {
        document.addEventListener("touchmove", evt => {
            var y = evt.touches[0].pageY;
            var x = evt.touches[0].pageX;
            chX = (x - game_W / 2) / 15;
            chY = (y - game_H / 2) / 15;
        })

        document.addEventListener("touchstart", evt => {
            var y = evt.touches[0].pageY;
            var x = evt.touches[0].pageX;
            chX = (x - game_W / 2) / 15;
            chY = (y - game_H / 2) / 15;
            mySnake[0].speed = 2;
        })

        document.addEventListener("touchend", evt => {
            mySnake[0].speed = 1;
        })
    }

    listenMouse() {
        document.addEventListener("mousedown", evt => {
            var x = evt.offsetX == undefined ? evt.layerX : evt.offsetX;
            var y = evt.offsetY == undefined ? evt.layerY : evt.offsetY;
            mySnake[0].speed = 2;
        })

        document.addEventListener("mousemove", evt => {
            var x = evt.offsetX == undefined ? evt.layerX : evt.offsetX;
            var y = evt.offsetY == undefined ? evt.layerY : evt.offsetY;
            chX = (x - game_W / 2) / 15;
            chY = (y - game_H / 2) / 15;
        })

        document.addEventListener("mouseup", evt => {
            var x = evt.offsetX == undefined ? evt.layerX : evt.offsetX;
            var y = evt.offsetY == undefined ? evt.layerY : evt.offsetY;
            mySnake[0].speed = 1;
        })
    }

    loop() {
        if (die)
            return;
        this.update();
        this.draw();
        setTimeout(() => this.loop(), 30);
    }

    update() {
        this.render();
        this.unFood();
        this.changeFood();
        this.changeSnake();
        this.updateChXY();
        this.checkDie();

        const move = this.steerPlayer();
        mySnake[0].dx = move.x;
        mySnake[0].dy = move.y;
        XX += move.x * mySnake[0].speed;
        YY += move.y * mySnake[0].speed;
        mySnake[0].v[0].x = XX + game_W / 2;
        mySnake[0].v[0].y = YY + game_H / 2;
    }

    updateChXY() {
        while (Math.abs(chY) * Math.abs(chY) + Math.abs(chX) * Math.abs(chX) > MaxSpeed * MaxSpeed && chY * chX != 0) {
            chX /= 1.1;
            chY /= 1.1;
        }
        while (Math.abs(chY) * Math.abs(chY) + Math.abs(chX) * Math.abs(chX) < MaxSpeed * MaxSpeed && chY * chX != 0) {
            chX *= 1.1;
            chY *= 1.1;
        }

    }

    // Turns the player's heading toward the pointer direction (chX, chY), but by no
    // more than a TURN_RADIUS arc allows this tick. Returns the movement this tick.
    steerPlayer() {
        const me = mySnake[0];
        const speed = Math.sqrt(chX * chX + chY * chY);
        if (speed == 0)
            return { x: 0, y: 0 };
        const target = Math.atan2(chY, chX);
        if (playerAngle == null)
            playerAngle = target;
        let diff = target - playerAngle;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff)); // shortest way round
        const maxTurn = speed * me.speed / (TURN_RADIUS * me.size);
        playerAngle += Math.max(-maxTurn, Math.min(maxTurn, diff));
        return { x: Math.cos(playerAngle) * speed, y: Math.sin(playerAngle) * speed };
    }

    changeFood() {
        for (let i = 0; i < FOOD.length; i++)
            if (Math.sqrt((mySnake[0].v[0].x - FOOD[i].x) * (mySnake[0].v[0].x - FOOD[i].x) + (mySnake[0].v[0].y - FOOD[i].y) * (mySnake[0].v[0].y - FOOD[i].y)) > sizeMap) {
                FOOD[i] = new food(this, this.getSize() / (10 + Math.random() * 10), (Math.random() - Math.random()) * sizeMap + mySnake[0].v[0].x, (Math.random() - Math.random()) * sizeMap + mySnake[0].v[0].y);
                // console.log(FOOD[i]);
            }
    }

    changeSnake() {
        for (let i = 0; i < mySnake.length; i++)
            if (Math.sqrt((mySnake[0].v[0].x - mySnake[i].v[0].x) * (mySnake[0].v[0].x - mySnake[i].v[0].x) + (mySnake[0].v[0].y - mySnake[i].v[0].y) * (mySnake[0].v[0].y - mySnake[i].v[0].y)) > sizeMap) {
                mySnake[i].v[0].x = (mySnake[0].v[0].x + mySnake[i].v[0].x) / 2;
                mySnake[i].v[0].y = (mySnake[0].v[0].y + mySnake[i].v[0].y) / 2;
            }
    }

    unFood() {
        if (mySnake.length <= 0)
            return;
        for (let i = 0; i < mySnake.length; i++)
            for (let j = 0; j < FOOD.length; j++) {
                if ((mySnake[i].v[0].x - FOOD[j].x) * (mySnake[i].v[0].x - FOOD[j].x) + (mySnake[i].v[0].y - FOOD[j].y) * (mySnake[i].v[0].y - FOOD[j].y) < 1.5 * mySnake[i].size * mySnake[i].size) {
                    mySnake[i].score += Math.floor(FOOD[j].value);
                    FOOD[j] = new food(this, this.getSize() / (5 + Math.random() * 10), (Math.random() - Math.random()) * 5000 + XX, (Math.random() - Math.random()) * 5000 + YY);
                }
            }
    }

    checkDie() {
        if (this.hitsItself(mySnake[0])) {
            this.gameOver();
            return;
        }
        for (let i = 0; i < mySnake.length; i++)
            for (let j = 0; j < mySnake.length; j++)
                if (i != j) {
                    let kt = true;
                    for (let k = 0; k < mySnake[j].v.length; k++)
                        if (this.range(mySnake[i].v[0].x, mySnake[i].v[0].y, mySnake[j].v[k].x, mySnake[j].v[k].y) < mySnake[i].size)
                            kt = false;
                    if (!kt) {
                        for (let k = 0; k < mySnake[i].v.length; k += 5) {
                            FOOD[index] = new food(this, this.getSize() / (2 + Math.random() * 2), mySnake[i].v[k].x + Math.random() * mySnake[i].size / 2, mySnake[i].v[k].y + Math.random() * mySnake[i].size / 2);
                            FOOD[index++].value = 0.4 * mySnake[i].score / (mySnake[i].v.length / 5);
                            if (index >= FOOD.length)
                                index = 0;
                        }
                        if (i != 0)
                            mySnake[i] = new snake(names[Math.floor(Math.random() * 99999) % names.length], this, Math.max(Math.floor((mySnake[0].score > 10 * minScore) ? mySnake[0].score / 10 : minScore), mySnake[i].score / 10), this.randomXY(XX), this.randomXY(YY));
                        else
                            this.gameOver();
                    }
                }
    }

    hitsItself(s) {
        const head = s.v[0];
        let along = 0;
        for (let k = 1; k < s.v.length; k++) {
            along += this.range(s.v[k - 1].x, s.v[k - 1].y, s.v[k].x, s.v[k].y);
            if (along > SELF_HIT_NECK * s.size && this.range(head.x, head.y, s.v[k].x, s.v[k].y) < SELF_HIT_RADIUS * s.size)
                return true;
        }
        return false;
    }

    gameOver() {
        if (die)
            return;
        die = true;
        window.alert("Your Score: " + Math.floor(mySnake[0].score));
        window.location.href = ".";
    }

    render() {
        if (this.canvas.width != document.documentElement.clientWidth || this.canvas.height != document.documentElement.clientHeight) {
            this.canvas.width = document.documentElement.clientWidth;
            this.canvas.height = document.documentElement.clientHeight;
            game_W = this.canvas.width;
            game_H = this.canvas.height;
            SPEED = this.getSize() / 7;
            SPEED = 1;
            MaxSpeed = this.getSize() / 7;
            if (mySnake.length == 0)
                return;
            if (mySnake[0].v != null) {
                mySnake[0].v[0].x = XX + game_W / 2;
                mySnake[0].v[0].y = YY + game_H / 2;
            }
        }
    }

    draw() {
        this.clearScreen();
        for (let i = 0; i < FOOD.length; i++)
            FOOD[i].draw();
        for (let i = 0; i < mySnake.length; i++)
            mySnake[i].draw();
        this.drawPlayerScore();
    }

    drawPlayerScore() {
        const ctx = this.context;
        const px = Math.max(16, Math.round(this.getSize() / 3));
        const pad = px * 0.8;
        ctx.save();
        ctx.font = "bold " + px + "px Arial, sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.shadowColor = "rgba(0, 0, 0, 0.6)";
        ctx.shadowBlur = px / 3;
        ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
        ctx.fillText("SCORE", pad, pad);
        ctx.font = "bold " + Math.round(px * 1.6) + "px Arial, sans-serif";
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(Math.floor(mySnake[0].score), pad, pad + px * 1.15);
        ctx.restore();
    }

    clearScreen() {
        this.drawBackground(Date.now());
    }

    // Builds one repeating tile of pointy-top hexagons. The tile is transparent
    // apart from soft white cells and faint dark seams, so the base colour
    // painted underneath shows through and can be animated cheaply.
    buildHexTile() {
        const w = HEX_TILE_W;
        const r = w / Math.sqrt(3);
        const h = Math.round(3 * r);
        const tile = document.createElement("canvas");
        tile.width = w;
        tile.height = h;
        const c = tile.getContext("2d");
        c.scale(1, h / (3 * r)); // stretch by a fraction of a pixel so the tile repeats without seams

        c.fillStyle = "rgba(20, 5, 35, 0.25)";
        c.fillRect(0, 0, w, 3 * r);

        const centres = [[0, 0], [w, 0], [w / 2, 1.5 * r], [0, 3 * r], [w, 3 * r]];
        const inner = r - 2;
        for (const [cx, cy] of centres) {
            c.beginPath();
            for (let k = 0; k < 6; k++) {
                const a = Math.PI / 6 + k * Math.PI / 3;
                const x = cx + inner * Math.cos(a), y = cy + inner * Math.sin(a);
                if (k == 0) c.moveTo(x, y); else c.lineTo(x, y);
            }
            c.closePath();
            const g = c.createRadialGradient(cx, cy - inner * 0.3, 0, cx, cy, inner);
            g.addColorStop(0, "rgba(255, 255, 255, 0.16)");
            g.addColorStop(1, "rgba(255, 255, 255, 0.03)");
            c.fillStyle = g;
            c.fill();
            c.lineWidth = 1.5;
            c.strokeStyle = "rgba(255, 255, 255, 0.22)";
            c.stroke();
        }
        hexTile = { pattern: this.context.createPattern(tile, "repeat"), w: w, h: h };
    }

    drawBackground(now) {
        const ctx = this.context;
        if (hexTile == null)
            this.buildHexTile();

        // 0 -> 1 -> 0 over one cycle, eased so it lingers on each colour.
        const t = (1 - Math.cos(now / BG_CYCLE_MS * 2 * Math.PI)) / 2;
        const hue = BG_HUE_PINK + (BG_HUE_BLUE - BG_HUE_PINK) * t;
        ctx.fillStyle = "hsl(" + hue + ", " + BG_SATURATION + "%, " + BG_LIGHTNESS + "%)";
        ctx.fillRect(0, 0, game_W, game_H);

        // Rotate the honeycomb and lock it to the world so it scrolls with the snake.
        hexTile.pattern.setTransform(new DOMMatrix().translateSelf(-XX, -YY).rotateSelf(BG_ANGLE_DEG));
        ctx.fillStyle = hexTile.pattern;
        ctx.fillRect(0, 0, game_W, game_H);
    }

    getSize() {
        var area = game_W * game_H;
        return Math.sqrt(area / 300);
    }

    range(a, b, c, d) {
        return Math.sqrt((a - c) * (a - c) + (b - d) * (b - d));
    }

    randomXY(n) {
        let ans = 0;
        while (Math.abs(ans) < 1) {
            ans = 3 * Math.random() - 3 * Math.random();
        }
        return ans * sizeMap + n;
    }

    isPoint(x, y) {
        if (x - XX < -3 * this.getSize())
            return false;
        if (y - YY < -3 * this.getSize())
            return false;
        if (x - XX > game_W + 3 * this.getSize())
            return false;
        if (y - YY > game_H + 3 * this.getSize())
            return false;
        return true;
    }
}

var g = new game();