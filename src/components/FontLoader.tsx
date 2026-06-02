import React, { useState } from "react";
import { continueRender, delayRender } from "remotion";
import { EMBEDDED_FONTS } from "../fonts-data";
import type { Template } from "../templates";
import { familyOf } from "../font";

// Loads ONLY the font families a given template uses, from embedded base64
// data (no network). Loading just 1–2 families per render keeps font loading
// fast and avoids delayRender timeouts under concurrent rendering.
//
// delayRender() blocks frame capture until the fonts are added, so children
// can render immediately — by the time a frame is captured, fonts are ready.
export const FontLoader: React.FC<{
  template: Template;
  children: React.ReactNode;
}> = ({ template, children }) => {
  // Lazy initializer runs exactly once per mounted tab.
  useState(() => {
    if (typeof window === "undefined" || !("fonts" in document)) {
      return null;
    }
    const handle = delayRender("Loading template fonts");
    const needed = new Set(
      [template.headingFont, template.bodyFont].map(familyOf)
    );
    const faces = EMBEDDED_FONTS.filter((f) => needed.has(f.family));

    Promise.all(
      faces.map(async (f) => {
        try {
          const face = new FontFace(f.family, `url(${f.dataUrl})`, {
            weight: f.weight,
            display: "swap",
          });
          await face.load();
          document.fonts.add(face);
        } catch (e) {
          console.warn(`Could not load ${f.family} ${f.weight}`, e);
        }
      })
    ).finally(() => continueRender(handle));

    return null;
  });

  return <>{children}</>;
};
