const BMIPercentiles = require('../models/BMIPercentiles');

// CDC BMI-for-age percentiles data (approximate values)
// These are based on CDC growth charts for children aged 2-20 years
const cdcPercentilesData = [
  // Male percentiles (age in months, 5th, 85th, 95th percentiles)
  { age_months: 24, gender: 'Male', percentile_5th: 14.1, percentile_85th: 17.8, percentile_95th: 19.3 },
  { age_months: 30, gender: 'Male', percentile_5th: 14.0, percentile_85th: 17.2, percentile_95th: 18.6 },
  { age_months: 36, gender: 'Male', percentile_5th: 13.9, percentile_85th: 16.8, percentile_95th: 18.1 },
  { age_months: 42, gender: 'Male', percentile_5th: 13.8, percentile_85th: 16.5, percentile_95th: 17.8 },
  { age_months: 48, gender: 'Male', percentile_5th: 13.7, percentile_85th: 16.3, percentile_95th: 17.6 },
  { age_months: 54, gender: 'Male', percentile_5th: 13.6, percentile_85th: 16.2, percentile_95th: 17.5 },
  { age_months: 60, gender: 'Male', percentile_5th: 13.5, percentile_85th: 16.1, percentile_95th: 17.4 },
  { age_months: 66, gender: 'Male', percentile_5th: 13.4, percentile_85th: 16.0, percentile_95th: 17.4 },
  { age_months: 72, gender: 'Male', percentile_5th: 13.4, percentile_85th: 16.0, percentile_95th: 17.5 },
  { age_months: 78, gender: 'Male', percentile_5th: 13.4, percentile_85th: 16.1, percentile_95th: 17.6 },
  { age_months: 84, gender: 'Male', percentile_5th: 13.5, percentile_85th: 16.2, percentile_95th: 17.8 },
  { age_months: 90, gender: 'Male', percentile_5th: 13.6, percentile_85th: 16.4, percentile_95th: 18.0 },
  { age_months: 96, gender: 'Male', percentile_5th: 13.7, percentile_85th: 16.6, percentile_95th: 18.2 },
  { age_months: 102, gender: 'Male', percentile_5th: 13.8, percentile_85th: 16.8, percentile_95th: 18.5 },
  { age_months: 108, gender: 'Male', percentile_5th: 14.0, percentile_85th: 17.0, percentile_95th: 18.8 },
  { age_months: 114, gender: 'Male', percentile_5th: 14.2, percentile_85th: 17.3, percentile_95th: 19.1 },
  { age_months: 120, gender: 'Male', percentile_5th: 14.4, percentile_85th: 17.6, percentile_95th: 19.4 },
  { age_months: 126, gender: 'Male', percentile_5th: 14.6, percentile_85th: 17.9, percentile_95th: 19.8 },
  { age_months: 132, gender: 'Male', percentile_5th: 14.8, percentile_85th: 18.2, percentile_95th: 20.2 },
  { age_months: 138, gender: 'Male', percentile_5th: 15.0, percentile_85th: 18.5, percentile_95th: 20.6 },
  { age_months: 144, gender: 'Male', percentile_5th: 15.2, percentile_85th: 18.8, percentile_95th: 21.0 },
  { age_months: 150, gender: 'Male', percentile_5th: 15.4, percentile_85th: 19.1, percentile_95th: 21.4 },
  { age_months: 156, gender: 'Male', percentile_5th: 15.6, percentile_85th: 19.4, percentile_95th: 21.8 },
  { age_months: 162, gender: 'Male', percentile_5th: 15.8, percentile_85th: 19.7, percentile_95th: 22.2 },
  { age_months: 168, gender: 'Male', percentile_5th: 16.0, percentile_85th: 20.0, percentile_95th: 22.6 },
  { age_months: 174, gender: 'Male', percentile_5th: 16.2, percentile_85th: 20.3, percentile_95th: 23.0 },
  { age_months: 180, gender: 'Male', percentile_5th: 16.4, percentile_85th: 20.6, percentile_95th: 23.4 },
  { age_months: 186, gender: 'Male', percentile_5th: 16.6, percentile_85th: 20.9, percentile_95th: 23.8 },
  { age_months: 192, gender: 'Male', percentile_5th: 16.8, percentile_85th: 21.2, percentile_95th: 24.2 },
  { age_months: 198, gender: 'Male', percentile_5th: 17.0, percentile_85th: 21.5, percentile_95th: 24.6 },
  { age_months: 204, gender: 'Male', percentile_5th: 17.2, percentile_85th: 21.8, percentile_95th: 25.0 },
  { age_months: 210, gender: 'Male', percentile_5th: 17.4, percentile_85th: 22.1, percentile_95th: 25.4 },
  { age_months: 216, gender: 'Male', percentile_5th: 17.6, percentile_85th: 22.4, percentile_95th: 25.8 },
  { age_months: 222, gender: 'Male', percentile_5th: 17.8, percentile_85th: 22.7, percentile_95th: 26.2 },
  { age_months: 228, gender: 'Male', percentile_5th: 18.0, percentile_85th: 23.0, percentile_95th: 26.6 },
  { age_months: 234, gender: 'Male', percentile_5th: 18.2, percentile_85th: 23.3, percentile_95th: 27.0 },
  { age_months: 240, gender: 'Male', percentile_5th: 18.4, percentile_85th: 23.6, percentile_95th: 27.4 },

  // Female percentiles (age in months, 5th, 85th, 95th percentiles)
  { age_months: 24, gender: 'Female', percentile_5th: 13.9, percentile_85th: 17.2, percentile_95th: 18.6 },
  { age_months: 30, gender: 'Female', percentile_5th: 13.8, percentile_85th: 16.8, percentile_95th: 18.1 },
  { age_months: 36, gender: 'Female', percentile_5th: 13.7, percentile_85th: 16.5, percentile_95th: 17.8 },
  { age_months: 42, gender: 'Female', percentile_5th: 13.6, percentile_85th: 16.3, percentile_95th: 17.6 },
  { age_months: 48, gender: 'Female', percentile_5th: 13.5, percentile_85th: 16.1, percentile_95th: 17.4 },
  { age_months: 54, gender: 'Female', percentile_5th: 13.4, percentile_85th: 16.0, percentile_95th: 17.3 },
  { age_months: 60, gender: 'Female', percentile_5th: 13.3, percentile_85th: 15.9, percentile_95th: 17.2 },
  { age_months: 66, gender: 'Female', percentile_5th: 13.3, percentile_85th: 15.9, percentile_95th: 17.2 },
  { age_months: 72, gender: 'Female', percentile_5th: 13.3, percentile_85th: 15.9, percentile_95th: 17.3 },
  { age_months: 78, gender: 'Female', percentile_5th: 13.3, percentile_85th: 16.0, percentile_95th: 17.4 },
  { age_months: 84, gender: 'Female', percentile_5th: 13.4, percentile_85th: 16.1, percentile_95th: 17.5 },
  { age_months: 90, gender: 'Female', percentile_5th: 13.5, percentile_85th: 16.2, percentile_95th: 17.7 },
  { age_months: 96, gender: 'Female', percentile_5th: 13.6, percentile_85th: 16.4, percentile_95th: 17.9 },
  { age_months: 102, gender: 'Female', percentile_5th: 13.7, percentile_85th: 16.6, percentile_95th: 18.1 },
  { age_months: 108, gender: 'Female', percentile_5th: 13.8, percentile_85th: 16.8, percentile_95th: 18.3 },
  { age_months: 114, gender: 'Female', percentile_5th: 14.0, percentile_85th: 17.0, percentile_95th: 18.6 },
  { age_months: 120, gender: 'Female', percentile_5th: 14.2, percentile_85th: 17.3, percentile_95th: 18.9 },
  { age_months: 126, gender: 'Female', percentile_5th: 14.4, percentile_85th: 17.6, percentile_95th: 19.2 },
  { age_months: 132, gender: 'Female', percentile_5th: 14.6, percentile_85th: 17.9, percentile_95th: 19.5 },
  { age_months: 138, gender: 'Female', percentile_5th: 14.8, percentile_85th: 18.2, percentile_95th: 19.8 },
  { age_months: 144, gender: 'Female', percentile_5th: 15.0, percentile_85th: 18.5, percentile_95th: 20.1 },
  { age_months: 150, gender: 'Female', percentile_5th: 15.2, percentile_85th: 18.8, percentile_95th: 20.4 },
  { age_months: 156, gender: 'Female', percentile_5th: 15.4, percentile_85th: 19.1, percentile_95th: 20.7 },
  { age_months: 162, gender: 'Female', percentile_5th: 15.6, percentile_85th: 19.4, percentile_95th: 21.0 },
  { age_months: 168, gender: 'Female', percentile_5th: 15.8, percentile_85th: 19.7, percentile_95th: 21.3 },
  { age_months: 174, gender: 'Female', percentile_5th: 16.0, percentile_85th: 20.0, percentile_95th: 21.6 },
  { age_months: 180, gender: 'Female', percentile_5th: 16.2, percentile_85th: 20.3, percentile_95th: 21.9 },
  { age_months: 186, gender: 'Female', percentile_5th: 16.4, percentile_85th: 20.6, percentile_95th: 22.2 },
  { age_months: 192, gender: 'Female', percentile_5th: 16.6, percentile_85th: 20.9, percentile_95th: 22.5 },
  { age_months: 198, gender: 'Female', percentile_5th: 16.8, percentile_85th: 21.2, percentile_95th: 22.8 },
  { age_months: 204, gender: 'Female', percentile_5th: 17.0, percentile_85th: 21.5, percentile_95th: 23.1 },
  { age_months: 210, gender: 'Female', percentile_5th: 17.2, percentile_85th: 21.8, percentile_95th: 23.4 },
  { age_months: 216, gender: 'Female', percentile_5th: 17.4, percentile_85th: 22.1, percentile_95th: 23.7 },
  { age_months: 222, gender: 'Female', percentile_5th: 17.6, percentile_85th: 22.4, percentile_95th: 24.0 },
  { age_months: 228, gender: 'Female', percentile_5th: 17.8, percentile_85th: 22.7, percentile_95th: 24.3 },
  { age_months: 234, gender: 'Female', percentile_5th: 18.0, percentile_85th: 23.0, percentile_95th: 24.6 },
  { age_months: 240, gender: 'Female', percentile_5th: 18.2, percentile_85th: 23.3, percentile_95th: 24.9 }
];

