import { Router } from "express";
import type { Model } from "mongoose";
import { asyncHandler, escapeRegex, slugify } from "../../utils";
import { ApiError } from "../../errors";
import { Project, ProjectCategory } from "../../models/Project";
import { Package } from "../../models/Package";
import { Service } from "../../models/Service";
import { Testimonial, Banner } from "../../models/Testimonial";
import { Product } from "../../models/Product";

interface CrudOptions {
  slugFrom?: string;
  order?: boolean;
  searchFields?: string[];
}

async function uniqueSlug(ModelRef: Model<unknown>, base: string, excludeId?: string): Promise<string> {
  const cleanBase = base || `item-${Date.now()}`;
  let slug = cleanBase;
  let counter = 2;
  while (await ModelRef.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    slug = `${cleanBase}-${counter++}`;
  }
  return slug;
}

function cleanBody(body: Record<string, unknown>): Record<string, unknown> {
  const copy = { ...body };
  delete copy._id;
  delete copy.__v;
  delete copy.createdAt;
  delete copy.updatedAt;
  return copy;
}

function crud(ModelRef: Model<unknown>, options: CrudOptions = {}): Router {
  const router = Router();

  router.get(
    "/",
    asyncHandler(async (req, res) => {
      const q = String(req.query.q || "").trim();
      const filter: Record<string, unknown> = {};
      if (q && options.searchFields?.length) {
        filter.$or = options.searchFields.map((field) => ({
          [field]: new RegExp(escapeRegex(q), "i"),
        }));
      }
      const sort: Record<string, 1 | -1> = options.order
        ? { order: 1, createdAt: -1 }
        : { createdAt: -1 };
      res.json(await ModelRef.find(filter).sort(sort).limit(500));
    })
  );

  router.post(
    "/",
    asyncHandler(async (req, res) => {
      const body = cleanBody(req.body || {});
      if (options.slugFrom && body[options.slugFrom]) {
        body.slug = await uniqueSlug(ModelRef, slugify(String(body[options.slugFrom])));
      }
      const doc = await ModelRef.create(body);
      res.status(201).json(doc);
    })
  );

  router.get(
    "/:id",
    asyncHandler(async (req, res) => {
      const doc = await ModelRef.findById(req.params.id);
      if (!doc) throw new ApiError(404, "Record not found.");
      res.json(doc);
    })
  );

  router.put(
    "/:id",
    asyncHandler(async (req, res) => {
      const body = cleanBody(req.body || {});
      if (options.slugFrom && body[options.slugFrom]) {
        body.slug = await uniqueSlug(ModelRef, slugify(String(body[options.slugFrom])), req.params.id);
      }
      const doc = await ModelRef.findByIdAndUpdate(req.params.id, body, {
        new: true,
        runValidators: true,
      });
      if (!doc) throw new ApiError(404, "Record not found.");
      res.json(doc);
    })
  );

  router.delete(
    "/:id",
    asyncHandler(async (req, res) => {
      const doc = await ModelRef.findByIdAndDelete(req.params.id);
      if (!doc) throw new ApiError(404, "Record not found.");
      res.json({ message: "Deleted successfully." });
    })
  );

  return router;
}

export const contentRouter = Router();

contentRouter.use(
  "/projects",
  crud(Project, { slugFrom: "title", order: true, searchFields: ["title", "location", "category"] })
);
contentRouter.use(
  "/categories",
  crud(ProjectCategory, { slugFrom: "name", order: true, searchFields: ["name"] })
);
contentRouter.use(
  "/packages",
  crud(Package, { slugFrom: "name", order: true, searchFields: ["name", "recommendedFor"] })
);
contentRouter.use(
  "/services",
  crud(Service, { slugFrom: "title", order: true, searchFields: ["title", "shortDescription"] })
);
contentRouter.use(
  "/testimonials",
  crud(Testimonial, { order: true, searchFields: ["name", "review"] })
);
contentRouter.use("/banners", crud(Banner, { order: true, searchFields: ["title"] }));
contentRouter.use(
  "/products",
  crud(Product, { slugFrom: "name", order: true, searchFields: ["name", "category", "brand"] })
);
