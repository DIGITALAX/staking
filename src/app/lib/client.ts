import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";

const getProxyUri = (path: string) => {
  if (typeof window === "undefined") {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
    return `${baseUrl}/api/graphql/${path}`;
  }
  return `/api/graphql/${path}`;
};

const httpLinkMatroid = new HttpLink({
  uri: getProxyUri("matroid"),
});

export const graphClient = new ApolloClient({
  link: httpLinkMatroid,
  cache: new InMemoryCache(),
});

const polyUnstakeLink = new HttpLink({
  uri: getProxyUri("unstake/poly"),
});

export const graphPolyUnstakeClient = new ApolloClient({
  link: polyUnstakeLink,
  cache: new InMemoryCache(),
});

const ethUnstakeLink = new HttpLink({
  uri: getProxyUri("unstake/eth"),
});

export const graphEthUnstakeClient = new ApolloClient({
  link: ethUnstakeLink,
  cache: new InMemoryCache(),
});
