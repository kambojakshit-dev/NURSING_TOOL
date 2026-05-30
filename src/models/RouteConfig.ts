import { Schema, model, Types } from "mongoose";

export interface IRouteConfig {
  routeName: string;
  routePath: string;

  permissionId: Types.ObjectId;

  parentRouteId?: Types.ObjectId | null;
  sequence?: number | null;
  showInitial: boolean;
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId | null;

  deletedAt?: Date | null;
  deletedBy?: Types.ObjectId | null;

  createdAt: Date;
  updatedAt: Date;
}

const routeConfigSchema = new Schema<IRouteConfig>(
  {
    routeName: {
      type: String,
      required: true,
      trim: true
    },

    routePath: {
      type: String,
      required: true,
      trim: true
    },

    permissionId: {
      type: Schema.Types.ObjectId,
      ref: "Permission",
      required: true
    },

    parentRouteId: {
      type: Schema.Types.ObjectId,
      ref: "RouteConfig",
      default: null
    },

    sequence: {
      type: Number,
      default: null
    },
    showInitial: {
      type: Boolean,
      default: true
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    deletedAt: {
      type: Date,
      default: null
    },

    deletedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  {
    timestamps: true
  }
);

export const RouteConfigModel = model<IRouteConfig>(
  "RouteConfig",
  routeConfigSchema
);