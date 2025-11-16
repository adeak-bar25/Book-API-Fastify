import mongoose from "mongoose";
import { FastifyInstance, FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";

const connectionStr = Deno.env.get("MONGODBURI")!;

const dbConnector: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  await mongoose.connect(connectionStr);
  fastify.decorate("mongoose", mongoose);
};

export default fp(dbConnector);
