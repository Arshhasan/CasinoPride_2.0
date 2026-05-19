const path = require('path');
const dotenv = require('dotenv');
const envFile = '.env.local';
dotenv.config({ path: path.join(__dirname, envFile) });
const db = require('./config/database');

async function run() {
    try {
        console.log('Updating usp_get_category_master...');
        await db.knex.raw("DROP PROCEDURE IF EXISTS usp_get_category_master");
        await db.knex.raw(`
            CREATE PROCEDURE usp_get_category_master()
            BEGIN
                SELECT 
                    idCategoryMaster AS Id,
                    Category AS Name,
                    Description,
                    DiscountPercentage AS DiscountPercent,
                    IsActive,
                    CreatedOn,
                    UpdatedOn
                FROM categorymaster;
            END
        `);

        console.log('Updating usp_add_category...');
        await db.knex.raw("DROP PROCEDURE IF EXISTS usp_add_category");
        await db.knex.raw(`
            CREATE PROCEDURE usp_add_category(
                IN p_CategoryName VARCHAR(45),
                IN p_DiscountPercent DECIMAL(5,2),
                IN p_CommissionPercent DECIMAL(5,2),
                IN p_Description VARCHAR(255)
            )
            BEGIN
                INSERT INTO categorymaster (Category, DiscountPercentage, CommissionPercent, Description, IsActive, CreatedOn)
                VALUES (p_CategoryName, p_DiscountPercent, p_CommissionPercent, p_Description, 1, NOW());
                SELECT LAST_INSERT_ID() AS idCategoryMaster;
            END
        `);

        console.log('Updating usp_update_category_discount...');
        await db.knex.raw("DROP PROCEDURE IF EXISTS usp_update_category_discount");
        await db.knex.raw(`
            CREATE PROCEDURE usp_update_category_discount(
                IN p_CategoryId INT,
                IN p_CategoryName VARCHAR(45),
                IN p_DiscountPercent DECIMAL(5,2),
                IN p_CommissionPercent DECIMAL(5,2),
                IN p_Description VARCHAR(255),
                IN p_IsActive INT
            )
            BEGIN
                UPDATE categorymaster
                SET Category = p_CategoryName,
                    DiscountPercentage = p_DiscountPercent,
                    CommissionPercent = p_CommissionPercent,
                    Description = p_Description,
                    IsActive = p_IsActive,
                    UpdatedOn = NOW()
                WHERE idCategoryMaster = p_CategoryId;
            END
        `);

        console.log('Database synchronization complete.');
        process.exit(0);
    } catch (e) {
        console.error('Error synchronizing database:', e);
        process.exit(1);
    }
}

run();
