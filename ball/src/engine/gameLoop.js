import Matter from 'matter-js';
import { BALL, CANVAS_HEIGHT, CANVAS_WIDTH, PHYSICS, STAR } from '../config/gameConfig';
import { soundManager } from '../sound/soundManager';
const TICK_RATE = 1000 / 60;
export class GameLoop {
    constructor(options) {
        Object.defineProperty(this, "options", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: options
        });
        Object.defineProperty(this, "engine", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: Matter.Engine.create()
        });
        Object.defineProperty(this, "render", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "runner", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "ball", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "star", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "obstacles", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "lastTick", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "rafId", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "baseScore", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 10
        });
        Object.defineProperty(this, "spawnPoint", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: { x: 200, y: 120 }
        });
        const { canvas } = options;
        this.engine.gravity.y = PHYSICS.gravity;
        this.render = Matter.Render.create({
            canvas,
            engine: this.engine,
            options: {
                width: CANVAS_WIDTH,
                height: CANVAS_HEIGHT,
                wireframes: false,
                background: '#f8fafc'
            }
        });
        this.runner = Matter.Runner.create();
        this.ball = Matter.Bodies.circle(this.spawnPoint.x, this.spawnPoint.y, BALL.radius, {
            restitution: PHYSICS.bounce,
            frictionAir: PHYSICS.friction,
            render: {
                fillStyle: BALL.color
            }
        });
        this.star = Matter.Bodies.circle(600, 120, STAR.radius, {
            isStatic: true,
            render: {
                fillStyle: STAR.color
            }
        });
        const ground = Matter.Bodies.rectangle(400, CANVAS_HEIGHT, 800, 40, {
            isStatic: true,
            render: { fillStyle: '#94a3b8' }
        });
        const wall = Matter.Bodies.rectangle(500, 320, 200, 20, {
            isStatic: true,
            angle: Math.PI * 0.1,
            render: { fillStyle: '#94a3b8' }
        });
        this.obstacles.push(ground, wall);
        Matter.World.add(this.engine.world, [this.ball, this.star, ground, wall]);
        Matter.Events.on(this.engine, 'collisionStart', (event) => {
            event.pairs.forEach((pair) => {
                const { bodyA, bodyB } = pair;
                if (this.collides(bodyA, bodyB, this.ball, this.star)) {
                    this.handleScore();
                }
                else if (this.isObstacleCollision(bodyA, bodyB)) {
                    this.handleFailure();
                }
            });
        });
    }
    start() {
        const { onStateChange } = this.options;
        Matter.Render.run(this.render);
        Matter.Runner.run(this.runner, this.engine);
        this.lastTick = performance.now();
        const tick = () => {
            const now = performance.now();
            if (now - this.lastTick >= TICK_RATE) {
                this.lastTick = now;
                const state = this.options.scoreEngine.handle({ type: 'tick' });
                onStateChange(state);
                if (this.isBallOutOfBounds()) {
                    this.handleFailure({ resetBall: true, playSound: true });
                }
            }
            this.rafId = requestAnimationFrame(tick);
        };
        this.rafId = requestAnimationFrame(tick);
    }
    stop() {
        cancelAnimationFrame(this.rafId);
        Matter.Render.stop(this.render);
        Matter.Runner.stop(this.runner);
        this.options.scoreEngine.finalize();
    }
    applyImpulse(direction) {
        const force = direction === 'up' ? { x: 0, y: -0.04 } : { x: direction === 'left' ? -0.005 : 0.005, y: 0 };
        Matter.Body.applyForce(this.ball, this.ball.position, force);
    }
    handleScore() {
        Matter.Body.setPosition(this.star, {
            x: 200 + Math.random() * 400,
            y: 120 + Math.random() * 260
        });
        const state = this.options.scoreEngine.handle({ type: 'score', base: this.baseScore });
        this.options.onStateChange(state);
        soundManager.play(state.bonusTriggered ? 'bonus' : 'comboUp');
    }
    collides(bodyA, bodyB, targetA, targetB) {
        return ((bodyA === targetA && bodyB === targetB) ||
            (bodyA === targetB && bodyB === targetA));
    }
    isObstacleCollision(bodyA, bodyB) {
        return this.obstacles.includes(bodyA) || this.obstacles.includes(bodyB);
    }
    isBallOutOfBounds() {
        const { x, y } = this.ball.position;
        return (x < -100 ||
            x > CANVAS_WIDTH + 100 ||
            y < -150 ||
            y > CANVAS_HEIGHT + 150);
    }
    resetBallPosition() {
        Matter.Body.setPosition(this.ball, { ...this.spawnPoint });
        Matter.Body.setVelocity(this.ball, { x: 0, y: 0 });
        Matter.Body.setAngularVelocity(this.ball, 0);
    }
    handleFailure(options) {
        if (options?.resetBall) {
            this.resetBallPosition();
        }
        const state = this.options.scoreEngine.handle({ type: 'failure' });
        this.options.onStateChange(state);
        const shouldPlaySound = options?.playSound !== false && state.comboMultiplier === 1;
        if (shouldPlaySound) {
            soundManager.play('comboReset');
        }
    }
}
