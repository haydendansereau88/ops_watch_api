import mongoose from 'mongoose';

const counterSchema = new mongoose.Schema({
  
    department: { 
        type: String, 
        required: true },

    seq: { 
    type: Number, 
    default: 0 },

});

counterSchema.index({ department: 1 }, { unique: true });

const Counter = mongoose.model('Counter', counterSchema);
export default Counter;