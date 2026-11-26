"use client";

/**
 * One place to register GSAP plugins.
 * Import { gsap, ScrollTrigger, useGSAP } from here in any client component.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Media query shared by every scroll effect: tablet/desktop AND motion allowed. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const DESKTOP_MOTION = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger, useGSAP };
