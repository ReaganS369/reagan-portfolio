/** @format */

/**
 * /stats body explorer: which part of Reagan's body holds which skill group.
 *
 * Every skill shown on the page comes from the skill tree in Supabase (the
 * same `skill_nodes` / `skill_tools` the brain explorer reads). This file only
 * says where each top-level group lives on the body, matched by the group's
 * name. Nothing here invents a skill or a level: a part whose group is missing
 * from the data simply does not show.
 *
 * Sides: `screen` is the side of the screen the part is on. He faces us, so
 * his right hand is on the screen's left.
 */

export type PartId = 'head' | 'eyes' | 'chest' | 'hand-build' | 'hand-tools' | 'legs';
export type OrganId = 'brain' | 'heart' | 'lungs';

export interface OrganDef {
  id: OrganId;
  label: string;
  /** What the organ stands for, in two or three words. */
  role: string;
  /**
   * Children of the part's group that live in this organ, by name. The brain
   * takes every child; for the chest, a child named in no organ goes to the
   * organ marked `rest`.
   */
  names?: string[];
  rest?: boolean;
}

export interface PartDef {
  id: PartId;
  label: string;
  /** Short line under the label: what this part does for him. */
  role: string;
  /** Name of the top-level skill group the part holds. */
  root: string;
  /** Rig layers (see lib/paperCut.ts) a tap on which picks this part. */
  layers: string[];
  /** Organs inside the part: zooming in shows them instead of plain skills. */
  organs?: OrganDef[];
}

export const BODY_PARTS: PartDef[] = [
  {
    id: 'head',
    label: 'Head',
    role: 'Thinking and planning',
    root: 'Intelligence',
    layers: ['head'],
    organs: [{ id: 'brain', label: 'Brain', role: 'How I think', rest: true }],
  },
  { id: 'eyes', label: 'Eyes', role: 'Design', root: 'Design', layers: [] },
  {
    id: 'chest',
    label: 'Chest',
    role: 'People and teamwork',
    root: 'Communication',
    layers: ['chest'],
    organs: [
      {
        id: 'heart',
        label: 'Heart',
        role: 'Working with people',
        names: ['Team Collaboration', 'Leadership', 'Client Communication'],
      },
      { id: 'lungs', label: 'Lungs', role: 'My voice', names: ['Presentation', 'Documentation', 'Languages'], rest: true },
    ],
  },
  { id: 'hand-build', label: 'Right hand', role: 'Building and code', root: 'Development', layers: ['arm-left', 'hand-left'] },
  { id: 'hand-tools', label: 'Left hand', role: 'Tools and tech', root: 'Technology', layers: ['arm-right', 'hand-right'] },
  { id: 'legs', label: 'Legs', role: 'Production and shipping', root: 'Production', layers: ['legs'] },
];

export const PART_BY_ID = new Map(BODY_PARTS.map((p) => [p.id, p]));
