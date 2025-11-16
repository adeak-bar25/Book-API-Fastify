import Fastify from "fastify";
import routes from "./routes/routes.ts";
import dbConnector from "./dbConnector.ts";
import bookModel from "./model/book.ts";

export const fastify = Fastify({
  logger: {
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true
      }
    }
  }
});
const port: number = parseInt(Deno.env.get("PORT")!);

// Register db connector first so mongoose is connected before models are created
fastify.register(dbConnector);
// Register model plugin after DB is connected
fastify.register(bookModel);
// Register routes last so they can access decorated values (bookModel, mongoose)
fastify.register(routes);

async function main(): Promise<void> {
  await fastify.listen({
    port
    // host: "0.0.0.0"
  });
}

main();
