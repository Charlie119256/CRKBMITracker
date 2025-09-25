const mysql = require('mysql2/promise');
require('dotenv').config({ path: './.env' });

async function addPercentilesTable() {
  let connection;
  
  try {
    console.log('🚀 Adding BMI_Percentiles table...\n');
    
    // Create connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: 'crk_bmi_tracker'
    });
    
    console.log('✅ Connected to crk_bmi_tracker database');
    
    // Create BMI_Percentiles table
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS BMI_Percentiles (
        percentile_id INT AUTO_INCREMENT PRIMARY KEY,
        age_months INT NOT NULL,
        gender ENUM('Male', 'Female') NOT NULL,
        percentile_5th DECIMAL(5,2) NOT NULL,
        percentile_85th DECIMAL(5,2) NOT NULL,
        percentile_95th DECIMAL(5,2) NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        
        UNIQUE KEY unique_age_gender (age_months, gender),
        INDEX idx_age_months (age_months),
        INDEX idx_gender (gender)
      )
    `;
    
    await connection.execute(createTableSQL);
    console.log('✅ BMI_Percentiles table created successfully');
    
    // Check if table has data
    const [rows] = await connection.execute('SELECT COUNT(*) as count FROM BMI_Percentiles');
    const count = rows[0].count;
    
    if (count === 0) {
      console.log('📊 Table is empty, ready for data seeding');
    } else {
      console.log(`📊 Table already has ${count} records`);
    }
    
    // Show table structure
    const [columns] = await connection.execute('DESCRIBE BMI_Percentiles');
    console.log('\n📋 Table structure:');
    columns.forEach(col => {
      console.log(`   ${col.Field}: ${col.Type} ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'}`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 Database connection closed');
    }
  }
}

// Run the function
addPercentilesTable()
  .then(() => {
    console.log('\n✅ BMI_Percentiles table setup completed!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Setup failed:', error);
    process.exit(1);
  });
