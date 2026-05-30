import { Schema, model } from "mongoose";

export interface IPermission {
    permissionName: string;
    permissionIdentifier: string;
    createdAt: Date;
    updatedAt: Date;
}

const permissionSchema = new Schema<IPermission>(
    {
        permissionName: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        permissionIdentifier: {
            type: String,
            required: true,
            unique: true,
            index: true
        }
    },
    {
        timestamps: true
    }
);

export const PermissionModel = model<IPermission>(
    "Permission",
    permissionSchema
);