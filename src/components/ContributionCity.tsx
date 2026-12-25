import { useEffect, useRef, useState, type PointerEvent, type ReactElement } from "react";
import { useReducedMotion } from "framer-motion";
import { FormattedDate, FormattedMessage, useIntl } from "react-intl";
import { summary, toDate, type Day } from "../data/activity";
import { BASE_VIEW, buildCity, drawCity, fitFrame, TILT, type Colors, type Point } from "../lib/city";

const RISE_MS = 700; // how long one building takes to grow
const COMPACT_WIDTH = 640;

// Overshoots a little, then settles, so buildings feel springy.
const easeOutBack = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

const readColors = (): Colors => {
    const styles = getComputedStyle(document.documentElement);
    const read = (name: string) => styles.getPropertyValue(`--${name}`).trim();
    return { fill: read("fill"), surface: read("surface"), text: read("text"), muted: read("muted"), bg: read("bg") };
};

type ContributionCityProps = {
    runId: number; // 0 = wait; every new number builds the city again
    msPerDay: number;
};

const ContributionCity = ({ runId, msPerDay }: ContributionCityProps): ReactElement => {
    const intl = useIntl();
    const reduceMotion = useReducedMotion();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const tooltipRef = useRef<HTMLParagraphElement>(null);
    const pointerRef = useRef<Point | null>(null);
    const viewRef = useRef(BASE_VIEW);
    const requestDrawRef = useRef(() => {});
    const [activeDay, setActiveDay] = useState<Day | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;

        const startedAt = performance.now();
        const font = getComputedStyle(document.body).fontFamily;
        const pixelRatio = Math.min(window.devicePixelRatio, 2);
        let colors = readColors();
        let city = buildCity(6);
        let frame = fitFrame(city, 1);
        let width = 0;
        let request = 0;

        const draw = (now: number) => {
            request = 0;
            if (width === 0) return;
            const elapsed = now - startedAt;
            let moving = false;

            const growth = (index: number) => {
                if (reduceMotion) return 1;
                if (runId === 0) return 0;
                const progress = (elapsed - index * msPerDay) / RISE_MS;
                if (progress >= 1) return 1;
                moving = true;
                return progress <= 0 ? 0 : Math.max(0, easeOutBack(progress));
            };

            // Move part of the remaining way each frame, which gives a soft stop.
            const pointer = pointerRef.current;
            const tilt = pointer && !reduceMotion ? [pointer[0] / width - 0.5, pointer[1] / frame.height - 0.5] : [0, 0];
            const target = {
                yaw: BASE_VIEW.yaw - tilt[0] * 2 * TILT.yaw,
                pitch: BASE_VIEW.pitch + tilt[1] * 2 * TILT.pitch,
            };
            const { yaw, pitch } = viewRef.current;
            if (Math.abs(target.yaw - yaw) + Math.abs(target.pitch - pitch) > 0.001) {
                viewRef.current = { yaw: yaw + (target.yaw - yaw) * 0.08, pitch: pitch + (target.pitch - pitch) * 0.08 };
                moving = true;
            }

            ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
            ctx.clearRect(0, 0, width, frame.height);
            setActiveDay(drawCity(ctx, { city, view: viewRef.current, frame, colors, growth, pointer, font }));

            // Stop when nothing moves, so an idle page uses no power.
            if (moving) requestDraw();
        };

        const requestDraw = () => {
            if (request === 0) request = requestAnimationFrame(draw);
        };
        requestDrawRef.current = requestDraw;

        const resizeObserver = new ResizeObserver(([entry]) => {
            if (entry.contentRect.width === width) return;
            width = entry.contentRect.width;
            city = buildCity(width < COMPACT_WIDTH ? 3 : 6);
            frame = fitFrame(city, width);
            canvas.width = width * pixelRatio;
            canvas.height = frame.height * pixelRatio;
            canvas.style.height = `${frame.height}px`;
            requestDraw();
        });
        resizeObserver.observe(canvas);

        const themeObserver = new MutationObserver(() => {
            colors = readColors();
            requestDraw();
        });
        themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });

        return () => {
            cancelAnimationFrame(request);
            resizeObserver.disconnect();
            themeObserver.disconnect();
        };
    }, [runId, msPerDay, reduceMotion]);

    const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        const x = event.clientX - box.left;
        const y = event.clientY - box.top;
        pointerRef.current = [x, y];
        if (tooltipRef.current) {
            // Keep the label inside the canvas near the left and right edges.
            const labelX = Math.min(Math.max(x, 95), box.width - 95);
            tooltipRef.current.style.transform = `translate(${labelX}px, ${y - 18}px) translate(-50%, -100%)`;
        }
        requestDrawRef.current();
    };

    const handlePointerLeave = () => {
        pointerRef.current = null;
        requestDrawRef.current();
    };

    return (
        <div className="relative">
            <canvas
                ref={canvasRef}
                role="img"
                aria-label={intl.formatMessage({ id: "activity.cityLabel" }, summary)}
                onPointerMove={handlePointerMove}
                onPointerDown={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                className="block w-full touch-pan-y"
            />
            <p
                ref={tooltipRef}
                aria-hidden="true"
                className={`pointer-events-none absolute top-0 left-0 rounded-lg bg-[var(--text)] px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-[var(--bg)] ${
                    activeDay ? "" : "invisible"
                }`}
            >
                {activeDay && (
                    <>
                        <FormattedDate value={toDate(activeDay.date)} month="short" day="numeric" timeZone="UTC" />
                        {": "}
                        <FormattedMessage id="activity.day" values={{ count: activeDay.count }} />
                    </>
                )}
            </p>
        </div>
    );
};

export default ContributionCity;
