import React from "react";
import {Composition, Folder, Still} from "remotion";
import {
  Bai22CharacterLipSyncSheetStill,
  Bai22OfficialPosterStill,
} from "./episodes/bai22/Bai22DeliverableStills";
import {
  Bai22NuclearReactionCinematic,
  Bai22MasterSchema,
} from "./episodes/bai22/Bai22NuclearReactionCinematic";
import {
  Bai22ExtendedModuleComp,
  ExtendedModuleSchema,
} from "./episodes/bai22/ExtendedModulesBai22";
import {BAI22_CHAPTERS, BAI22_META} from "./episodes/bai22/bai22-timeline-data";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Master-Production-Bai22-Full-And-Chapters">
        <Composition
          id="Bai22NuclearReactionCinematic"
          component={Bai22NuclearReactionCinematic}
          durationInFrames={BAI22_META.totalFrames}
          fps={BAI22_META.fps}
          width={1920}
          height={1080}
          schema={Bai22MasterSchema}
          defaultProps={{
            showSubtitles: true,
            startFrameOffset: 0,
          }}
        />
        {BAI22_CHAPTERS.map((ch) => (
          <Composition
            key={ch.chapter}
            id={`Bai22-Ch0${ch.chapter}`}
            component={Bai22NuclearReactionCinematic}
            durationInFrames={ch.durationFrames}
            fps={BAI22_META.fps}
            width={1920}
            height={1080}
            schema={Bai22MasterSchema}
            defaultProps={{
              showSubtitles: true,
              startFrameOffset: ch.startFrame,
            }}
          />
        ))}
        <Still
          id="Bai22-Official-Poster"
          component={Bai22OfficialPosterStill}
          width={1920}
          height={1080}
        />
        <Still
          id="Bai22-Character-LipSync-Sheet"
          component={Bai22CharacterLipSyncSheetStill}
          width={1920}
          height={1080}
        />
      </Folder>

      <Folder name="Bai22-Extended-Learning-Modules">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((idx) => (
          <Composition
            key={idx}
            id={`Bai22-Ext${String(idx).padStart(2, "0")}`}
            component={Bai22ExtendedModuleComp}
            durationInFrames={14 * 24}
            fps={24}
            width={1920}
            height={1080}
            schema={ExtendedModuleSchema}
            defaultProps={{
              moduleIndex: idx,
            }}
          />
        ))}
      </Folder>
    </>
  );
};
