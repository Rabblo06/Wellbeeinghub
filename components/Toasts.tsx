"use client";

import { Toaster } from "sileo";
import "sileo/styles.css";

/**
 * The area where toast notifications appear (library: sileo).
 * It sits in the layout once. Anywhere else just calls sileo.success() or sileo.error().
 * Colours are set in components.css.
 */
export function Toasts() {
  return <Toaster position="bottom-right" options={{ fill: "#14285c", styles: { description: "toast-text" } }} />;
}
