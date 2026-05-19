const dbconfig = require("../config/database");
const errorModel = require("../models/error");
const constant = require("../utils/constant");

const categoryPackagesService = {
  /**
   * Returns all globally enabled packages with category-specific enablement applied.
   * Whitelist behavior: hide packages unless explicitly enabled for this category (COALESCE to 0).
   */
  getCategoryPackages: async (functionContext, resolvedResult) => {
    const logger = functionContext.logger;
    logger.logInfo("getCategoryPackages() :: DB :: Invoked !");

    try {
      const categoryId = Number(resolvedResult.categoryId);

      const rows = await dbconfig.knex("Packages as p")
        .leftJoin("CategoryPackages as cp", function () {
          this.on("cp.PackageId", "p.Id").andOn(
            "cp.CategoryId",
            dbconfig.knex.raw("?", [categoryId])
          );
        })
        .where({ "p.IsActive": 1 })
        .select(
          "p.Id",
          "p.PackageName",
          "p.IsPackageEnabled",
          "p.IsActive",
          dbconfig.knex.raw("COALESCE(cp.IsEnabled, 0) as CategoryIsEnabled")
        )
        .orderBy("p.PackageName", "asc");

      return rows || [];
    } catch (err) {
      logger.logInfo(`getCategoryPackages() :: Error :: ${JSON.stringify(err)}`);
      functionContext.error = new errorModel.ErrorModel(
        constant.errorMessage.dbError,
        constant.errorCode.dbError
      );
      throw functionContext.error;
    }
  },

  /**
   * Stores category-package mapping using "whitelist" strategy:
   * - We only persist enabled packages (IsEnabled=1).
   * - Anything not present is treated as disabled/hidden.
   */
  updateCategoryPackages: async (functionContext, resolvedResult) => {
    const logger = functionContext.logger;
    logger.logInfo("updateCategoryPackages() :: DB :: Invoked !");

    const categoryId = Number(resolvedResult.categoryId);
    const packages = Array.isArray(resolvedResult.packages)
      ? resolvedResult.packages
      : [];

    const enabled = packages
      .map((p) => ({
        packageId: Number(p.packageId),
        isEnabled: Number(p.isEnabled),
      }))
      .filter((p) => p.packageId > 0 && p.isEnabled === 1);

    try {
      await dbconfig.knex.transaction(async (trx) => {
        // Remove all rows for this category, then re-insert only enabled ones.
        await trx("CategoryPackages").where({ CategoryId: categoryId }).del();

        if (enabled.length) {
          await trx("CategoryPackages").insert(
            enabled.map((d) => ({
              CategoryId: categoryId,
              PackageId: d.packageId,
              IsEnabled: 1,
            }))
          );
        }
      });

      return { CategoryId: categoryId, EnabledCount: enabled.length };
    } catch (err) {
      logger.logInfo(
        `updateCategoryPackages() :: Error :: ${JSON.stringify(err)}`
      );
      functionContext.error = new errorModel.ErrorModel(
        constant.errorMessage.dbError,
        constant.errorCode.dbError
      );
      throw functionContext.error;
    }
  },
};

module.exports = categoryPackagesService;

