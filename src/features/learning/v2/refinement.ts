import data from "./refinement.json";

export const refinement = data;

export function getStudyEdition(id: string | undefined) {
  return id === refinement.id ? refinement : undefined;
}
