import { createSchema, createYoga } from "graphql-yoga";
import { typeDefs } from "@/graphql/typeDefs";
import { resolvers } from "@/graphql/resolvers";

interface NextContext {
  params: Promise<Record<string, string>>;
}

let yogaInstance: ReturnType<typeof createYoga<NextContext>> | null = null;

function getYoga() {
  if (!yogaInstance) {
    yogaInstance = createYoga<NextContext>({
      schema: createSchema({
        typeDefs,
        resolvers,
      }),
      graphqlEndpoint: "/api/graphql",
      logging: "debug",
    });
  }
  return yogaInstance;
}

export async function POST(request: Request, context: NextContext) {
  try {
    return await getYoga().handleRequest(request, context);
  } catch (err) {
    console.error("GraphQL route error:", err);
    return Response.json(
      { error: err instanceof Error ? err.stack ?? err.message : String(err) },
      { status: 500 }
    );
  }
}

export async function GET(request: Request, context: NextContext) {
  return getYoga().handleRequest(request, context);
}

export async function OPTIONS(request: Request, context: NextContext) {
  return getYoga().handleRequest(request, context);
}
