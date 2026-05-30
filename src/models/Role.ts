import { Schema, model, Types } from "mongoose";
import  "./Permission";

export type RoleType = "admin" | "systemuser" | "superadmin";

export interface IRole {
  name: string;
  permissions: Types.ObjectId[];
  roleType: RoleType;
  createdByAdminId: Types.ObjectId;

  isSystem: boolean;
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const roleSchema = new Schema<IRole>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    permissions: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: "Permission"
        }
      ],
      default: []
    },

    roleType: {
      type: String,
      enum: ["admin", "systemuser", "superadmin"],
      required: true
    },

    createdByAdminId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    isSystem: {
      type: Boolean,
      default: false
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

// Unique role name per admin
roleSchema.index(
  { createdByAdminId: 1, name: 1 },
  { unique: true }
);

export const RoleModel = model<IRole>("Role", roleSchema);