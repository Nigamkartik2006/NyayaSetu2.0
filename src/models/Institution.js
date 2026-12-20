import mongoose ,{Schema,model,models} from "mongoose";

const instituitionSchema= new Schema({
    name:{
        type:String,
        required:true,
        trim:true
    },
     code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["PENDING", "ACTIVE", "SUSPENDED"],
      default: "PENDING",
    },
},
{timestamps:true}
);

const Institution=models.Institution ||  model("Institution",instituitionSchema)
export default Institution;
