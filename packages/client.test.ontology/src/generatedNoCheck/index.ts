export {
  actionTakesAttachment,
  actionTakesDecimal,
  actionTakesMedia,
  actionTakesObjectSet,
  addGeoshape,
  createFooInterface,
  createOffice,
  createOfficeAndEmployee,
  createStructPerson,
  deleteBarInterface,
  deleteFooInterface,
  editTodo,
  moveOffice,
  promoteEmployee,
  promoteEmployeeObject,
} from './ontology/actions.js';
export * as $Actions from './ontology/actions.js';
export {
  noArgumentsAgent,
  objectArgumentsAgent,
  optionalArgumentsAgent,
  structuredArgumentsAgent,
  weatherAgent,
} from './ontology/agents.js';
export * as $Agents from './ontology/agents.js';
export {
  BarInterface,
  ComplexImplementationInterface,
  FooInterface,
  StructImplementationInterface,
} from './ontology/interfaces.js';
export * as $Interfaces from './ontology/interfaces.js';
export {
  BgaoNflPlayer,
  ComplexImplementationObject,
  Employee,
  equipment,
  objectTypeWithAllPropertyTypes,
  ObjectWithTimestampPrimaryKey,
  Office,
  Person,
  Task,
  Todo,
} from './ontology/objects.js';
export * as $Objects from './ontology/objects.js';
export {
  acceptsThreeDimensionalAggregationFunction,
  acceptsTwoDimensionalAggregationFunction,
  addOne,
  incrementPersonAge,
  incrementPersonAgeComplex,
  queryAcceptsInterface,
  queryAcceptsInterfaceObjectSet,
  queryAcceptsMediaReference,
  queryAcceptsObject,
  queryAcceptsObjectSets,
  queryOutputsInterface,
  queryReturnsMediaReference,
  queryTypeReturnsArray,
  queryTypeReturnsArrayOfObjects,
  queryTypeReturnsMap,
  returnsDate,
  returnsObject,
  returnsTimestamp,
  threeDimensionalAggregationFunction,
  twoDimensionalAggregationFunction,
} from './ontology/queries.js';
export * as $Queries from './ontology/queries.js';
export { $osdkMetadata } from './OntologyMetadata.js';
export { $branch, $ontologyRid } from './OntologyMetadata.js';
