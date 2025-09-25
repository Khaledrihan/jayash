import mongoose, { Schema, Document } from 'mongoose';

// Interface for Newsletter subscriber
export interface INewsletter extends Document {
  email: string;
  subscribedAt: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Database schema for newsletter
const NewsletterSchema = new Schema({
  // Email address of the subscriber  
  email: {
    type: String,
    required: true,
    unique: true, // Prevent duplicate subscriptions
    lowercase: true, // Store emails in lowercase
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email address']
  },
  
  // When the user subscribed
  subscribedAt: {
    type: Date,
    default: Date.now
  },
  
  // Whether the subscription is active
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true // This will add createdAt and updatedAt automatically
});

// Force model recreation to clear any cached schemas
if (mongoose.models.Newsletter) {
  delete mongoose.models.Newsletter;
}

export default mongoose.model<INewsletter>('Newsletter', NewsletterSchema);

