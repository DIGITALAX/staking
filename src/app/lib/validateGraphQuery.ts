import { parse, Kind, type SelectionSetNode } from "graphql";
import { MAX_GRAPH_QUERY_DEPTH, MAX_GRAPH_QUERY_LENGTH } from "./constants";

const depthOf = (selectionSet: SelectionSetNode | undefined): number => {
  if (!selectionSet) return 0;
  let deepest = 0;
  for (const selection of selectionSet.selections) {
    if (selection.kind === Kind.FRAGMENT_SPREAD) continue;
    const depth = depthOf(selection.selectionSet);
    if (depth > deepest) deepest = depth;
  }
  return deepest + 1;
};

const validateGraphQuery = (query: unknown): string | undefined => {
  if (typeof query !== "string") {
    return "Query must be a string";
  }

  if (query.length > MAX_GRAPH_QUERY_LENGTH) {
    return "Query is too long";
  }

  if (/__schema\b|__type\b/.test(query)) {
    return "Introspection is not allowed";
  }

  let document;
  try {
    document = parse(query);
  } catch (err: any) {
    return "Query is not valid";
  }

  let operations = 0;
  for (const definition of document.definitions) {
    if (definition.kind !== Kind.OPERATION_DEFINITION) {
      return "Only query operations are allowed";
    }
    if (definition.operation !== "query") {
      return "Only query operations are allowed";
    }
    operations += 1;
    if (depthOf(definition.selectionSet) > MAX_GRAPH_QUERY_DEPTH) {
      return "Query is too deep";
    }
  }

  if (operations !== 1) {
    return "Exactly one query is required";
  }

  return undefined;
};

export default validateGraphQuery;
