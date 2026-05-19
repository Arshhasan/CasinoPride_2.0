const path = require('path');
const dotenv = require('dotenv');
const envFile = '.env.local';
dotenv.config({ path: path.join(__dirname, envFile) });
const db = require('./config/database');

async function testUpdate() {
    try {
        console.log('Testing usp_update_category_discount...');
        const result = await db.knex.raw(
            `CALL usp_update_category_discount(
              :categoryId,
              :categoryName,
              :discountPercentage,
              :commissionPercentage,
              :description,
              :isActive
            )`,
            {
                categoryId: 1, // Example ID
                categoryName: 'Test Category',
                discountPercentage: 10,
                commissionPercentage: 0,
                description: 'Test description',
                isActive: 1
            }
        );
        console.log('Success:', JSON.stringify(result));
    } catch (e) {
        console.error('Database Error:', e);
    } finally {
        process.exit(0);
    }
}

testUpdate();
