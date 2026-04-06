// Chat model for storing AI conversation history
const mongoose = require('mongoose'); // MongoDB ODM

// Schema for AI chat messages and responses
const chatSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Reference to user who sent message
    message: { type: String, required: true }, // User's message text
    response: { type: String, required: true }, // AI's response text
    context: { type: Object }, // Optional context data used for response (astrology info, etc.)
    timestamp: { type: Date, default: Date.now } // Message timestamp
  },
  { timestamps: true } // Auto-add createdAt and updatedAt
);

// Export Chat model bound to 'chats' collection
module.exports = mongoose.model('Chat', chatSchema, 'chats');