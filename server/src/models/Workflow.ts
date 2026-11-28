import mongoose, { Schema, Document } from 'mongoose';

export interface IWorkflow extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  description: string;
  version: number;
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED';
  nodes: any[];
  edges: any[];
  settings: {
    timeoutMs: number;
    maxRetries: number;
    timezone: string;
  };
  webhookSlug: string;
  createdAt: Date;
  updatedAt: Date;
}

const WorkflowSchema = new Schema<IWorkflow>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    version: {
      type: Number,
      default: 1,
    },
    status: {
      type: String,
      enum: ['DRAFT', 'ACTIVE', 'PAUSED'],
      default: 'DRAFT',
      index: true,
    },
    nodes: {
      type: [Schema.Types.Mixed],
      default: [],
    },
    edges: {
      type: [Schema.Types.Mixed],
      default: [],
    },
    settings: {
      timeoutMs: { type: Number, default: 30000 },
      maxRetries: { type: Number, default: 2 },
      timezone: { type: String, default: 'UTC' },
    },
    webhookSlug: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Workflow = mongoose.model<IWorkflow>('Workflow', WorkflowSchema);
