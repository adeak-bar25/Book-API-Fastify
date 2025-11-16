import { getModelForClass, prop, ReturnModelType } from "@typegoose/typegoose";
import { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { Types } from "mongoose";

export class Book {
  @prop({ required: true })
  public bookName!: string;

  @prop({ required: true })
  public author!: string;

  @prop({ type: () => Number, default: null })
  public year!: number | null;

  @prop({ required: true, default: false })
  public isReaded?: boolean;

  public static async getBook(this: ReturnModelType<typeof Book>, bookId?: Types.ObjectId | string) {
    return await this.find(bookId ? { _id: bookId } : {}).select("-__v");
  }

  public static async addBook(this: ReturnModelType<typeof Book>, book: InstanceType<typeof Book>) {
    return await this.create({ ...book });
  }

  public static async editBook(this: ReturnModelType<typeof Book>, bookId: Types.ObjectId | string, field: Partial<InstanceType<typeof Book>>) {
    return await this.findOneAndUpdate({ _id: bookId }, { $set: { ...field } }, { new: true });
  }

  public static async deleteBook(this: ReturnModelType<typeof Book>, bookId: Types.ObjectId | string) {
    return await this.deleteOne({ _id: bookId });
  }
}

function bookModel(fastify: FastifyInstance) {
  const bookModel = getModelForClass(Book);
  fastify.decorate("bookModel", bookModel);
}

export default fp(bookModel);
