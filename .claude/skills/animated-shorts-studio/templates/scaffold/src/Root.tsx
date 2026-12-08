import React from "react";
import { Composition } from "remotion";
import { LibraryAlexandriaShort, ALEXANDRIA_FRAMES } from "./videos/library-alexandria/LibraryAlexandria";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="LibraryAlexandriaShort"
        component={LibraryAlexandriaShort}
        durationInFrames={ALEXANDRIA_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
