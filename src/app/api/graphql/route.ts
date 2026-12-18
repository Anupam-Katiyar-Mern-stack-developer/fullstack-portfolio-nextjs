import { createSchema, createYoga } from "graphql-yoga";
import { typeDefs } from "@/graphql/typeDefs";
import { resolvers } from "@/graphql/resolvers";


interface NextContext {
    params: Promise<Record<string, string>>;
}

const { handleRequest } = createYoga<NextContext>({
    schema: createSchema({
        typeDefs,
        resolvers,
    }),
    graphqlEndpoint: "/api/graphql",
    fetchAPI: { Response },
});


export {
    handleRequest as GET,
    handleRequest as POST,
    handleRequest as OPTIONS,
};