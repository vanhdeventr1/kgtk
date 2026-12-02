enum RelationshipStatus {
  FATHER = 0,
  MOTHER = 1,
  SPOUSE = 2,
  CHILD = 3,
  SIBLING = 4,
}

export const getRelationshipStatusEnumLabel = (
  relationshipStatus: RelationshipStatus,
) => {
  switch (relationshipStatus) {
    case RelationshipStatus.FATHER:
      return "Father";
    case RelationshipStatus.MOTHER:
      return "Mother";
    case RelationshipStatus.SPOUSE:
      return "Spouse";
    case RelationshipStatus.CHILD:
      return "Child";
    case RelationshipStatus.SIBLING:
      return "Sibling";
    default:
      return "Unknown";
  }
};

export const getRelationshipStatusEnums = () => {
  const result = [];

  for (const value of Object.values(RelationshipStatus)) {
    if (typeof value === "number") {
      result.push({
        id: value,
        name: getRelationshipStatusEnumLabel(value),
      });
    }
  }

  return result;
};

export default RelationshipStatus;
