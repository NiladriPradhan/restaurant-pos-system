import { Types } from 'mongoose';
import { Settings } from '../../models/settings.model.js';
import type { UpdateSettingsInput } from '@restaurant-pos/validation';

export async function getSettings() {
  let settings = await Settings.findOne();

  if (!settings) {
    settings = await Settings.create({});
  }

  return settings;
}

export async function updateSettings(input: UpdateSettingsInput, userId: string) {
  let settings = await Settings.findOne();

  if (!settings) {
    settings = new Settings({});
  }

  // 1. Restaurant Information
  if (input.restaurant) {
    if (input.restaurant.name !== undefined) settings.restaurant.name = input.restaurant.name;
    if (input.restaurant.logo !== undefined) settings.restaurant.logo = input.restaurant.logo;
    if (input.restaurant.address !== undefined) settings.restaurant.address = input.restaurant.address;
    if (input.restaurant.city !== undefined) settings.restaurant.city = input.restaurant.city;
    if (input.restaurant.state !== undefined) settings.restaurant.state = input.restaurant.state;
    if (input.restaurant.country !== undefined) settings.restaurant.country = input.restaurant.country;
    if (input.restaurant.pinCode !== undefined) settings.restaurant.pinCode = input.restaurant.pinCode;
    if (input.restaurant.phone !== undefined) settings.restaurant.phone = input.restaurant.phone;
    if (input.restaurant.email !== undefined) settings.restaurant.email = input.restaurant.email;
    if (input.restaurant.website !== undefined) settings.restaurant.website = input.restaurant.website;
    if (input.restaurant.gstNumber !== undefined) settings.restaurant.gstNumber = input.restaurant.gstNumber;
  }

  // Top level fallback compatibility
  if (input.restaurantName !== undefined) settings.restaurant.name = input.restaurantName;
  if (input.logo !== undefined) settings.restaurant.logo = input.logo;
  if (input.address !== undefined) settings.restaurant.address = input.address;
  if (input.phone !== undefined) settings.restaurant.phone = input.phone;
  if (input.email !== undefined) settings.restaurant.email = input.email;
  if (input.gstNumber !== undefined) settings.restaurant.gstNumber = input.gstNumber;

  // 2. Receipt Settings
  if (input.receipt) {
    if (input.receipt.paperSize !== undefined) settings.receipt.paperSize = input.receipt.paperSize;
    if (input.receipt.showLogo !== undefined) settings.receipt.showLogo = input.receipt.showLogo;
    if (input.receipt.showRestaurantName !== undefined) settings.receipt.showRestaurantName = input.receipt.showRestaurantName;
    if (input.receipt.showAddress !== undefined) settings.receipt.showAddress = input.receipt.showAddress;
    if (input.receipt.showPhone !== undefined) settings.receipt.showPhone = input.receipt.showPhone;
    if (input.receipt.showGstNumber !== undefined) settings.receipt.showGstNumber = input.receipt.showGstNumber;
    if (input.receipt.headerMessage !== undefined) settings.receipt.headerMessage = input.receipt.headerMessage;
    if (input.receipt.footerMessage !== undefined) settings.receipt.footerMessage = input.receipt.footerMessage;
  }
  if (input.receiptFooter !== undefined) settings.receipt.footerMessage = input.receiptFooter;

  // 3. Tax Settings
  if (input.tax) {
    if (input.tax.enabled !== undefined) settings.tax.enabled = input.tax.enabled;
    if (input.tax.name !== undefined) settings.tax.name = input.tax.name;
    if (input.tax.rate !== undefined) settings.tax.rate = input.tax.rate;
    if (input.tax.type !== undefined) settings.tax.type = input.tax.type;
  }
  if (input.taxPercentage !== undefined) settings.tax.rate = input.taxPercentage;

  // 4. Regional Settings
  if (input.regional) {
    if (input.regional.currency !== undefined) settings.regional.currency = input.regional.currency;
    if (input.regional.currencySymbol !== undefined) settings.regional.currencySymbol = input.regional.currencySymbol;
    if (input.regional.timezone !== undefined) settings.regional.timezone = input.regional.timezone;
    if (input.regional.dateFormat !== undefined) settings.regional.dateFormat = input.regional.dateFormat;
    if (input.regional.timeFormat !== undefined) settings.regional.timeFormat = input.regional.timeFormat;
  }
  if (input.currency !== undefined) settings.regional.currency = input.currency;
  if (input.timezone !== undefined) settings.regional.timezone = input.timezone;

  // 5. Order Settings
  if (input.order) {
    if (input.order.orderPrefix !== undefined) settings.order.orderPrefix = input.order.orderPrefix;
    if (input.order.invoicePrefix !== undefined) settings.order.invoicePrefix = input.order.invoicePrefix;
    if (input.order.startingNumber !== undefined) settings.order.startingNumber = input.order.startingNumber;
    if (input.order.allowCancellation !== undefined) settings.order.allowCancellation = input.order.allowCancellation;
    if (input.order.allowEditing !== undefined) settings.order.allowEditing = input.order.allowEditing;
    if (input.order.requireCustomer !== undefined) settings.order.requireCustomer = input.order.requireCustomer;
    if (input.order.allowNegativeInventory !== undefined) settings.order.allowNegativeInventory = input.order.allowNegativeInventory;
  }

  // 6. Payment Settings
  if (input.payment) {
    if (input.payment.enabledMethods !== undefined) settings.payment.enabledMethods = input.payment.enabledMethods;
  }

  // 7. Inventory Settings
  if (input.inventory) {
    if (input.inventory.lowStockAlerts !== undefined) settings.inventory.lowStockAlerts = input.inventory.lowStockAlerts;
    if (input.inventory.defaultMinStock !== undefined) settings.inventory.defaultMinStock = input.inventory.defaultMinStock;
    if (input.inventory.allowNegativeStock !== undefined) settings.inventory.allowNegativeStock = input.inventory.allowNegativeStock;
    if (input.inventory.autoStockDeduction !== undefined) settings.inventory.autoStockDeduction = input.inventory.autoStockDeduction;
  }

  // Synchronize legacy top-level fields
  settings.restaurantName = settings.restaurant.name;
  settings.logo = settings.restaurant.logo;
  settings.address = settings.restaurant.address;
  settings.phone = settings.restaurant.phone;
  settings.email = settings.restaurant.email;
  settings.gstNumber = settings.restaurant.gstNumber;
  settings.currency = settings.regional.currency;
  settings.taxPercentage = settings.tax.rate;
  settings.receiptFooter = settings.receipt.footerMessage;
  settings.timezone = settings.regional.timezone;

  if (userId && Types.ObjectId.isValid(userId)) {
    settings.updatedBy = new Types.ObjectId(userId);
  }

  await settings.save();
  return settings;
}

export async function uploadLogo(logoDataUrl: string, userId: string) {
  let settings = await Settings.findOne();

  if (!settings) {
    settings = new Settings({});
  }

  settings.restaurant.logo = logoDataUrl;
  settings.logo = logoDataUrl;

  if (userId && Types.ObjectId.isValid(userId)) {
    settings.updatedBy = new Types.ObjectId(userId);
  }

  await settings.save();
  return settings;
}

export async function deleteLogo(userId: string) {
  let settings = await Settings.findOne();

  if (!settings) {
    settings = new Settings({});
  }

  settings.restaurant.logo = '';
  settings.logo = '';

  if (userId && Types.ObjectId.isValid(userId)) {
    settings.updatedBy = new Types.ObjectId(userId);
  }

  await settings.save();
  return settings;
}
