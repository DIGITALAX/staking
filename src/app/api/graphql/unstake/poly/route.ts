import { NextRequest } from "next/server";
import proxyGraphQuery, { legacySubgraphUrl } from "@/app/lib/graphProxy";

export async function POST(request: NextRequest) {
  return proxyGraphQuery(
    request,
    "graphql-unstake-poly",
    legacySubgraphUrl("poly"),
  );
}
