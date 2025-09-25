-- CRK BMI Tracker Database Schema
-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS crk_bmi_tracker;
USE crk_bmi_tracker;

-- ========================================
-- SOFT DELETE FUNCTIONALITY
-- ========================================
-- All tables include soft delete columns:
-- - deleted_at: Timestamp when record was soft deleted (NULL if not deleted)
-- - is_deleted: Boolean flag for efficient querying (FALSE by default)
-- 
-- Soft delete benefits:
-- - Data recovery: Deleted records can be restored
-- - Audit trail: Track when records were deleted
-- - Performance: Indexed boolean flag for fast filtering
-- - Data integrity: Maintains referential relationships
-- ========================================

-- Users table
CREATE TABLE IF NOT EXISTS Users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    middle_name VARCHAR(50) NULL,
    last_name VARCHAR(50) NOT NULL,
    suffix VARCHAR(10) NULL,
    gender ENUM('Male', 'Female') NOT NULL,
    dob DATE NOT NULL,
    email_verified BOOLEAN DEFAULT FALSE,
    email_verification_token VARCHAR(255) NULL,
    email_verification_expires DATETIME NULL,
    password_reset_token VARCHAR(255) NULL,
    password_reset_expires DATETIME NULL,
    email_changed_count INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at DATETIME NULL DEFAULT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_created_at (created_at),
    INDEX idx_users_deleted (is_deleted, deleted_at),
    INDEX idx_email_verification (email_verification_token),
    INDEX idx_password_reset (password_reset_token)
);

-- BMI_Results table
CREATE TABLE IF NOT EXISTS BMI_Results (
    bmi_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    height_cm DECIMAL(5,2) NOT NULL,
    weight_kg DECIMAL(5,2) NOT NULL,
    bmi_value DECIMAL(5,2) NOT NULL,
    bmi_category VARCHAR(20) NOT NULL,
    age_at_measurement INT NOT NULL,
    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted_at DATETIME NULL DEFAULT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    
    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_recorded_at (recorded_at),
    INDEX idx_bmi_category (bmi_category),
    INDEX idx_bmi_value (bmi_value),
    INDEX idx_age_at_measurement (age_at_measurement),
    INDEX idx_bmi_results_deleted (is_deleted, deleted_at)
);

-- BMI_Percentiles table for CDC growth chart data
CREATE TABLE IF NOT EXISTS BMI_Percentiles (
    percentile_id INT AUTO_INCREMENT PRIMARY KEY,
    age_months INT NOT NULL,
    gender ENUM('Male', 'Female') NOT NULL,
    percentile_5th DECIMAL(5,2) NOT NULL,
    percentile_85th DECIMAL(5,2) NOT NULL,
    percentile_95th DECIMAL(5,2) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at DATETIME NULL DEFAULT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    
    UNIQUE KEY unique_age_gender (age_months, gender),
    INDEX idx_age_months (age_months),
    INDEX idx_gender (gender),
    INDEX idx_bmi_percentiles_deleted (is_deleted, deleted_at)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_bmi_date ON BMI_Results(user_id, recorded_at DESC);

