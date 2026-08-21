import { Schema, model, type Document, type Types } from 'mongoose';

export type MenuItemType = 'Veg' | 'Non-Veg' | 'Beverage';

export interface IMenuItem extends Document {
  _id: Types.ObjectId;
  name: string;
  category: Types.ObjectId;
  sku: string;
  price: number;
  costPrice: number;
  taxPercentage: number;
  discount: number;
  preparationTime: number;
  itemType: MenuItemType;
  image: string;
  description: string;
  available: boolean;
  featured: boolean;
  createdBy?: Types.ObjectId | null;
  updatedBy?: Types.ObjectId | null;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const menuItemSchema = new Schema<IMenuItem>(
  {
    name: {
      type: String,
      required: [true, 'Menu item name is required.'],
      trim: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required.'],
    },
    sku: {
      type: String,
      required: [true, 'SKU is required.'],
      trim: true,
      unique: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required.'],
      min: [0.01, 'Price must be greater than zero.'],
    },
    costPrice: {
      type: Number,
      default: 0,
      min: [0, 'Cost price cannot be negative.'],
    },
    taxPercentage: {
      type: Number,
      default: 0,
      min: [0, 'Tax percentage cannot be negative.'],
      max: [100, 'Tax percentage cannot exceed 100.'],
    },
    discount: {
      type: Number,
      default: 0,
      min: [0, 'Discount cannot be negative.'],
      max: [100, 'Discount cannot exceed 100.'],
    },
    preparationTime: {
      type: Number,
      default: 0,
      min: [0, 'Preparation time cannot be negative.'],
    },
    itemType: {
      type: String,
      enum: ['Veg', 'Non-Veg', 'Beverage'],
      default: 'Veg',
    },
    image: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    available: {
      type: Boolean,
      default: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'menuItems',
  },
);

menuItemSchema.index({ name: 1 });
menuItemSchema.index({ category: 1 });
menuItemSchema.index({ available: 1 });
menuItemSchema.index({ itemType: 1 });
menuItemSchema.index({ isDeleted: 1 });
menuItemSchema.index({ price: 1 });

export const MenuItem = model<IMenuItem>('MenuItem', menuItemSchema);
