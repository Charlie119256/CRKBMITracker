const { pool } = require('../config/database');
const BMICalculator = require('../utils/bmiCalculator');

class BMIResult {
  constructor(data) {
    this.bmi_id = data.bmi_id;
    this.user_id = data.user_id;
    this.height_cm = data.height_cm;
    this.weight_kg = data.weight_kg;
    this.bmi_value = data.bmi_value;
    this.bmi_category = data.bmi_category;
    this.age_at_measurement = data.age_at_measurement;
    this.recorded_at = data.recorded_at;
    this.deleted_at = data.deleted_at;
    this.is_deleted = data.is_deleted;
  }

  // Calculate BMI value
  static calculateBMI(heightCm, weightKg) {
    return BMICalculator.calculateBMI(heightCm, weightKg);
  }

  // Determine BMI category based on age and gender
  static async getBMICategory(bmi, age, gender) {
    return await BMICalculator.getBMICategory(bmi, age, gender);
  }

  // Calculate age at measurement time
  static calculateAgeAtMeasurement(dob, measurementDate = new Date()) {
    const birthDate = new Date(dob);
    const currentDate = new Date(measurementDate);
    
    let age = currentDate.getFullYear() - birthDate.getFullYear();
    const monthDiff = currentDate.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && currentDate.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }

