import mongoose, {Schema , Document , model} from "mongoose"


export interface Iproducts extends Document {
     
    userId:mongoose.Types.ObjectId;
    storeId:mongoose.Types.ObjectId;
    productsName:string; 
    description:string;
    price:number;
    condition: "new" | "used" | "refurbished";
    stock:number;
    images: string[];
    isAvailable:boolean;
    createAt:Date;
    updatedAt:Date;
}


const ProductSchema = new Schema<Iproducts>({
    storeId:{
        type:mongoose.Types.ObjectId,
        ref:"Store",
        required:true,
        index:true,
    },
    userId:{
        type:mongoose.Types.ObjectId,
        ref:"User",
        required:true,
        index:true,
    
    },
    productsName:{
        type:String,
        required:[true, "Products name is required"],
        trim:true,
        maxLenght:[100, "Product name must not exceed 100 characters"]
    },
    description:{
        type:String,
        required:[ true, "Products decription is required"],
        trim:true,
        maxLenght:[200,"Product description must not exceed 200 characters"]
    }


})