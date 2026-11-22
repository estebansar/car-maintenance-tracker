import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  root: "src",
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, "src/index.html"),
        addVehicle: resolve(__dirname, "src/add-vehicle/index.html"),
        vehicleDetails: resolve(__dirname, "src/vehicle-details/index.html"),
        addMaintenance: resolve(__dirname, "src/add-maintenance/index.html"),
      },
    },
  },
});