async function seedPercentiles() {
  try {
    console.log('Starting to seed BMI percentiles data...');
    
    let successCount = 0;
    let errorCount = 0;
    
    for (const data of cdcPercentilesData) {
      try {
        await BMIPercentiles.create(data);
        successCount++;
        console.log(`✓ Added percentiles for ${data.gender} at ${data.age_months} months`);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          console.log(`- Skipped duplicate: ${data.gender} at ${data.age_months} months`);
        } else {
          console.error(`✗ Error adding percentiles for ${data.gender} at ${data.age_months} months:`, error.message);
          errorCount++;
        }
      }
    }
    
    console.log(`\nSeeding completed!`);
    console.log(`✓ Successfully added: ${successCount} records`);
    console.log(`✗ Errors: ${errorCount} records`);
    
    // Verify the data
    const allPercentiles = await BMIPercentiles.getAll();
    console.log(`\nTotal records in database: ${allPercentiles.length}`);
    
    // Show sample data
    console.log('\nSample data:');
    const sampleMale = allPercentiles.filter(p => p.gender === 'Male').slice(0, 3);
    const sampleFemale = allPercentiles.filter(p => p.gender === 'Female').slice(0, 3);
    
    console.log('\nMale samples:');
    sampleMale.forEach(p => {
      console.log(`  Age ${p.age_months} months: 5th=${p.percentile_5th}, 85th=${p.percentile_85th}, 95th=${p.percentile_95th}`);
    });
    
    console.log('\nFemale samples:');
    sampleFemale.forEach(p => {
      console.log(`  Age ${p.age_months} months: 5th=${p.percentile_5th}, 85th=${p.percentile_85th}, 95th=${p.percentile_95th}`);
    });
    
  } catch (error) {
    console.error('Error seeding percentiles:', error);
  } finally {
    process.exit(0);
  }
}

// Run the seeding function
seedPercentiles();
