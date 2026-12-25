import { days, months, toDate, type Day } from '../data/activity';

// The city is measured in "cells": one cell is the plot of land for one day.
const BLOCK_WIDTH = 7; // days in a week
const BLOCK_DEPTH = 6; // a month touches at most 6 weeks
const STREET = 1.9;
const MAX_HEIGHT = 7;
const PLOT_GAP = 0.12;

export type Point = [x: number, y: number];
export type View = { yaw: number; pitch: number };
export type Colors = Record<'fill' | 'surface' | 'text' | 'muted' | 'bg', string>;
type Building = { day: Day; x: number; z: number; height: number };
// signHeight is set for the back row only, where a label on the street would be hidden.
type Block = { month: string; label: string; x: number; z: number; signHeight: number | null };
export type City = {
    buildings: Building[];
    blocks: Block[];
    width: number;
    depth: number;
};
export type Frame = { scale: number; centerX: number; centerY: number; height: number };

export const BASE_VIEW: View = { yaw: 0.34, pitch: 0.62 };
export const TILT: View = { yaw: 0.2, pitch: 0.12 }; // furthest the pointer can turn the city

const busiest = Math.max(...days.map((day) => day.count));

// Place 12 month blocks in rows, with streets between them. (0, 0) is the city centre.
export const buildCity = (columns: number): City => {
    const rows = Math.ceil(months.length / columns);
    const width = columns * BLOCK_WIDTH + (columns - 1) * STREET;
    const depth = rows * BLOCK_DEPTH + rows * STREET;

    const plots = months.map((month, index) => ({
        month,
        label: toDate(`${month}-01`).toLocaleDateString('en', { month: 'short', timeZone: 'UTC' }),
        x: (index % columns) * (BLOCK_WIDTH + STREET) - width / 2,
        z: Math.floor(index / columns) * (BLOCK_DEPTH + STREET) - depth / 2,
    }));

    const buildings = days.map((day) => {
        const block = plots[months.indexOf(day.month)];
        const firstWeekday = toDate(`${day.month}-01`).getUTCDay();
        const position = firstWeekday + Number(day.date.slice(8)) - 1;
        return {
            day,
            x: block.x + (position % 7),
            z: block.z + Math.floor(position / 7),
            // Square root keeps one very busy day from making all the others look flat.
            height: day.count === 0 ? 0.06 : 0.35 + Math.sqrt(day.count / busiest) * (MAX_HEIGHT - 0.35),
        };
    });

    const blocks = plots.map((plot, index) => {
        const tallest = Math.max(...buildings.filter(({ day }) => day.month === plot.month).map(({ height }) => height));
        return { ...plot, signHeight: index < columns ? tallest + 0.9 : null };
    });

    return { buildings, blocks, width, depth };
};

// Turn a 3D position into a 2D one: spin it by yaw, then flatten it by pitch.
const projector = ({ yaw, pitch }: View, { scale, centerX, centerY }: Frame) => {
    const cosYaw = Math.cos(yaw);
    const sinYaw = Math.sin(yaw);
    const flat = Math.sin(pitch);
    const up = Math.cos(pitch);
    return (x: number, y: number, z: number): Point => [
        centerX + (x * cosYaw - z * sinYaw) * scale,
        centerY + ((x * sinYaw + z * cosYaw) * flat - y * up) * scale,
    ];
};

// Choose a size at which the city fits the width at every angle it can turn to.
export const fitFrame = (city: City, canvasWidth: number): Frame => {
    const unit = { scale: 1, centerX: 0, centerY: 0, height: 0 };
    // Half the diagonal is the furthest a corner can reach, whatever the angle.
    const right = Math.hypot(city.width, city.depth) / 2 + 0.4;
    let top = 0;
    let bottom = 0;
    for (const yaw of [BASE_VIEW.yaw - TILT.yaw, BASE_VIEW.yaw + TILT.yaw]) {
        for (const pitch of [BASE_VIEW.pitch - TILT.pitch, BASE_VIEW.pitch + TILT.pitch]) {
            const project = projector({ yaw, pitch }, unit);
            for (const x of [-city.width / 2, city.width / 2]) {
                for (const z of [-city.depth / 2, city.depth / 2]) {
                    bottom = Math.max(bottom, project(x, 0, z)[1]);
                }
            }
            for (const { x, z, height } of city.buildings) {
                top = Math.min(top, project(x, height, z)[1]);
            }
            for (const { x, z, signHeight } of city.blocks) {
                if (signHeight !== null) top = Math.min(top, project(x, signHeight + 1.2, z)[1]);
            }
        }
    }
    const scale = canvasWidth / (right * 2);
    return { scale, centerX: canvasWidth / 2, centerY: -top * scale, height: (bottom - top) * scale };
};

const mix = (from: string, to: string, amount: number) => {
    const read = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
    const target = read(to);
    return `rgb(${read(from).map((value, i) => Math.round(value + (target[i] - value) * amount)).join(' ')})`;
};

type Paint = { top: string; front: string; side: string };

const makePaints = (colors: Colors) => {
    // Light falls from above, so the top is brightest and one side is in shadow.
    const shade = (color: string, dim: number): Paint => ({
        top: mix(color, colors.surface, dim),
        front: mix(color, '#2a1204', 0.24 + dim * 0.3),
        side: mix(color, '#2a1204', 0.48 + dim * 0.2),
    });
    return {
        streak: shade(colors.fill, 0),
        other: shade(colors.fill, 0.45),
        empty: { top: mix(colors.surface, colors.muted, 0.28), front: mix(colors.surface, colors.muted, 0.4), side: mix(colors.surface, colors.muted, 0.5) },
        active: { top: colors.text, front: mix(colors.text, colors.muted, 0.35), side: mix(colors.text, colors.muted, 0.7) },
        window: mix(colors.fill, '#fff4d6', 0.75),
    };
};

