import { Router } from "express";

import {
  createListing,
  getListings,
  getSingleListing,
  updateListing,
  deleteListing,
} from "../controllers/listing.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", getListings);

router.get("/:id", getSingleListing);

router.post("/", authenticate, createListing);

router.put("/:id", authenticate, updateListing);

router.delete("/:id", authenticate, deleteListing);

export default router;