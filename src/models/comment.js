import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
    incident: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Incident', 
    required: true },

    author: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true },
        
    message: { 
        type: String, 
        required: true, 
        minlength: 1, 
        maxlength: 1000 },

    isInternal: { 
        type: Boolean, 
        default: false },

}, { timestamps: true });

const Comment = mongoose.model('Comment', commentSchema);
export default Comment;