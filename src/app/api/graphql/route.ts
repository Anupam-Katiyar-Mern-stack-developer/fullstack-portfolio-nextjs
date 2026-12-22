import { NextResponse } from "next/server";
import { createSchema, createYoga } from "graphql-yoga";
import { typeDefs } from "@/graphql/typeDefs";
import { resolvers } from "@/graphql/resolvers";

export const runtime = "nodejs";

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
      fetchAPI: { Response: globalThis.Response },
      logging: process.env.NODE_ENV === "production" ? "error" : "debug",
    });
  }
  return yogaInstance;
}

async function toNextResponse(yogaRes: Response): Promise<NextResponse> {
  const headers = new Headers();

  yogaRes.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (
      lower === "set-cookie" ||
      lower === "content-length" ||
      lower === "content-encoding" ||
      lower === "transfer-encoding"
    ) {
      return;
    }
    headers.append(key, value);
  });

  // Multiple set-cookie headers preserve karne ke liye (.call se Illegal invocation nahi hoga)
  const getSetCookie = (
    yogaRes.headers as Headers & { getSetCookie?: () => string[] }
  ).getSetCookie;

  const setCookies =
    typeof getSetCookie === "function"
      ? getSetCookie.call(yogaRes.headers)
      : [];

  if (setCookies.length > 0) {
    for (const cookie of setCookies) {
      headers.append("set-cookie", cookie);
    }
  } else {
    const singleCookie = yogaRes.headers.get("set-cookie");
    if (singleCookie) {
      headers.append("set-cookie", singleCookie);
    }
  }

  const body =
    yogaRes.status === 204 ||
    yogaRes.status === 205 ||
    yogaRes.status === 304
      ? null
      : await yogaRes.arrayBuffer();

  return new NextResponse(body, {
    status: yogaRes.status,
    statusText: yogaRes.statusText,
    headers,
  });
}

async function handle(request: Request, context: NextContext) {
  try {
    const yogaRes = await getYoga().handleRequest(request, context);
    return await toNextResponse(yogaRes);
  } catch (err) {
    console.error("GraphQL route error:", err);
    return NextResponse.json(
      {
        errors: [
          {
            message:
              err instanceof Error ? err.message : "Internal Server Error",
          },
        ],
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request, context: NextContext) {
  return handle(request, context);
}

export async function GET(request: Request, context: NextContext) {
  return handle(request, context);
}

export async function OPTIONS(request: Request, context: NextContext) {
  return handle(request, context);
}