  // Create a new BMI record
  static async create(userId, heightCm, weightKg, userDob, userGender) {
    const bmiValue = BMIResult.calculateBMI(heightCm, weightKg);
    const ageAtMeasurement = BMIResult.calculateAgeAtMeasurement(userDob);
    const bmiCategory = await BMIResult.getBMICategory(bmiValue, ageAtMeasurement, userGender);

    const query = `
      INSERT INTO BMI_Results (user_id, height_cm, weight_kg, bmi_value, bmi_category, age_at_measurement)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const values = [userId, heightCm, weightKg, bmiValue, bmiCategory, ageAtMeasurement];

    try {
      const [result] = await pool.execute(query, values);
      return result.insertId;
    } catch (error) {
      throw error;
    }
  }

  // Get BMI record by ID
  static async findById(bmiId) {
    const query = 'SELECT * FROM BMI_Results WHERE bmi_id = ? AND is_deleted = FALSE';
    try {
      const [rows] = await pool.execute(query, [bmiId]);
      return rows.length > 0 ? new BMIResult(rows[0]) : null;
    } catch (error) {
      throw error;
    }
  }

  // Get all BMI records for a user
  static async findByUserId(userId, limit = 50, offset = 0) {
    const query = `
      SELECT * FROM BMI_Results 
      WHERE user_id = ? AND is_deleted = FALSE
      ORDER BY recorded_at DESC 
      LIMIT ? OFFSET ?
    `;
    try {
      const [rows] = await pool.execute(query, [userId, limit, offset]);
      return rows.map(row => new BMIResult(row));
    } catch (error) {
      throw error;
    }
  }

  // Find BMI records by user ID with date range filtering
  static async findByUserIdWithDateRange(userId, limit = 50, offset = 0, dateFrom = null, dateTo = null) {
    let query = `
      SELECT * FROM BMI_Results 
      WHERE user_id = ? AND is_deleted = FALSE
    `;
    const params = [userId];

    if (dateFrom) {
      query += ` AND DATE(recorded_at) >= ?`;
      params.push(dateFrom);
    }

    if (dateTo) {
      query += ` AND DATE(recorded_at) <= ?`;
      params.push(dateTo);
    }

    query += ` ORDER BY recorded_at DESC LIMIT ? OFFSET ?`;
    params.push(limit, offset);
    
    try {
      const [rows] = await pool.execute(query, params);
      return rows.map(row => new BMIResult(row));
    } catch (error) {
      console.error('Error finding BMI records by user ID with date range:', error);
      throw error;
    }
  }

  // Get recent BMI records for a user
  static async getRecentRecords(userId, limit = 10) {
    const query = `
      SELECT * FROM BMI_Results 
      WHERE user_id = ? AND is_deleted = FALSE
      ORDER BY recorded_at DESC 
      LIMIT ?
    `;
    try {
      const [rows] = await pool.execute(query, [userId, limit]);
      return rows.map(row => new BMIResult(row));
    } catch (error) {
      throw error;
    }
  }

  // Get BMI statistics for a user
  static async getStatistics(userId, dateFrom = null, dateTo = null) {
    let query = `
      SELECT 
        COUNT(*) as total_records,
        AVG(bmi_value) as average_bmi,
        MIN(bmi_value) as min_bmi,
        MAX(bmi_value) as max_bmi,
        MIN(recorded_at) as first_record,
        MAX(recorded_at) as latest_record,
        AVG(weight_kg) as average_weight,
        AVG(height_cm) as average_height
      FROM BMI_Results 
      WHERE user_id = ? AND is_deleted = FALSE
    `;
    const params = [userId];

    if (dateFrom) {
      query += ` AND DATE(recorded_at) >= ?`;
      params.push(dateFrom);
    }

    if (dateTo) {
      query += ` AND DATE(recorded_at) <= ?`;
      params.push(dateTo);
    }

    try {
      const [rows] = await pool.execute(query, params);
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Get BMI category distribution for a user
  static async getCategoryDistribution(userId, dateFrom = null, dateTo = null) {
    let query = `
      SELECT 
        bmi_category,
        COUNT(*) as count,
        ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM BMI_Results WHERE user_id = ? AND is_deleted = FALSE
    `;
    const params = [userId];

    if (dateFrom) {
      query += ` AND DATE(recorded_at) >= ?`;
      params.push(dateFrom);
    }

    if (dateTo) {
      query += ` AND DATE(recorded_at) <= ?`;
      params.push(dateTo);
    }

    query += `), 2) as percentage
      FROM BMI_Results 
      WHERE user_id = ? AND is_deleted = FALSE
    `;
    params.push(userId);

    if (dateFrom) {
      query += ` AND DATE(recorded_at) >= ?`;
      params.push(dateFrom);
    }

    if (dateTo) {
      query += ` AND DATE(recorded_at) <= ?`;
      params.push(dateTo);
    }

    query += `
      GROUP BY bmi_category
      ORDER BY count DESC
    `;

    try {
      const [rows] = await pool.execute(query, params);
      return rows;
    } catch (error) {
      throw error;
    }
  }

  // Get BMI trend data (last 30 records)
  static async getTrendData(userId, limit = 30, dateFrom = null, dateTo = null) {
    let query = `
      SELECT 
        bmi_id,
        bmi_value,
        bmi_category,
        weight_kg,
        height_cm,
        recorded_at,
        age_at_measurement
      FROM BMI_Results 
      WHERE user_id = ? AND is_deleted = FALSE
    `;
    const params = [userId];

    if (dateFrom) {
      query += ` AND DATE(recorded_at) >= ?`;
      params.push(dateFrom);
    }

    if (dateTo) {
      query += ` AND DATE(recorded_at) <= ?`;
      params.push(dateTo);
    }

    query += ` ORDER BY recorded_at DESC LIMIT ?`;
    params.push(limit);

    try {
      const [rows] = await pool.execute(query, params);
      return rows.map(row => new BMIResult(row));
    } catch (error) {
      throw error;
    }
  }

  // Get BMI trend data with pagination
  static async getTrendDataWithPagination(userId, limit = 10, offset = 0, dateFrom = null, dateTo = null) {
    let query = `
      SELECT 
        bmi_id,
        bmi_value,
        bmi_category,
        weight_kg,
        height_cm,
        recorded_at,
        age_at_measurement
      FROM BMI_Results 
      WHERE user_id = ? AND is_deleted = FALSE
    `;
    const params = [userId];

    if (dateFrom) {
      query += ` AND DATE(recorded_at) >= ?`;
      params.push(dateFrom);
    }

    if (dateTo) {
      query += ` AND DATE(recorded_at) <= ?`;
      params.push(dateTo);
    }

    query += ` ORDER BY recorded_at DESC LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    try {
      const [rows] = await pool.execute(query, params);
      return rows.map(row => new BMIResult(row));
    } catch (error) {
      throw error;
    }
  }

  // Get count of trend data for pagination
  static async getTrendDataCount(userId, dateFrom = null, dateTo = null) {
    let query = `
      SELECT COUNT(*) as count
      FROM BMI_Results 
      WHERE user_id = ? AND is_deleted = FALSE
    `;
    const params = [userId];

    if (dateFrom) {
      query += ` AND DATE(recorded_at) >= ?`;
      params.push(dateFrom);
    }

    if (dateTo) {
      query += ` AND DATE(recorded_at) <= ?`;
      params.push(dateTo);
    }

    try {
      const [rows] = await pool.execute(query, params);
      return rows[0].count;
    } catch (error) {
      throw error;
    }
  }

  // Delete a BMI record (soft delete)
  static async delete(bmiId, userId) {
    return await this.softDelete(bmiId, userId);
  }

  // Get BMI record with user info
  static async findByIdWithUser(bmiId, userId) {
    const query = `
      SELECT 
        b.*,
        u.username,
        u.first_name,
        u.last_name
      FROM BMI_Results b
      JOIN Users u ON b.user_id = u.user_id
      WHERE b.bmi_id = ? AND b.user_id = ? AND b.is_deleted = FALSE AND u.is_deleted = FALSE
    `;
    try {
      const [rows] = await pool.execute(query, [bmiId, userId]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      throw error;
    }
  }

  // Get public representation (without sensitive data)
  getPublicData() {
    return {
      bmi_id: this.bmi_id,
      user_id: this.user_id,
      height_cm: this.height_cm,
      weight_kg: this.weight_kg,
      bmi_value: this.bmi_value,
      bmi_category: this.bmi_category,
      age_at_measurement: this.age_at_measurement,
      recorded_at: this.recorded_at
    };
  }

  // Soft delete BMI record
  static async softDelete(bmiId, userId) {
    const query = `
      UPDATE BMI_Results 
      SET is_deleted = TRUE, deleted_at = NOW() 
      WHERE bmi_id = ? AND user_id = ? AND is_deleted = FALSE
    `;
    try {
      const [result] = await pool.execute(query, [bmiId, userId]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error soft deleting BMI record:', error);
      throw error;
    }
  }

  // Restore soft deleted BMI record
  static async restore(bmiId, userId) {
    const query = `
      UPDATE BMI_Results 
      SET is_deleted = FALSE, deleted_at = NULL 
      WHERE bmi_id = ? AND user_id = ? AND is_deleted = TRUE
    `;
    try {
      const [result] = await pool.execute(query, [bmiId, userId]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error restoring BMI record:', error);
      throw error;
    }
  }

  // Hard delete BMI record (permanent)
  static async hardDelete(bmiId, userId) {
    const query = 'DELETE FROM BMI_Results WHERE bmi_id = ? AND user_id = ?';
    try {
      const [result] = await pool.execute(query, [bmiId, userId]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error hard deleting BMI record:', error);
      throw error;
    }
  }

  // Get soft deleted BMI records for a user
  static async getDeletedByUser(userId) {
    const query = `
      SELECT * FROM BMI_Results 
      WHERE user_id = ? AND is_deleted = TRUE 
      ORDER BY deleted_at DESC
    `;
    try {
      const [rows] = await pool.execute(query, [userId]);
      return rows.map(row => new BMIResult(row));
    } catch (error) {
      console.error('Error getting deleted BMI records:', error);
      throw error;
    }
  }
}

module.exports = BMIResult;
