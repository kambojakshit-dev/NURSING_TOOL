import { Types } from "mongoose";
import { IUser } from "../../models/User";
import { PopulatedRole } from "./PopulatedRole";

export type UserWithRole = Omit<IUser, "roles"> & {
  _id: Types.ObjectId;
  roles?: PopulatedRole[]; 
  documentCounts?:any
};
