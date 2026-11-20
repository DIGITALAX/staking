import { NextRequest, NextResponse } from "next/server";
import guardRequest from "./guardRequest";
import validateGraphQuery from "./validateGraphQuery";
import {
  LEGACY_SUBGRAPH_IDS,
  MAX_GRAPH_BODY_LENGTH,
  RATE_LIMIT_GRAPHQL,
} from "./constants";

export const legacySubgraphUrl = (
  key: keyof typeof LEGACY_SUBGRAPH_IDS,
): string | undefined => {
  const override =
    key === "eth"
      ? process.env.GRAPH_NODE_URL_STAKING_ETH
      : process.env.GRAPH_NODE_URL_STAKING_POLY;
  if (override) return override;
  const graphKey = process.env.GRAPH_KEY;
  if (!graphKey) return undefined;
  return `https://gateway.thegraph.com/api/${graphKey}/subgraphs/id/${LEGACY_SUBGRAPH_IDS[key]}`;
};

const proxyGraphQuery = async (
  request: NextRequest,
  scope: string,
  upstream: string | undefined,
): Promise<NextResponse> => {
  try {
    const blocked = guardRequest(request, scope, RATE_LIMIT_GRAPHQL);
    if (blocked) return blocked;

    if (!upstream) {
      console.error(`${scope}: upstream is not configured`);
      return NextResponse.json(
        { error: "GraphQL query failed" },
        { status: 500 },
      );
    }

    const declared = Number(request.headers.get("content-length") ?? 0);
    if (declared > MAX_GRAPH_BODY_LENGTH) {
      return NextResponse.json({ error: "Body is too large" }, { status: 413 });
    }

    const raw = await request.text();
    if (raw.length > MAX_GRAPH_BODY_LENGTH) {
      return NextResponse.json({ error: "Body is too large" }, { status: 413 });
    }

    let body: any;
    try {
      body = JSON.parse(raw);
    } catch (err: any) {
      return NextResponse.json({ error: "Body is not valid" }, { status: 400 });
    }

    const query = body?.query;
    const variables = body?.variables;

    if (!query) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    const invalid = validateGraphQuery(query);
    if (invalid) {
      return NextResponse.json({ error: invalid }, { status: 400 });
    }

    if (
      variables !== undefined &&
      variables !== null &&
      (typeof variables !== "object" || Array.isArray(variables))
    ) {
      return NextResponse.json(
        { error: "Variables must be an object" },
        { status: 400 },
      );
    }

    const response = await fetch(upstream, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query, variables: variables || {} }),
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      console.error(`${scope}: upstream status ${response.status}`);
      return NextResponse.json(
        { error: "GraphQL query failed" },
        { status: 502 },
      );
    }

    const payload = (await response.json()) as {
      data?: unknown;
      errors?: unknown[];
    };

    if (payload?.errors?.length) {
      console.error(`${scope}: upstream returned ${payload.errors.length} errors`);
    }

    if (payload?.data === undefined || payload?.data === null) {
      return NextResponse.json(
        { error: "GraphQL query failed" },
        { status: 502 },
      );
    }

    return NextResponse.json({ data: payload.data });
  } catch (error: any) {
    console.error(`${scope}: ${error?.name || "error"}`);
    return NextResponse.json(
      { error: "GraphQL query failed" },
      { status: 500 },
    );
  }
};

export default proxyGraphQuery;
