import mongoose, { Schema, Document } from 'mongoose';

export interface IWorkflowExecution extends Document {
  workflowId: mongoose.Types.ObjectId;
  workflowName: string;
  workflowVersion: number;
  userId: mongoose.Types.ObjectId;
  status: 'DRAFT' | 'VALIDATING' | 'READY' | 'RUNNING' | 'SUCCESS' | 'FAILED' | 'CANCELLED';
  triggerType: string;
  startedAt: Date;
  completedAt?: Date;
  durationMs?: number;
  nodeLogs: Record<string, any>;
  executionOrder: string[];
  finalOutput?: any;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const WorkflowExecutionSchema = new Schema<IWorkflowExecution>(
  {
    workflowId: {
      type: Schema.Types.ObjectId,
      ref: 'Workflow',
      required: true,
      index: true,
    },
    workflowName: {
      type: String,
      required: true,
    },
    workflowVersion: {
      type: Number,
      default: 1,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['DRAFT', 'VALIDATING', 'READY', 'RUNNING', 'SUCCESS', 'FAILED', 'CANCELLED'],
      default: 'RUNNING',
      index: true,
    },
    triggerType: {
      type: String,
      default: 'manual',
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
    },
    durationMs: {
      type: Number,
    },
    nodeLogs: {
      type: Schema.Types.Mixed,
      default: {},
    },
    executionOrder: {
      type: [String],
      default: [],
    },
    finalOutput: {
      type: Schema.Types.Mixed,
    },
    error: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const WorkflowExecution = mongoose.model<IWorkflowExecution>('WorkflowExecution', WorkflowExecutionSchema);
