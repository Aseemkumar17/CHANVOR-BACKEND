import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Product } from "../product/schema/product.schema.js";
import { Category } from "../category/schema/category.schema.js";



@Injectable()
export class DbService {
    constructor(
        @InjectModel(Product.name) public userModel: Model<Product>,
        @InjectModel(Category.name) public categoryModel: Model<Category>,
    ) { }
}