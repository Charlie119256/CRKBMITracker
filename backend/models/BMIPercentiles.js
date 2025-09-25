const { pool } = require('../config/database');

class BMIPercentiles {
  constructor(data) {
    this.percentile_id = data.percentile_id;
    this.age_months = data.age_months;
    this.gender = data.gender;
    this.percentile_5th = data.percentile_5th;
    this.percentile_85th = data.percentile_85th;
    this.percentile_95th = data.percentile_95th;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  // Get percentiles by age in months and gender
  static async getByAgeAndGender(ageMonths, gender) {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM BMI_Percentiles WHERE age_months = ? AND gender = ?',
        [ageMonths, gender]
      );
      
      if (rows.length === 0) {
        return null;
      }
      
      return new BMIPercentiles(rows[0]);
    } catch (error) {
      console.error('Error getting BMI percentiles:', error);
      throw error;
    }
  }

  // Get percentiles for a range of ages (for interpolation)
  static async getByAgeRange(ageMonths, gender) {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM BMI_Percentiles WHERE age_months <= ? AND gender = ? ORDER BY age_months DESC LIMIT 2',
        [ageMonths, gender]
      );
      
      return rows.map(row => new BMIPercentiles(row));
    } catch (error) {
      console.error('Error getting BMI percentiles range:', error);
      throw error;
    }
  }

  // Convert age in years to months
  static ageYearsToMonths(ageYears) {
    return Math.round(ageYears * 12);
  }

  // Get percentiles for a specific age in years
  static async getByAgeYears(ageYears, gender) {
    const ageMonths = this.ageYearsToMonths(ageYears);
    return await this.getByAgeAndGender(ageMonths, gender);
  }

  // Get percentiles for age range in years
  static async getByAgeYearsRange(ageYears, gender) {
    const ageMonths = this.ageYearsToMonths(ageYears);
    return await this.getByAgeRange(ageMonths, gender);
  }

  // Interpolate percentiles between two age points
  static interpolatePercentiles(percentiles1, percentiles2, targetAgeMonths) {
    if (!percentiles1 || !percentiles2) {
      return percentiles1 || percentiles2;
    }

    const age1 = percentiles1.age_months;
    const age2 = percentiles2.age_months;
    
    if (age1 === age2) {
      return percentiles1;
    }

    const ratio = (targetAgeMonths - age1) / (age2 - age1);
    
    return {
      percentile_5th: percentiles1.percentile_5th + (percentiles2.percentile_5th - percentiles1.percentile_5th) * ratio,
      percentile_85th: percentiles1.percentile_85th + (percentiles2.percentile_85th - percentiles1.percentile_85th) * ratio,
      percentile_95th: percentiles1.percentile_95th + (percentiles2.percentile_95th - percentiles1.percentile_95th) * ratio
    };
  }

  // Get interpolated percentiles for any age
  static async getInterpolatedPercentiles(ageYears, gender) {
    const ageMonths = this.ageYearsToMonths(ageYears);
    
    // First try to get exact match
    const exact = await this.getByAgeAndGender(ageMonths, gender);
    if (exact) {
      return {
        percentile_5th: exact.percentile_5th,
        percentile_85th: exact.percentile_85th,
        percentile_95th: exact.percentile_95th
      };
    }

    // Get surrounding data points for interpolation
    const [rows] = await pool.execute(
      `SELECT * FROM BMI_Percentiles 
       WHERE gender = ? AND age_months <= ? 
       ORDER BY age_months DESC LIMIT 1`,
      [gender, ageMonths]
    );
    
    const [rows2] = await pool.execute(
      `SELECT * FROM BMI_Percentiles 
       WHERE gender = ? AND age_months > ? 
       ORDER BY age_months ASC LIMIT 1`,
      [gender, ageMonths]
    );

    if (rows.length === 0 && rows2.length === 0) {
      return null;
    }

    if (rows.length === 0) {
      return {
        percentile_5th: rows2[0].percentile_5th,
        percentile_85th: rows2[0].percentile_85th,
        percentile_95th: rows2[0].percentile_95th
      };
    }

    if (rows2.length === 0) {
      return {
        percentile_5th: rows[0].percentile_5th,
        percentile_85th: rows[0].percentile_85th,
        percentile_95th: rows[0].percentile_95th
      };
    }

    return this.interpolatePercentiles(rows[0], rows2[0], ageMonths);
  }

  // Create new percentile record
  static async create(data) {
    try {
      const [result] = await pool.execute(
        'INSERT INTO BMI_Percentiles (age_months, gender, percentile_5th, percentile_85th, percentile_95th) VALUES (?, ?, ?, ?, ?)',
        [data.age_months, data.gender, data.percentile_5th, data.percentile_85th, data.percentile_95th]
      );
      
      return result.insertId;
    } catch (error) {
      console.error('Error creating BMI percentiles:', error);
      throw error;
    }
  }

  // Get all percentiles (for data seeding)
  static async getAll() {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM BMI_Percentiles ORDER BY age_months, gender'
      );
      
      return rows.map(row => new BMIPercentiles(row));
    } catch (error) {
      console.error('Error getting all BMI percentiles:', error);
      throw error;
    }
  }

  // Get public data (without internal IDs)
  getPublicData() {
    return {
      age_months: this.age_months,
      gender: this.gender,
      percentile_5th: this.percentile_5th,
      percentile_85th: this.percentile_85th,
      percentile_95th: this.percentile_95th
    };
  }
}

module.exports = BMIPercentiles;
