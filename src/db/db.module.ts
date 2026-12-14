import { Global, Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Product, ProductModel } from "../product/schema/product.schema.js";
import { DbService } from "./db.service.js";
import { Category, CategoryModel } from "../category/schema/category.schema.js";
@Global()
@Module({
    imports: [
        MongooseModule.forRootAsync({
            useFactory: () => {
                const uri = process.env.MONGO_URL?.trim();
                if (!uri) {
                    throw new Error('Set MONGO_URL in the environment or the project root .env file.');
                }
                return { uri };
            }
        }),
        MongooseModule.forFeature([
            { name: Product.name, schema: ProductModel },
            { name: Category.name, schema: CategoryModel }

        ]),
    ],
    providers: [DbService],
    exports: [DbService],
})
export class DbModule { }
