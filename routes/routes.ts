import { FastifyError, FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import * as z from "@zod/zod";
import fp from "fastify-plugin";
import { Types } from "mongoose";
import ErrorResponse from "./utils/ErrorResponse.ts";

interface inputApi {
  bookName: string;
  author: string;
  year: number | null;
  isReaded?: boolean;
}

interface patchApi {
  id: Types.ObjectId;
  editedField: Partial<inputApi>;
}

function routes(fastify: FastifyInstance) {
  // handle book req
  fastify.get("/", async (_request: FastifyRequest, reply: FastifyReply) => {
    const booksData = await fastify.bookModel.getBook();

    // rename _id to id
    const renamed = booksData.map((i) => {
      const { _id, ...rest } = i.toObject();
      return { id: _id, ...rest };
    });

    return reply.status(200).send({ data: renamed });
  });

  // handle book req with id
  fastify.get("/:bookId", async (request: FastifyRequest<{ Params: { bookId: Types.ObjectId } }>, reply: FastifyReply) => {
    // assign to variable (for semantic reason)
    const { bookId } = request.params;

    // validated id schema
    const idSchema = z.string().refine((val) => Types.ObjectId.isValid(val), {
      error: "id isn't valid",
      params: {
        code: "invalid_id"
      }
    });

    // parsing based on idSchema
    const parsedBookId = idSchema.safeParse(bookId);

    // handle reply if parsing error
    if (!parsedBookId.success) {
      const errResPayload = parsedBookId.error.issues.map((err) => new ErrorResponse(err.message, err.code, String(err.path[0])));
      return reply.status(400).send({ errors: errResPayload });
    }

    // query to db
    const booksData = await fastify.bookModel.getBook(parsedBookId.data);

    // handle reply if query data is empty
    if (booksData.length <= 0) {
      const errResPayload = new ErrorResponse("No data found", "no_data", null);
      return reply.status(404).send({ errors: [errResPayload] });
    }

    // handle reply
    return reply.status(200).send({ data: booksData });
  });

  // handle add book request
  fastify.post("/", async (request: FastifyRequest<{ Body: inputApi }>, reply: FastifyReply) => {
    // assign to variable (for semantic reason)
    const actualPayload = request.body;

    // validated payload schema
    const payloadSchema = z.object({
      bookName: z.string().min(1, "bookName can't be Empty!"),
      author: z.string({
        error: (issue) => {
          return issue.input === undefined ? "author is required" : "author isn't a string!";
        }
      }).min(1, "author can't be Empty!"),
      year: z.number("year isn't a number!").gt(1000).nullable(),
      isReaded: z.boolean("isReaded isn't a boolean!").optional()
    });

    // parsing based on payload schema
    const parsedPayload = payloadSchema.safeParse(actualPayload);

    // handle reply if parsing error
    if (!parsedPayload.success) {
      const errResPayload = parsedPayload.error.issues.map((err) => new ErrorResponse(err.message, err.code, String(err.path[0])));
      return reply.status(400).send({ errors: errResPayload });
    }

    // save validated data to db
    const { __v, _id: id, ...replyPayload } = (await fastify.bookModel.addBook(parsedPayload.data)).toObject();

    // handle reply
    return reply.status(201).send({ id, ...replyPayload });
  });

  // handle edit book
  fastify.patch("/:id", async (request: FastifyRequest<{ Body: patchApi }>, reply: FastifyReply) => {
    const editedField = request.body.editedField;

    // cleaning undef field
    Object.entries(editedField).forEach(([key, value]) => {
      if (value === undefined) delete editedField[key as keyof inputApi];
    });

    // validated payload schema
    const payloadSchema = z.object({
      bookName: z.string().min(1, "bookName can't be Empty!").optional(),
      author: z.string({
        error: (issue) => {
          return issue.input === undefined ? "author is required" : "author isn't a string!";
        }
      }).min(1, "author can't be Empty!").optional(),
      year: z.number("year isn't a number!").gt(1000).nullable().optional(),
      isReaded: z.boolean("isReaded isn't a boolean!").optional()
    });
    const idSchema = z.string().refine((val) => Types.ObjectId.isValid(val), {
      error: "id isn't valid",
      params: {
        code: "invalid_id"
      }
    });

    const parsedPayload = payloadSchema.safeParse(editedField);
    const parsedBookId = idSchema.safeParse(request.body.id);

    // handle reply if parsing error or empty data (no valid field after parsing)
    if (!parsedBookId.success) {
      const errResPayload = parsedBookId.error.issues.map((err) => new ErrorResponse(err.message, err.code, String(err.path[0])));
      return reply.status(400).send({ errors: errResPayload });
    } else if (!parsedPayload.success) {
      const errResPayload = parsedPayload.error.issues.map((err) => new ErrorResponse(err.message, err.code, String(err.path[0])));
      return reply.status(400).send({ errors: errResPayload });
    } else if (Object.keys(parsedPayload.data).length <= 0) {
      const errResPayload = new ErrorResponse("No valid field was sent", "invalid_schema", null);
      return reply.status(400).send({ errors: [errResPayload] });
    }

    const updatedBookData = await fastify.bookModel.editBook(parsedBookId.data, parsedPayload.data);

    // handle reply if no data was found
    if (!updatedBookData) {
      const errResPayload = new ErrorResponse("id isn't valid", "invalid_id", "id");

      return reply.status(404).send({ errors: [errResPayload] });
    }
  });

  // handle delete book
  fastify.delete("/:id", async (request: FastifyRequest<{ Params: { id: Types.ObjectId } }>, reply: FastifyReply) => {
    // id schema validation
    const idSchema = z.string().refine((val) => Types.ObjectId.isValid(val), {
      error: "id isn't valid",
      params: {
        code: "invalid_id"
      }
    });

    const parsedId = idSchema.safeParse(request.params.id);

    // handle reply for invalid id
    if (!parsedId.success) {
      const errResPayload = parsedId.error.issues.map((err) => new ErrorResponse(err.message, err.code, String(err.path[0])));
      return reply.status(400).send({ errors: errResPayload });
    }

    const status = await fastify.bookModel.deleteBook(parsedId.data);

    console.log("got here");
    // handle if id is not found
    if (status.deletedCount <= 0) {
      const errResPayload = new ErrorResponse("id isn't valid", "invalid_id", "id");
      return reply.status(500).send({ errors: [errResPayload] });
    } // handle reply
    else if (status.deletedCount === 1) {
      return reply.status(204).send();
    }
  });

  // handle unexpected error
  fastify.setErrorHandler((error: FastifyError, _request: FastifyRequest, reply: FastifyReply) => {
    console.info("SERVER ERROR!");
    console.log(error);
    const errResPayload = new ErrorResponse("Something went wrong on our side!", "internal_error", null);
    return reply.status(500).send({ errors: [errResPayload] });
  });
}

export default fp(routes);
