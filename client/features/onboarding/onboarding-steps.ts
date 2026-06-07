export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  /** CSS selector e.g. [data-tour="sidebar"] */
  target?: string;
  /** Navigate before showing this step */
  route?: string;
  placement?: "top" | "bottom" | "left" | "right" | "center";
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: "welcome",
    title: "Welcome to WMS Enterprise!",
    description:
      "This is a warehouse management system (Warehouse Management System). Manage products, stock, transactions, and warehouses from one place. Let's take a quick tour.",
    placement: "center",
  },
  {
    id: "sidebar",
    title: "Main menu",
    description:
      "The left panel gives access to all modules. Dashboard, Products, Inventory, Transactions, Warehouses, and (for admins) Users are all here.",
    target: '[data-tour="sidebar"]',
    placement: "right",
  },
  {
    id: "dashboard",
    title: "Dashboard — overview",
    description:
      "Statistics, charts, low-stock products, and recent transactions. Quickly assess the daily status.",
    target: '[data-tour="nav-dashboard"]',
    route: "/dashboard",
    placement: "right",
  },
  {
    id: "products",
    title: "Products — product catalog",
    description:
      "Product list, search, and filters. Full CRUD (create, edit, delete), QR codes, and image upload for Managers and Admins.",
    target: '[data-tour="nav-products"]',
    route: "/dashboard/products",
    placement: "right",
  },
  {
    id: "add-product",
    title: "Add a new product",
    description:
      "Use the «Add Product» button to create a new product: name, SKU, price, category, and image. Available to Managers and Admins.",
    target: '[data-tour="add-product-btn"]',
    route: "/dashboard/products",
    placement: "bottom",
  },
  {
    id: "inventory",
    title: "Inventory — stock management",
    description:
      "Each product's warehouse quantity is shown here. Use the buttons below to perform stock in, stock out, transfer, and audit operations.",
    target: '[data-tour="nav-inventory"]',
    route: "/dashboard/inventory",
    placement: "right",
  },
  {
    id: "stock-in",
    title: "Stock In — receiving into warehouse",
    description:
      "Click this button when products arrive at the warehouse. The quantity increases and an IN record is automatically created in Transactions.",
    target: '[data-tour="stock-in-btn"]',
    route: "/dashboard/inventory",
    placement: "bottom",
  },
  {
    id: "stock-out",
    title: "Stock Out — removing from warehouse",
    description:
      "Use this button when products are sold or removed. The quantity decreases and an OUT record appears in Transactions.",
    target: '[data-tour="stock-out-btn"]',
    route: "/dashboard/inventory",
    placement: "bottom",
  },
  {
    id: "transfer",
    title: "Transfer — move between warehouses",
    description:
      "Move products from one warehouse to another. The source warehouse decreases; the destination warehouse increases.",
    target: '[data-tour="transfer-btn"]',
    route: "/dashboard/inventory",
    placement: "bottom",
  },
  {
    id: "audit",
    title: "Audit — stocktake",
    description:
      "Verify actual stock on hand and correct the system quantity. If there is a discrepancy, an audit record is created.",
    target: '[data-tour="audit-btn"]',
    route: "/dashboard/inventory",
    placement: "bottom",
  },
  {
    id: "transactions",
    title: "Transactions — activity history",
    description:
      "All stock in/out/transfer/audit records appear here automatically. Search, filters, date range, and CSV export are available.",
    target: '[data-tour="nav-transactions"]',
    route: "/dashboard/transactions",
    placement: "right",
  },
  {
    id: "transactions-filters",
    title: "Filter transactions",
    description:
      "Search by type (IN/OUT/TRANSFER/AUDIT), warehouse, product, and date. Download CSV with the Export button.",
    target: '[data-tour="transactions-filters"]',
    route: "/dashboard/transactions",
    placement: "bottom",
  },
  {
    id: "warehouses",
    title: "Warehouses",
    description:
      "Warehouse addresses and status. Admins can add, edit, or delete warehouses.",
    target: '[data-tour="nav-warehouses"]',
    route: "/dashboard/warehouses",
    placement: "right",
  },
  {
    id: "help",
    title: "Guide & help",
    description:
      "Full guidelines with every feature explained. Open anytime via the help button in the header or the Help menu. You can also restart the tutorial.",
    target: '[data-tour="help-button"]',
    placement: "bottom",
  },
  {
    id: "finish",
    title: "You're all set!",
    description:
      "You can now use the system. Demo: admin@wms.local / Password123! If you have questions, visit the Help page.",
    placement: "center",
  },
];