const fillShape = (ctx: CanvasRenderingContext2D, points: Point[], color: string) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
};

const isInside = ([px, py]: Point, shape: Point[]) => {
    let inside = false;
    for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
        const [xi, yi] = shape[i];
        const [xj, yj] = shape[j];
        if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
};

type DrawOptions = {
    city: City;
    view: View;
    frame: Frame;
    colors: Colors;
    growth: (dayIndex: number) => number; // 0 = not built yet, 1 = finished
    pointer: Point | null;
    font: string;
};

// Draws one picture of the city and returns the day under the pointer, if any.
export const drawCity = (ctx: CanvasRenderingContext2D, options: DrawOptions): Day | null => {
    const { city, view, frame, colors, growth, pointer, font } = options;
    const project = projector(view, frame);
    const paints = makePaints(colors);
    const rightSide = Math.sin(view.yaw) > 0;

    // 1. The ground: a plate and a painted name for every month.
    const [originX, originY] = project(0, 0, 0);
    const [xAxisX, xAxisY] = project(1, 0, 0);
    const [zAxisX, zAxisY] = project(0, 0, 1);
    for (const { label, x, z, signHeight } of city.blocks) {
        const pad = 0.3;
        fillShape(ctx, [
            project(x - pad, 0, z - pad),
            project(x + BLOCK_WIDTH + pad, 0, z - pad),
            project(x + BLOCK_WIDTH + pad, 0, z + BLOCK_DEPTH + pad),
            project(x - pad, 0, z + BLOCK_DEPTH + pad),
        ], colors.surface);

        if (signHeight !== null) continue;
        ctx.save();
        ctx.transform(xAxisX - originX, xAxisY - originY, zAxisX - originX, zAxisY - originY, originX, originY);
        ctx.translate(x, z + BLOCK_DEPTH + STREET - 0.45);
        ctx.scale(0.1, 0.1); // very small font sizes are unreliable, so draw big and shrink
        ctx.font = `700 12px ${font}`;
        ctx.fillStyle = colors.muted;
        ctx.fillText(label, 0, 0);
        ctx.restore();
    }

    // 2. Work out the visible walls of each building, furthest away first.
    const shapes = city.buildings
        .map((building) => ({
            ...building,
            distance: building.x * Math.sin(view.yaw) + building.z * Math.cos(view.yaw),
            grown: growth(building.day.index),
        }))
        .filter(({ grown }) => grown > 0)
        .sort((a, b) => a.distance - b.distance)
        .map(({ day, x, z, height, grown }) => {
            const h = height * grown;
            const x0 = x + PLOT_GAP;
            const x1 = x + 1 - PLOT_GAP;
            const z0 = z + PLOT_GAP;
            const z1 = z + 1 - PLOT_GAP;
            const sideX = rightSide ? x1 : x0;
            // A point on a wall: u goes along it, y goes up.
            const onFront = (u: number, y: number) => project(x0 + (x1 - x0) * u, y, z1);
            const onSide = (u: number, y: number) => project(sideX, y, z0 + (z1 - z0) * u);
            return {
                day,
                h,
                onFront,
                onSide,
                top: [project(x0, h, z0), project(x1, h, z0), project(x1, h, z1), project(x0, h, z1)],
                front: [onFront(0, 0), onFront(1, 0), onFront(1, h), onFront(0, h)],
                side: [onSide(0, 0), onSide(1, 0), onSide(1, h), onSide(0, h)],
            };
        });

    // 3. The building in front wins, so search from nearest to furthest.
    const active = pointer
        ? shapes.filter(({ top, front, side }) => [top, front, side].some((wall) => isInside(pointer, wall))).at(-1)
        : undefined;

    // 4. Paint. Nearer buildings are drawn later, so they cover the ones behind.
    const showWindows = frame.scale > 13;
    for (const shape of shapes) {
        const { day, h, top, front, side } = shape;
        const isActive = shape === active;
        const paint = isActive ? paints.active : day.count === 0 ? paints.empty : day.inLongestStreak ? paints.streak : paints.other;
        fillShape(ctx, side, paint.side);
        fillShape(ctx, front, paint.front);
        fillShape(ctx, top, paint.top);

        if (!showWindows || isActive || !day.inLongestStreak) continue;
        for (let floor = 0; 0.45 + floor * 0.62 < h - 0.4; floor++) {
            const y = 0.45 + floor * 0.62;
            [0.18, 0.58].forEach((u, column) => {
                [shape.onFront, shape.onSide].forEach((at, wall) => {
                    // A fixed pattern, so windows don't flicker between frames.
                    if ((day.index * 7 + floor * 5 + column * 3 + wall * 2) % 4 === 0) return;
                    fillShape(ctx, [at(u, y), at(u + 0.24, y), at(u + 0.24, y + 0.28), at(u, y + 0.28)], paints.window);
                });
            });
        }
    }

    // 5. The back row's names float above its rooftops.
    ctx.font = `700 ${Math.max(10, frame.scale * 0.85)}px ${font}`;
    ctx.fillStyle = colors.muted;
    ctx.textAlign = 'center';
    for (const { label, x, z, signHeight } of city.blocks) {
        if (signHeight !== null) ctx.fillText(label, ...project(x + BLOCK_WIDTH / 2, signHeight, z));
    }
    ctx.textAlign = 'start';

    return active?.day ?? null;
};
