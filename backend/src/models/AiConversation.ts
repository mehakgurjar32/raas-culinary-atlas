import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IAiMessage {
  role: 'user' | 'assistant';
  content: string;
  toolCalls?: {
    toolName: string;
    args: Record<string, unknown>;
    summary: string;
  }[];
  citations?: {
    title: string;
    epistemicCategory: string;
    sourceId?: Types.ObjectId;
  }[];
  cards?: {
    type: 'dish' | 'restaurant' | 'city' | 'trail' | 'cart';
    items: Record<string, unknown>[];
  }[];
  providerMode?: 'gemini' | 'openai' | 'local_knowledge_fallback';
  createdAt: Date;
}

export interface IAiConversation extends Document {
  user?: Types.ObjectId;
  sessionKey: string;
  title: string;
  rememberedPreferences: {
    dietary?: string[];
    budgetTier?: string;
    visitedCities?: string[];
    consentSaved: boolean;
  };
  messages: IAiMessage[];
  lastActivityAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const aiConversationSchema = new Schema<IAiConversation>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    sessionKey: { type: String, required: true, index: true },
    title: { type: String, default: 'Swaad Journey' },
    rememberedPreferences: {
      dietary: [String],
      budgetTier: String,
      visitedCities: [String],
      consentSaved: { type: Boolean, default: false },
    },
    messages: [
      {
        role: { type: String, enum: ['user', 'assistant'], required: true },
        content: { type: String, required: true },
        toolCalls: [
          {
            toolName: String,
            args: Schema.Types.Mixed,
            summary: String,
          },
        ],
        citations: [
          {
            title: String,
            epistemicCategory: String,
            sourceId: { type: Schema.Types.ObjectId, ref: 'Source' },
          },
        ],
        cards: [
          {
            type: { type: String, enum: ['dish', 'restaurant', 'city', 'trail', 'cart'] },
            items: [Schema.Types.Mixed],
          },
        ],
        providerMode: { type: String, enum: ['gemini', 'openai', 'local_knowledge_fallback'] },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    lastActivityAt: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'aiConversations' }
);

aiConversationSchema.index({ user: 1, lastActivityAt: -1 });

export const AiConversation = mongoose.model<IAiConversation>('AiConversation', aiConversationSchema);
