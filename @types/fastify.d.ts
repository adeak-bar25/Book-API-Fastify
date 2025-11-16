import { Book } from "../model/book.ts";
import { ReturnModelType } from "@typegoose/typegoose";

declare module "fastify" {
  // Adjust this to a more specific model type if needed
  interface FastifyInstance {
    bookModel: ReturnModelType<typeof Book>;
    mongoose?: typeof import("mongoose");
  }
}

export {};
