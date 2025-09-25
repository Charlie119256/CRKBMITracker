const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: './.env' });

async function setupDatabaseWithPercentiles() {
  let connection;
  
  try {
    console.log('🚀 Setting up CRK BMI Tracker database with percentiles...\n');
    
    // Create connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true
    });
    
    console.log('✅ Connected to MySQL server');
    
    // Read and execute schema
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('📋 Executing database schema...');
    
    // Split SQL statements and execute them one by one
    const statements = schema
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    for (const statement of statements) {
      if (statement.trim()) {
        if (statement.toUpperCase().startsWith('USE') || statement.toUpperCase().startsWith('CREATE DATABASE')) {
          await connection.query(statement);
        } else {
          await connection.execute(statement);
        }
      }
    }
    
    console.log('✅ Database schema created successfully');
    
    // Switch to the database
    await connection.query('USE crk_bmi_tracker');
    console.log('✅ Using crk_bmi_tracker database');
    
    // Check if percentiles table exists and has data
    const [percentileRows] = await connection.execute('SELECT COUNT(*) as count FROM BMI_Percentiles');
    const percentileCount = percentileRows[0].count;
    
    if (percentileCount === 0) {
      console.log('📊 Seeding BMI percentiles data...');
      
      // Import and run the percentile seeding
      const { exec } = require('child_process');
      const { promisify } = require('util');
      const execAsync = promisify(exec);
      
      try {
        const { stdout, stderr } = await execAsync('node scripts/seed-percentiles.js', {
          cwd: path.join(__dirname, '..')
        });
        
        if (stdout) console.log(stdout);
        if (stderr) console.error(stderr);
        
        console.log('✅ BMI percentiles data seeded successfully');
      } catch (error) {
        console.error('❌ Error seeding percentiles:', error.message);
        throw error;
      }
    } else {
      console.log(`✅ BMI percentiles table already has ${percentileCount} records`);
    }
    
    // Verify tables
    console.log('\n📊 Verifying database setup...');
    
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('📋 Created tables:');
    tables.forEach(table => {
      const tableName = Object.values(table)[0];
      console.log(`   - ${tableName}`);
    });
    
    // Check Users table
    const [userCount] = await connection.execute('SELECT COUNT(*) as count FROM Users');
    console.log(`👥 Users table: ${userCount[0].count} records`);
    
    // Check BMI_Results table
    const [bmiCount] = await connection.execute('SELECT COUNT(*) as count FROM BMI_Results');
    console.log(`📈 BMI_Results table: ${bmiCount[0].count} records`);
    
    // Check BMI_Percentiles table
    const [percentileCountFinal] = await connection.execute('SELECT COUNT(*) as count FROM BMI_Percentiles');
    console.log(`📊 BMI_Percentiles table: ${percentileCountFinal[0].count} records`);
    
    // Show sample percentile data
    const [samplePercentiles] = await connection.execute(`
      SELECT age_months, gender, percentile_5th, percentile_85th, percentile_95th 
      FROM BMI_Percentiles 
      WHERE age_months IN (24, 60, 120, 180, 240) 
      ORDER BY age_months, gender
    `);
    
    console.log('\n📊 Sample percentile data:');
    samplePercentiles.forEach(p => {
      const ageYears = Math.floor(p.age_months / 12);
      const ageMonths = p.age_months % 12;
      const ageDisplay = ageMonths > 0 ? `${ageYears}y ${ageMonths}m` : `${ageYears}y`;
      console.log(`   ${ageDisplay} (${p.gender}): 5th=${p.percentile_5th}, 85th=${p.percentile_85th}, 95th=${p.percentile_95th}`);
    });
    
    console.log('\n🎉 Database setup completed successfully!');
    console.log('\n📝 Next steps:');
    console.log('   1. Start the backend server: npm start');
    console.log('   2. Start the frontend: cd ../frontend && npm run dev');
    console.log('   3. Test BMI calculations with real percentile data');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 Database connection closed');
    }
  }
}

// Run the setup
setupDatabaseWithPercentiles()
  .then(() => {
    console.log('\n✅ Setup completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Setup failed:', error);
    process.exit(1);
  });
