import blueSkyRidge from "../../public/images/blue-sky-ridge.jpg";
import blueSkyTrees from "../../public/images/blue-sky-trees.jpg";
import corduroy from "../../public/images/corduroy.jpg";
import familyDay from "../../public/images/family-day.jpg";
import frostedTrees from "../../public/images/frosted-trees.jpg";
import groomer from "../../public/images/groomer.jpg";
import groupLesson from "../../public/images/group-lesson.jpg";
import heroAerial from "../../public/images/hero-aerial.jpg";
import kidLesson from "../../public/images/kid-lesson.jpg";
import kidsDayRace from "../../public/images/kids-day-race.jpg";
import nightLodge from "../../public/images/night-lodge.jpg";
import powderSpray from "../../public/images/powder-spray.jpg";
import slopeSideGrill from "../../public/images/slope-side-grill.jpg";
import snowGhosts from "../../public/images/snow-ghosts.jpg";
import terrainParkBoard from "../../public/images/terrain-park-board.jpg";
import terrainParkRail from "../../public/images/terrain-park-rail.jpg";
import trailMap from "../../public/images/trail-map.jpg";
import viewToValley from "../../public/images/view-to-valley.jpg";

/** Photos from Pomerelle's own site, with descriptions of what each shows. */
export const photos = {
  heroAerial: { src: heroAerial, alt: "Pomerelle from the air: groomed runs cut through snowy pine forest below a white summit" },
  powderSpray: { src: powderSpray, alt: "A skier throws a spray of powder through untracked snow among the pines" },
  nightLodge: { src: nightLodge, alt: "The base lodge lit up at night, with lights glowing on the slope behind it" },
  snowGhosts: { src: snowGhosts, alt: "Pine trees so plastered in snow they look like ghosts, against a deep blue sky" },
  frostedTrees: { src: frostedTrees, alt: "A stand of snow-covered firs on a bluebird day" },
  blueSkyRidge: { src: blueSkyRidge, alt: "An open run below dark pines under a streaky blue sky" },
  blueSkyTrees: { src: blueSkyTrees, alt: "Snow-plastered trees against a deep blue sky" },
  familyDay: { src: familyDay, alt: "A dad and two young kids in helmets and goggles smiling in the base area" },
  kidLesson: { src: kidLesson, alt: "An instructor skiing backward to guide a young girl on a gentle slope" },
  groupLesson: { src: groupLesson, alt: "A group lesson gathered on skis at the edge of a run" },
  groomer: { src: groomer, alt: "A snowcat parked among snowy trees" },
  corduroy: { src: corduroy, alt: "Fresh corduroy stretching downhill early in the morning" },
  terrainParkBoard: { src: terrainParkBoard, alt: "A snowboarder pressing a box in the terrain park" },
  terrainParkRail: { src: terrainParkRail, alt: "A skier sliding a curved rail in the terrain park, tall pines behind" },
  viewToValley: { src: viewToValley, alt: "A run dropping between pines toward the wide valley floor far below" },
  kidsDayRace: { src: kidsDayRace, alt: "Kids Day Slalom Race poster: a young racer in red rounds a gate" },
  slopeSideGrill: { src: slopeSideGrill, alt: "A cook holds out a fresh burger at the Slope Side Grill" },
  trailMap: { src: trailMap, alt: "Pomerelle trail map" },
} as const;

export type Photo = (typeof photos)[keyof typeof photos];
