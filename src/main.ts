import results from "../results/results.json";
import type { Results } from "./results.ts";
import { mountDemo } from "./ui/demo.ts";
import { mountField } from "./ui/field.ts";
import { mountScores } from "./ui/scores.ts";
import { mountSteps } from "./ui/steps.ts";

const data: Results = results;

const showSteps = mountSteps();
const demo = mountDemo(data, showSteps);
mountField(data, demo.runQuestion);
mountScores(data);
