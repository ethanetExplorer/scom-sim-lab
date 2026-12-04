import type { ComponentType } from "react";
import type { TopicContent } from "@/components/TopicLayout";

import MosfetSim from "./mosfet/MosfetSim";
import TechCompare from "./mosfet/TechCompare";
import { IcBasics } from "./mosfet";
import { content as mosfet } from "./mosfet/content";

import DesignRuleSim from "./design-rules/DesignRuleSim";
import RuleGallery from "./design-rules/RuleGallery";
import ContactTypes from "./design-rules/ContactTypes";
import { content as designRules } from "./design-rules/content";

import SandToWafer from "./wafer-fab/SandToWafer";
import CrystalPuller from "./wafer-fab/CrystalPuller";
import { IcStages } from "./wafer-fab";
import { content as waferFab } from "./wafer-fab/content";

import OxidationSim from "./oxidation/OxidationSim";
import OxideCharges from "./oxidation/OxideCharges";
import { DryWet } from "./oxidation";
import { content as oxidation } from "./oxidation/content";

import SputterCanvas from "./pvd/SputterCanvas";
import InterconnectStory from "./pvd/InterconnectStory";
import { Coverage } from "./pvd";
import { content as pvd } from "./pvd/content";

import CvdStages from "./cvd/CvdStages";
import Epitaxy from "./cvd/Epitaxy";
import { Reactors } from "./cvd";
import { content as cvd } from "./cvd/content";

import { Process, ResistMasks } from "./photolithography";
import { content as photolithography } from "./photolithography/content";

import EtchProfile from "./etch/EtchProfile";
import EtchCalc from "./etch/EtchCalc";
import { WetDry, RieCmp } from "./etch";
import { content as etch } from "./etch/content";

import DiffusionSim from "./doping/DiffusionSim";
import ImplantSim from "./doping/ImplantSim";
import { Compare, ImplanterTab } from "./doping";
import { content as doping } from "./doping/content";

import { Flow, WhyOrder } from "./process-integration";
import { content as processIntegration } from "./process-integration/content";

/** One component per tab id in lib/tabs.ts. */
export type SimEntry = { panels: Record<string, ComponentType>; content: TopicContent };

export const SIMS: Record<string, SimEntry> = {
  mosfet: { panels: { transistor: MosfetSim, technologies: TechCompare, "ic-basics": IcBasics }, content: mosfet },
  "design-rules": { panels: { checker: DesignRuleSim, rules: RuleGallery, contacts: ContactTypes }, content: designRules },
  "wafer-fab": { panels: { stages: IcStages, sand: SandToWafer, crystal: CrystalPuller }, content: waferFab },
  oxidation: { panels: { grow: OxidationSim, charges: OxideCharges, "dry-wet": DryWet }, content: oxidation },
  pvd: { panels: { sputter: SputterCanvas, coverage: Coverage, interconnects: InterconnectStory }, content: pvd },
  cvd: { panels: { stages: CvdStages, reactors: Reactors, epitaxy: Epitaxy }, content: cvd },
  photolithography: { panels: { process: Process, materials: ResistMasks }, content: photolithography },
  etch: { panels: { profile: EtchProfile, calculators: EtchCalc, "wet-dry": WetDry, rie: RieCmp }, content: etch },
  doping: { panels: { diffusion: DiffusionSim, implant: ImplantSim, compare: Compare, implanter: ImplanterTab }, content: doping },
  "process-integration": { panels: { flow: Flow, why: WhyOrder }, content: processIntegration },
};
