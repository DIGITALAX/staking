import { NextRequest } from "next/server";
import proxyGraphQuery from "@/app/lib/graphProxy";

export async function POST(request: NextRequest) {
  return proxyGraphQuery(
    request,
    "graphql-matroid",
    process.env.GRAPH_NODE_URL_MATROID,
  );
}
