import mongoose, {Schema} from "mongoose";
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const userSchema = new Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
    },
    refreshToken: {
      type: String,
    },
  },
  { 
    timestamps: true,
  }
);


userSchema.pre("save" , async function (next) {      
    if(!this.isModified("password")) 
       return next()  

        this.password = await bcrypt.hash(this.password , 10)  
})   


userSchema.methods.isPasswordCorrect = async function (password) {    
    return await bcrypt.compare(password, this.password)        
}

userSchema.methods.generateAccessToken = async function(){
  return jwt.sign(
      {
         fullname : this.fullName,
         email : this.email,
      },
      process.env.ACCESS_TOKEN_SECRET,
      {
         expiresIn : process.env.ACCESS_TOKEN_EXPIRY
      }
   )
}

userSchema.methods.generateRefreshToken = async function (){
   return jwt.sign(
      {
         _id : this.id
      },
      process.env.REFRESH_TOKEN_SECRET,
      {
         expiresIn : process.env.REFRESH_TOKEN_EXPIRY
      }
   )
}


export const User = mongoose.model("User", userSchema);