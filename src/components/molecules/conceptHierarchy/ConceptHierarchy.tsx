import { Fragment, ReactNode } from "react";

import { ARROW_RIGHT } from "@/constants/chars";
import { TNestedSearchLabel } from "@/types";

const hierarchyArrow = ` ${ARROW_RIGHT} `;

type TProps = {
  concept: TNestedSearchLabel;
};

// Concepts can have multiple children, each with their own nested children
// In the case of multiple children we display the parent concept for each instance of the child
export const ConceptHierarchy = ({ concept }: TProps) => {
  if (concept.children.length === 0) {
    return <span key={concept.id}>{concept.value}</span>;
  }
  return (
    <>
      {concept.children.map((child) => (
        <span key={child.id}>
          {concept.value}
          {hierarchyArrow}
          {child.value}
          {child.children.map((child) => (
            <Fragment key={child.id}>
              {hierarchyArrow}
              <ConceptHierarchy concept={child} />
            </Fragment>
          ))}
        </span>
      ))}
    </>
  );
};
