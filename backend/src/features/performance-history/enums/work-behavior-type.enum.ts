enum WorkBehaviorType {
  BERORIENTASI_PELAYANAN = "Berorientasi Pelayanan",
  AKUNTABEL = "Akuntabel",
  KOMPETEN = "Kompeten",
  HARMONIS = "Harmonis",
  LOYAL = "Loyal",
  ADAPTIF = "Adaptif",
}

export const getWorkBehaviorTypeEnums = () =>
  Object.values(WorkBehaviorType).map((name) => ({ id: name, name }));

export default WorkBehaviorType;
