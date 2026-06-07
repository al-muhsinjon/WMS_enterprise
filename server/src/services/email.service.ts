import nodemailer from "nodemailer";
import { LOW_STOCK_THRESHOLD } from "../config/inventory.js";

interface LowStockInventory {
  quantity: number;
  product: { name: string; sku: string };
  warehouse: { name: string };
}

function isSmtpConfigured(): boolean {
  return Boolean(
    process.env["SMTP_HOST"] &&
      process.env["SMTP_PORT"] &&
      process.env["SMTP_USER"] &&
      process.env["SMTP_PASS"],
  );
}

function isDevEmailMode(): boolean {
  return (
    process.env["SMTP_DEV_MODE"] === "true" ||
    process.env["NODE_ENV"] === "development"
  );
}

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env["SMTP_HOST"],
    port: Number(process.env["SMTP_PORT"]),
    secure: process.env["SMTP_SECURE"] === "true",
    auth: {
      user: process.env["SMTP_USER"],
      pass: process.env["SMTP_PASS"],
    },
  });
}

function getFromAddress(): string {
  return process.env["SMTP_FROM"] ?? process.env["SMTP_USER"] ?? "noreply@wms.local";
}

function logDevEmail(subject: string, body: string): void {
  console.log("\n========== EMAIL (DEV MODE) ==========");
  console.log(`Subject: ${subject}`);
  console.log(body);
  console.log("======================================\n");
}

export async function sendLowStockEmail(
  inventory: LowStockInventory,
): Promise<void> {
  const notifyEmail = process.env["LOW_STOCK_NOTIFY_EMAIL"];
  const subject = `Low Stock Alert: ${inventory.product.name}`;
  const text = [
    "Warehouse Management System — Low Stock Alert",
    "",
    `Product: ${inventory.product.name}`,
    `SKU: ${inventory.product.sku}`,
    `Warehouse: ${inventory.warehouse.name}`,
    `Current quantity: ${inventory.quantity}`,
    `Threshold: ${LOW_STOCK_THRESHOLD} items`,
    "",
    "Please restock this product as soon as possible.",
  ].join("\n");

  if (isDevEmailMode()) {
    logDevEmail(subject, text);
    return;
  }

  if (!isSmtpConfigured() || !notifyEmail) {
    console.warn(
      "Low stock alert skipped: email is not configured (SMTP_* and LOW_STOCK_NOTIFY_EMAIL)",
    );
    return;
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: getFromAddress(),
      to: notifyEmail,
      subject,
      text,
      html: `
        <h2>Low Stock Alert</h2>
        <p><strong>Product:</strong> ${inventory.product.name}</p>
        <p><strong>SKU:</strong> ${inventory.product.sku}</p>
        <p><strong>Warehouse:</strong> ${inventory.warehouse.name}</p>
        <p><strong>Current quantity:</strong> ${inventory.quantity}</p>
        <p><strong>Threshold:</strong> ${LOW_STOCK_THRESHOLD} items</p>
        <p>Please restock this product as soon as possible.</p>
      `,
    });
  } catch (error) {
    console.error("Failed to send low stock email:", error);
  }
}

export async function sendPasswordResetEmail(
  email: string,
  resetUrl: string,
): Promise<void> {
  const subject = "Reset your WMS password";
  const text = [
    "Warehouse Management System — Password Reset",
    "",
    "You requested a password reset. Click the link below to set a new password:",
    resetUrl,
    "",
    "This link expires in 1 hour.",
    "If you did not request this, you can safely ignore this email.",
  ].join("\n");

  if (isDevEmailMode()) {
    logDevEmail(
      subject,
      `To: ${email}\n\nPassword reset link:\n${resetUrl}\n\nExpires in 1 hour.`,
    );
    return;
  }

  if (!isSmtpConfigured()) {
    console.warn("Password reset email skipped: SMTP is not configured");
    logDevEmail(subject, `Password reset link (SMTP not configured):\n${resetUrl}`);
    return;
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: getFromAddress(),
      to: email,
      subject,
      text,
      html: `
        <h2>Password Reset</h2>
        <p>You requested a password reset for your Warehouse Management System account.</p>
        <p><a href="${resetUrl}">Reset your password</a></p>
        <p>This link expires in 1 hour.</p>
        <p>If you did not request this, you can safely ignore this email.</p>
      `,
    });
  } catch (error) {
    console.error("Failed to send password reset email:", error);
    logDevEmail(
      subject,
      `SMTP failed. Use this reset link manually:\n${resetUrl}`,
    );
  }
}
