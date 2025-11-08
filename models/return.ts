import mongoose, { Schema, Document } from 'mongoose';

export interface IReturn extends Document{
    email:string;
    orderNumber:string;
}


const ReturnSchema = new Schema({
    email:{type:String, required:true},
    orderNumber:{type: String, required:true},
}, {timestamps: true});




if(mongoose.models.Return){
    delete mongoose.models.Return;
}



export default mongoose.model<IReturn>('Return', ReturnSchema);