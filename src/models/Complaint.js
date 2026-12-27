import mongoose,{Schema,model,models} from "mongoose";
const complaintSchema=new Schema({
    title:{
    type:String,
    required:true,
    trim:true
    },
    description:{
        type:String,
        required:true,
        trim:true
    },
      category: {
      type: String,
      enum: [
        "RAGGING",
        "HARASSMENT",
        "ASSAULT",
        "CORRUPTION",
        "OTHER",
      ],
      required: true,
    },
     status: {
      type: String,
      enum: [
        "SUBMITTED",
        "UNDER_REVIEW",
        "IN_PROGRESS",
        "RESOLVED",
        "REJECTED",
      ],
      default: "SUBMITTED",
    },
      priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
      default: "MEDIUM",
    },
     submittedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
       institutionId: {
      type: Schema.Types.ObjectId,
      ref: "Institution",
      required: true,
       },
        
    
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    
 
evidence: [
  {
    publicId: {
      type: String,
      required: true,
    },
    resourceType: {
      type: String,
      enum: ["image", "video", "raw"],
      required: true,
    },
    fileType: {
      type: String,
      enum: ["IMAGE", "VIDEO", "DOCUMENT"],
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    format: { type: String, required: true },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
],



},{timestamps:true})

const Complaint=models.Complaint|| model("Complaint",complaintSchema)
export default Complaint