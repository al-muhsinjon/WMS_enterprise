import {
  createPrivateHttpClient,
  createPublicHttpClient,
} from "../http/http-client.factory";
import { AuthService } from "./auth.service";
import { CategoriesService } from "./categories.service";
import { DashboardService } from "./dashboard.service";
import { InventoryService } from "./inventory.service";
import { ProductsService } from "./products.service";
import { UploadService } from "./upload.service";
import { UsersService } from "./users.service";
import { WarehousesService } from "./warehouses.service";

/**
 * Global API service facade — single entry point for all backend integrations.
 */
class ApiService {
  readonly publicHttp = createPublicHttpClient();
  readonly privateHttp = createPrivateHttpClient();

  readonly auth = new AuthService(this.publicHttp);
  readonly products = new ProductsService(this.privateHttp);
  readonly categories = new CategoriesService(this.privateHttp);
  readonly inventory = new InventoryService(this.privateHttp);
  readonly warehouses = new WarehousesService(this.privateHttp);
  readonly users = new UsersService(this.privateHttp);
  readonly dashboard = new DashboardService(this.privateHttp);
  readonly upload = new UploadService(this.privateHttp);

  /** Authenticated auth endpoints (me, logout) */
  readonly secureAuth = new AuthService(this.privateHttp);
}

export const api = new ApiService();
