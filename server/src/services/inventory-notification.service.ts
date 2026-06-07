import { LOW_STOCK_THRESHOLD } from "../config/inventory.js";
import { sendLowStockEmail } from "./email.service.js";

interface InventorySnapshot {
  quantity: number;
  product: { name: string; sku: string };
  warehouse: { name: string };
}

export function becameLowStock(
  previousQuantity: number,
  newQuantity: number,
): boolean {
  return (
    previousQuantity > LOW_STOCK_THRESHOLD && newQuantity <= LOW_STOCK_THRESHOLD
  );
}

export function notifyLowStockIfNeeded(
  previousQuantity: number,
  inventory: InventorySnapshot,
): void {
  if (!becameLowStock(previousQuantity, inventory.quantity)) {
    return;
  }

  void sendLowStockEmail(inventory).catch((error: unknown) => {
    console.error("Failed to send low stock email:", error);
  });
}
