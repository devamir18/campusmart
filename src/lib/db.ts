import mongoose from "mongoose"

function getMongoUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Please define the MONGODB_URI environment variable");
  }
  return uri;
}

interface MongooseCached{
    conn: typeof mongoose | null ;
    promise: Promise<typeof mongoose> | null
}


declare global {
    var mongooseCache: MongooseCached | undefined;
}


const cached: MongooseCached = globalThis.mongooseCache ?? {
    conn:null,
    promise:null
}


globalThis.mongooseCache = cached



export async function connectDB () {
    if(cached.conn){
        return cached.conn
    }

    if(!cached.promise) {
        cached.promise = mongoose.connect(getMongoUri(), {
            bufferCommands: false,
        })
    }


    cached.conn = await cached.promise;
    return cached.conn
}